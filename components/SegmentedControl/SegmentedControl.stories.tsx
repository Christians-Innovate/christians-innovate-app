import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import SegmentedControl from './SegmentedControl';

const meta: Meta = { title: 'Components/SegmentedControl' };
export default meta;

const Example = () => {
  const [view, setView] = useState<'month' | 'list'>('month');
  return (
    <SegmentedControl
      label="View"
      value={view}
      onChange={setView}
      options={[
        { value: 'month', label: 'Month' },
        { value: 'list', label: 'List' },
      ]}
    />
  );
};

export const TwoViews: StoryObj = { render: () => <Example /> };
