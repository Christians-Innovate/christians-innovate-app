'use client';

import { useSyncExternalStore } from 'react';

interface LocalTimeProps {
  date: string;
  format: (date: string) => string;
  className?: string;
}

const subscribe = () => () => {};

/** A time in the reader's own time zone, which the server cannot know, so it is filled in by the browser. */
const LocalTime = ({ date, format, className }: LocalTimeProps) => {
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false);
  return (
    <time dateTime={date} className={className}>
      {inBrowser ? format(date) : '\u00a0'}
    </time>
  );
};

export default LocalTime;
