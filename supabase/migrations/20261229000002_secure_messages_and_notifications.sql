-- ============================================================
-- 1. Messages: only the recipient may update, and only is_read.
--    The old policy let either participant change any column,
--    including the text and sender of the other person's message.
-- ============================================================
REVOKE UPDATE ON public.messages FROM PUBLIC, anon, authenticated;
GRANT UPDATE (is_read) ON public.messages TO authenticated;

DROP POLICY IF EXISTS "Mark messages as read" ON public.messages;
CREATE POLICY "Mark messages as read" ON public.messages
  FOR UPDATE TO authenticated
  USING (
    sender_id <> auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id
        AND (c.participant_1 = auth.uid() OR c.participant_2 = auth.uid())
    )
  );

-- ============================================================
-- 2. New-message notifications: the caller must have sent a
--    message in an accepted conversation with the recipient.
--    The title, text and link are built here. The matching
--    parameters stay for compatibility and are ignored.
-- ============================================================
CREATE OR REPLACE FUNCTION public.upsert_message_notification(
  p_user_id      UUID,
  p_title        TEXT,
  p_message      TEXT,
  p_link         TEXT,
  p_reference_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_name    TEXT;
  v_content TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT m.content INTO v_content
  FROM public.messages m
  JOIN public.conversations c ON c.id = m.conversation_id
  WHERE c.id = p_reference_id
    AND c.status = 'accepted'
    AND m.sender_id = auth.uid()
    AND p_user_id <> auth.uid()
    AND auth.uid() IN (c.participant_1, c.participant_2)
    AND p_user_id IN (c.participant_1, c.participant_2)
  ORDER BY m.created_at DESC
  LIMIT 1;

  IF v_content IS NULL THEN
    RAISE EXCEPTION 'Not allowed to notify this user';
  END IF;

  SELECT full_name INTO v_name FROM public.user_profiles WHERE user_id = auth.uid();

  DELETE FROM public.notifications
  WHERE user_id = p_user_id
    AND type = 'new_message'
    AND reference_id = p_reference_id
    AND is_read = false;

  INSERT INTO public.notifications (user_id, type, title, message, link, reference_id)
  VALUES (
    p_user_id,
    'new_message',
    'New message from ' || COALESCE(v_name, 'Someone'),
    CASE WHEN char_length(v_content) > 100 THEN left(v_content, 97) || '…' ELSE v_content END,
    '/messages/' || p_reference_id::text,
    p_reference_id
  );
END;
$$;

-- ============================================================
-- 3. Other cross-user notifications: p_reference_id must be a
--    real invitation, join request or message request linking the
--    caller to the recipient. Text and link are built here too.
--    Group events (left, removed, new owner, new schedule) come
--    from the triggers below, so those types are ignored.
-- ============================================================
CREATE OR REPLACE FUNCTION public.create_notification_for_user(
  p_user_id    UUID,
  p_type       TEXT,
  p_title      TEXT,
  p_message    TEXT    DEFAULT NULL,
  p_link       TEXT    DEFAULT NULL,
  p_reference_id UUID  DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_name    TEXT;
  v_group   TEXT;
  v_title   TEXT;
  v_message TEXT;
  v_link    TEXT := '/accountability';
  v_allowed BOOLEAN := false;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF p_type IN ('member_left', 'member_removed', 'ownership_transferred', 'rhythm_updated') THEN
    RETURN;
  END IF;

  SELECT full_name INTO v_name FROM public.user_profiles WHERE user_id = auth.uid();
  v_name := COALESCE(v_name, 'Someone');

  IF p_type = 'group_invitation' THEN
    SELECT true, g.name INTO v_allowed, v_group
    FROM public.group_invitations i
    JOIN public.accountability_groups g ON g.id = i.group_id
    WHERE i.id = p_reference_id AND i.status = 'pending'
      AND i.invited_by = auth.uid() AND i.invited_user_id = p_user_id;
    v_title := 'Group Invitation';
    v_message := v_name || ' invited you to join "' || v_group || '"';

  ELSIF p_type IN ('invitation_accepted', 'invitation_declined') THEN
    SELECT true, g.name INTO v_allowed, v_group
    FROM public.group_invitations i
    JOIN public.accountability_groups g ON g.id = i.group_id
    WHERE i.id = p_reference_id AND 'invitation_' || i.status = p_type
      AND i.invited_user_id = auth.uid() AND i.invited_by = p_user_id;
    IF p_type = 'invitation_accepted' THEN
      v_title := 'Invitation Accepted';
      v_message := v_name || ' accepted your invitation to join "' || v_group || '"';
    ELSE
      v_title := 'Invitation Declined';
      v_message := v_name || ' declined your invitation to join "' || v_group || '"';
      v_link := '/directory';
    END IF;

  ELSIF p_type = 'join_request' THEN
    SELECT true, g.name INTO v_allowed, v_group
    FROM public.group_join_requests r
    JOIN public.accountability_groups g ON g.id = r.group_id
    WHERE r.id = p_reference_id AND r.status = 'pending'
      AND r.requester_id = auth.uid() AND g.created_by = p_user_id;
    v_title := 'New Join Request';
    v_message := v_name || ' wants to join "' || v_group || '"';

  ELSIF p_type IN ('join_request_approved', 'join_request_rejected') THEN
    SELECT true, g.name INTO v_allowed, v_group
    FROM public.group_join_requests r
    JOIN public.accountability_groups g ON g.id = r.group_id
    WHERE r.id = p_reference_id AND 'join_request_' || r.status = p_type
      AND r.requester_id = p_user_id AND g.created_by = auth.uid();
    IF p_type = 'join_request_approved' THEN
      v_title := 'Join Request Approved';
      v_message := 'Your request to join "' || v_group || '" has been approved!';
    ELSE
      v_title := 'Join Request Declined';
      v_message := 'Your request to join "' || v_group || '" was not approved at this time.';
      v_link := '/accountability/discover';
    END IF;

  ELSIF p_type = 'message_request' THEN
    SELECT true INTO v_allowed
    FROM public.conversations c
    WHERE c.id = p_reference_id AND c.status = 'pending'
      AND c.requested_by = auth.uid() AND p_user_id <> auth.uid()
      AND p_user_id IN (c.participant_1, c.participant_2);
    v_title := v_name || ' wants to connect';
    v_message := 'Accept their message request to start chatting.';
    v_link := '/messages/' || p_reference_id::text;
  END IF;

  IF v_allowed IS NOT TRUE THEN
    RAISE EXCEPTION 'Not allowed to notify this user';
  END IF;

  -- Calling again for the same event must not pile up notifications
  DELETE FROM public.notifications
  WHERE user_id = p_user_id AND type = p_type
    AND reference_id = p_reference_id AND is_read = false;

  INSERT INTO public.notifications (user_id, type, title, message, link, reference_id)
  VALUES (p_user_id, p_type, v_title, v_message, v_link, p_reference_id);
END;
$$;

REVOKE ALL ON FUNCTION public.upsert_message_notification(UUID, TEXT, TEXT, TEXT, UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.create_notification_for_user(UUID, TEXT, TEXT, TEXT, TEXT, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.upsert_message_notification(UUID, TEXT, TEXT, TEXT, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_notification_for_user(UUID, TEXT, TEXT, TEXT, TEXT, UUID) TO authenticated;

-- ============================================================
-- 4. Group events notify from the change itself
-- ============================================================
CREATE OR REPLACE FUNCTION public.notify_group_member_removed()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  g      RECORD;
  v_name TEXT;
BEGIN
  -- No group row means the whole group is being deleted
  SELECT name, created_by INTO g FROM public.accountability_groups WHERE id = OLD.group_id;
  IF NOT FOUND OR auth.uid() IS NULL THEN
    RETURN NULL;
  END IF;

  IF OLD.user_id = auth.uid() AND g.created_by <> auth.uid() THEN
    SELECT full_name INTO v_name FROM public.user_profiles WHERE user_id = auth.uid();
    INSERT INTO public.notifications (user_id, type, title, message, link)
    VALUES (g.created_by, 'member_left', 'Member Left Group',
      COALESCE(v_name, 'A member') || ' has left "' || g.name || '"', '/accountability');
  ELSIF OLD.user_id <> auth.uid() AND g.created_by = auth.uid() THEN
    INSERT INTO public.notifications (user_id, type, title, message, link)
    VALUES (OLD.user_id, 'member_removed', 'Removed from Group',
      'You have been removed from "' || g.name || '"', '/accountability');
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS notify_group_member_removed ON public.user_group_memberships;
CREATE TRIGGER notify_group_member_removed
  AFTER DELETE ON public.user_group_memberships
  FOR EACH ROW EXECUTE FUNCTION public.notify_group_member_removed();

CREATE OR REPLACE FUNCTION public.notify_group_changed()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_name TEXT;
  r      JSONB := to_jsonb(NEW.rhythm_config);
  v_when TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NULL;
  END IF;

  IF NEW.created_by IS DISTINCT FROM OLD.created_by AND NEW.created_by <> auth.uid() THEN
    SELECT full_name INTO v_name FROM public.user_profiles WHERE user_id = auth.uid();
    INSERT INTO public.notifications (user_id, type, title, message, link)
    VALUES (NEW.created_by, 'ownership_transferred', 'You Are Now Group Owner',
      COALESCE(v_name, 'The previous owner') || ' made you the owner of "' || NEW.name || '"', '/accountability');
  END IF;

  IF NEW.rhythm_config IS DISTINCT FROM OLD.rhythm_config AND r ->> 'day' IS NOT NULL THEN
    v_when := (r ->> 'day') || 's at ' || COALESCE(r ->> 'time', '')
      || CASE WHEN r ->> 'day2' IS NOT NULL
           THEN ' & ' || (r ->> 'day2') || 's at ' || COALESCE(r ->> 'time2', r ->> 'time', '')
           ELSE '' END;
    INSERT INTO public.notifications (user_id, type, title, message, link)
    SELECT m.user_id, 'rhythm_updated', 'Meeting Schedule Updated',
      '"' || NEW.name || '" now meets ' || COALESCE(r ->> 'frequency', '') || ' on ' || v_when, '/accountability'
    FROM public.user_group_memberships m
    WHERE m.group_id = NEW.id AND m.user_id <> auth.uid();
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS notify_group_changed ON public.accountability_groups;
CREATE TRIGGER notify_group_changed
  AFTER UPDATE ON public.accountability_groups
  FOR EACH ROW EXECUTE FUNCTION public.notify_group_changed();
