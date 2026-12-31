import React from 'react';
import Avatar from '../Avatar/Avatar';

interface PostProps {
  author: string;
  avatarUrl?: string | null;
  /** Already formatted for display, e.g. "2 hours ago". */
  when: string;
  /** What sort of post this is, e.g. "Launch" or "Prayer". Omit for comments. */
  kind?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}

/** A person's words: used for launches, prayers and comments. */
const Post = ({ author, avatarUrl, when, kind, children, actions }: PostProps) => (
  <article className="flex gap-4 py-6">
    <Avatar name={author} src={avatarUrl} />
    <div className="min-w-0 flex-1">
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="font-semibold">{author}</span>
        <span className="text-sm text-ink-muted">{kind ? `${kind}, ${when}` : when}</span>
      </p>
      <div className="mt-1 leading-relaxed">{children}</div>
      {actions && <div className="mt-2 -ml-3 flex gap-1">{actions}</div>}
    </div>
  </article>
);

export default Post;
