import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Card from '@/components/Card/Card'
import CheckboxGroup from '@/components/CheckboxGroup/CheckboxGroup'
import DynamicInput from '@/components/DynamicInput/DynamicInput'
import PhotoInput from '@/components/PhotoInput/PhotoInput'
import ProgressBar from '@/components/ProgressBar/ProgressBar'
import TagInput from '@/components/TagInput/TagInput'

const meta: Meta = { title: 'Components/Forms' }
export default meta

function CheckboxGroupDemo() {
  const [value, setValue] = useState(['plan'])
  return (
    <CheckboxGroup
      label="What would you like to join?"
      value={value}
      onChange={setValue}
      options={[
        { value: 'plan', label: 'Bible reading plan', description: 'A passage each day' },
        { value: 'group', label: 'Accountability group' },
      ]}
    />
  )
}

export const TextInput: StoryObj = {
  render: () => <DynamicInput label="Full name" name="name" placeholder="Your name" onChange={() => {}} />,
}
export const TextInputWithError: StoryObj = {
  render: () => <DynamicInput label="Full name" name="name" error="Name is required" onChange={() => {}} />,
}
export const Textarea: StoryObj = {
  render: () => <DynamicInput type="textarea" label="Bio" name="bio" onChange={() => {}} />,
}
export const Select: StoryObj = {
  render: () => (
    <DynamicInput
      type="select"
      label="Stage"
      name="stage"
      options={[
        { value: 'idea', label: 'Idea' },
        { value: 'launched', label: 'Launched' },
      ]}
      onChange={() => {}}
    />
  ),
}
export const Checkboxes: StoryObj = { render: () => <CheckboxGroupDemo /> }
export const Tags: StoryObj = {
  render: () => (
    <TagInput label="Skills" initialTags={['Design', 'Engineering', 'Marketing']} selectedTags={['Design']} onChange={() => {}} />
  ),
}
export const Photo: StoryObj = {
  render: () => <PhotoInput label="Profile photo" name="storybook-photo" onChange={() => {}} />,
}
export const Progress: StoryObj = { render: () => <ProgressBar value={40} label="Onboarding progress" /> }
export const CardWithSlots: StoryObj = {
  render: () => (
    <Card title="Card title" footer="Footer">
      Card content
    </Card>
  ),
}
