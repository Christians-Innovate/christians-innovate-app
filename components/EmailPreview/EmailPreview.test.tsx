import { render, screen } from '@testing-library/react';
import EmailPreview from './EmailPreview';

it('never lets an email run scripts or join the page', () => {
  render(<EmailPreview html={'<p>Hello</p><img src="x" onerror="alert(1)">'} title="Message" />);
  const frame = screen.getByTitle('Message');
  expect(frame.getAttribute('sandbox')).not.toContain('allow-scripts');
  expect(frame.getAttribute('sandbox')).not.toBeNull();
  expect(document.querySelector('img')).toBeNull();
});
