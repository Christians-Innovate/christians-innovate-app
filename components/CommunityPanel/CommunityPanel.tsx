import Link from 'next/link';
import Avatar from '../Avatar/Avatar';
import { buttonClasses } from '../Button/Button';

export interface CommunityPost {
  author: string;
  avatarUrl: string | null;
  title: string;
  content: string;
}

interface CommunityPanelProps {
  kind: 'prayer' | 'launch';
  post: CommunityPost | null;
}

const COPY = {
  prayer: {
    title: 'Pray for someone',
    empty: 'No one has asked for prayer yet. You can be the first.',
    action: 'Go to prayer requests',
    className: 'bg-pray',
  },
  launch: {
    title: 'Help someone build',
    empty: 'No launches yet. Share what you are working on.',
    action: 'Go to launches',
    className: 'bg-build',
  },
};

const CommunityPanel = ({ kind, post }: CommunityPanelProps) => {
  const { title, empty, action, className } = COPY[kind];
  return (
    <section aria-labelledby={`${kind}-title`} className={`flex flex-col rounded-panel p-6 sm:p-8 ${className}`}>
      <h2 id={`${kind}-title`} className="mb-5 text-3xl font-bold tracking-tight">
        {title}
      </h2>
      <div className="mb-6 flex flex-1 gap-3">
        {post ? (
          <>
            <Avatar name={post.author} src={post.avatarUrl} />
            <div className="min-w-0">
              <p className="font-semibold">{post.author}</p>
              <p className="mt-1 text-lg leading-snug font-semibold break-words">{post.title}</p>
              <p className="mt-1 line-clamp-4 text-lg leading-relaxed break-words">{post.content}</p>
            </div>
          </>
        ) : (
          <p className="text-lg">{empty}</p>
        )}
      </div>
      <div>
        <Link href="/launch-prayer" className={buttonClasses('secondary')}>
          {action}
        </Link>
      </div>
    </section>
  );
};

export default CommunityPanel;
