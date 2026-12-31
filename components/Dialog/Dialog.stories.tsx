import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import Button from '../Button/Button';
import TextField from '../TextField/TextField';
import Dialog from './Dialog';

const meta: Meta = { title: 'Components/Dialog' };
export default meta;

function OpenableDialog() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Edit group</Button>
      {open && (
        <Dialog
          title="Edit group"
          description="Everyone in the group sees these changes."
          onClose={() => setOpen(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" form="edit-group">Save changes</Button>
            </>
          }
        >
          <form id="edit-group" className="space-y-4" onSubmit={(event) => { event.preventDefault(); setOpen(false); }}>
            <TextField label="Group name" name="name" defaultValue="Tuesday Founders" />
            <TextField label="What are you working towards?" name="goal" multiline />
          </form>
        </Dialog>
      )}
    </>
  );
}

export const WithForm: StoryObj = { render: () => <OpenableDialog /> };
export const LongContent: StoryObj = {
  render: () => (
    <Dialog title="A long title that has to wrap on a small phone without pushing the button away" onClose={() => {}} size="lg">
      {Array.from({ length: 14 }, (_, index) => (
        <p key={index} className="mb-4">The content scrolls while the title and any buttons stay where they are.</p>
      ))}
    </Dialog>
  ),
};
