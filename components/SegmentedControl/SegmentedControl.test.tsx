import { fireEvent, render, screen } from '@testing-library/react';
import SegmentedControl from './SegmentedControl';

const options = [
  { value: 'month' as const, label: 'Month' },
  { value: 'list' as const, label: 'List' },
];

describe('SegmentedControl', () => {
  it('tells assistive technology which option is chosen', () => {
    render(<SegmentedControl label="View" value="month" onChange={() => {}} options={options} />);

    expect(screen.getByRole('group', { name: 'View' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Month' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'List' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('reports the option that was pressed', () => {
    const onChange = jest.fn();
    render(<SegmentedControl label="View" value="month" onChange={onChange} options={options} />);

    fireEvent.click(screen.getByRole('button', { name: 'List' }));

    expect(onChange).toHaveBeenCalledWith('list');
  });
});
