import TextField from '@/components/TextField/TextField'

export interface Day {
  id: string
  plan_id: string
  day_number: number
  date_assigned: string | null
  scripture_reference: string
  content_markdown: string | null
}

/** What a reading needs, whether it is new or being changed. */
export function DayFields({ day }: { day?: Day }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Day number"
          name="day_number"
          type="number"
          inputMode="numeric"
          min={1}
          required
          defaultValue={day?.day_number}
        />
        <TextField
          label="Date (optional)"
          name="date_assigned"
          type="date"
          defaultValue={day?.date_assigned?.slice(0, 10)}
        />
      </div>
      <TextField
        label="Scripture"
        name="scripture_reference"
        required
        defaultValue={day?.scripture_reference}
        placeholder="Genesis 1-3, Psalm 1"
      />
      <TextField
        label="Devotional (optional)"
        name="content_markdown"
        multiline
        rows={6}
        defaultValue={day?.content_markdown ?? undefined}
        hint="You can use Markdown: **bold**, *italic*, # heading."
      />
    </>
  )
}
