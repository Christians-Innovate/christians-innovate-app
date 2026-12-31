'use client';

import { useRef, useState } from 'react';

const HEAD = '<base target="_blank"><meta name="viewport" content="width=device-width">';

/** Whole documents keep their own design. Fragments get readable text and a margin. */
function toDocument(html: string) {
  const headTag = /<head(\s[^>]*)?>/i;
  if (headTag.test(html)) return html.replace(headTag, (tag) => tag + HEAD);
  return `<!doctype html>${HEAD}<style>body{margin:16px;font:16px/1.5 system-ui,sans-serif;overflow-wrap:anywhere}img,table{max-width:100%}</style>${html}`;
}

interface EmailPreviewProps {
  html: string;
  title?: string;
}

/**
 * Shows an email in a frame of its own, where scripts can't run. Emails come from strangers, so never
 * put their HTML straight into a page. `allow-same-origin` only lets us measure the height, and is
 * safe because `allow-scripts` is left out: never add it.
 */
const EmailPreview = ({ html, title = 'Email' }: EmailPreviewProps) => {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(320);

  return (
    <iframe
      ref={ref}
      title={title}
      sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      referrerPolicy="no-referrer"
      srcDoc={toDocument(html)}
      onLoad={() => {
        const content = ref.current?.contentDocument?.documentElement;
        if (content) setHeight(Math.max(content.scrollHeight, 120));
      }}
      style={{ height }}
      className="block w-full rounded-control border border-rule bg-white"
    />
  );
};

export default EmailPreview;
