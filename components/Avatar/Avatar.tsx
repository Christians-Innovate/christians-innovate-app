import Image from 'next/image';

interface AvatarProps {
  name: string;
  src?: string | null;
  size?: number;
}

/** Decorative: always place it next to the person's written name. */
const Avatar = ({ name, src, size = 40 }: AvatarProps) => {
  if (src) {
    return (
      <Image
        src={src}
        alt=""
        width={size}
        height={size}
        // Set here as well, because a row stretches its images to the height of the text beside them.
        style={{ width: size, height: size }}
        className="shrink-0 rounded-full object-cover"
      />
    );
  }

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-accent-wash font-semibold text-accent-hover"
    >
      {initials}
    </span>
  );
};

export default Avatar;
