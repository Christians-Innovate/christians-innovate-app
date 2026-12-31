import type { PassageVerse } from '@/components/Passage/Passage'
import { toDateKey } from '@/app/dashboard/plan-dates'
import type { PlanDay } from '@/app/dashboard/types'
import type { PlanDate } from '@/components/MonthWindow/months'

const christ = (text: string) => [{ text, christ: true }]
const jesusSaith = (text: string) => [{ text: 'Jesus saith unto him, ' }, { text, christ: true }]

// John 14:1-11, King James Version (public domain). The words of Christ are marked by hand.
export const JOHN_14: PassageVerse[] = [
  christ('Let not your heart be troubled: ye believe in God, believe also in me.'),
  christ("In my Father's house are many mansions: if it were not so, I would have told you. I go to prepare a place for you."),
  christ('And if I go and prepare a place for you, I will come again, and receive you unto myself; that where I am, there ye may be also.'),
  christ('And whither I go ye know, and the way ye know.'),
  'Thomas saith unto him, Lord, we know not whither thou goest; and how can we know the way?',
  jesusSaith('I am the way, the truth, and the life: no man cometh unto the Father, but by me.'),
  christ('If ye had known me, ye should have known my Father also: and from henceforth ye know him, and have seen him.'),
  'Philip saith unto him, Lord, shew us the Father, and it sufficeth us.',
  jesusSaith('Have I been so long time with you, and yet hast thou not known me, Philip? he that hath seen me hath seen the Father; and how sayest thou then, Shew us the Father?'),
  christ('Believest thou not that I am in the Father, and the Father in me? the words that I speak unto you I speak not of myself: but the Father that dwelleth in me, he doeth the works.'),
  christ("Believe me that I am in the Father, and the Father in me: or else believe me for the very works' sake."),
].map((text, index) => ({ verseNumber: index + 1, chapterNumber: 14, bookName: 'John', text }))

export const TODAY = '2026-09-23'

const DAY_MS = 24 * 60 * 60 * 1000
const MISSED = [9, 10, 45, 71, 72, 73, 101, 130, 131, 166, 188, 189, 190, 222, 251, 264]

/** A "Bible in a Year" plan, read up to yesterday with some days missed. */
export const YEAR: PlanDate[] = Array.from({ length: 365 }, (_, index) => {
  const date = new Date(Date.UTC(2026, 0, 1) + index * DAY_MS).toISOString().slice(0, 10)
  return { date, isRead: date < TODAY && !MISSED.includes(index + 1) }
})

/** The same plan for the current year, for screens that read the real clock. */
export const localToday = toDateKey(new Date())
const year = Number(localToday.slice(0, 4))
export const PLAN_DAYS: PlanDay[] = Array.from({ length: 365 }, (_, index) => {
  const date = new Date(Date.UTC(year, 0, 1) + index * DAY_MS).toISOString().slice(0, 10)
  return {
    id: String(index + 1),
    day_number: index + 1,
    date_assigned: date,
    scripture_reference: `Ezekiel ${(index % 48) + 1}, John ${(index % 21) + 1}`,
    content_markdown: null,
    created_at: `${year}-01-01T00:00:00Z`,
    user_progress: date < localToday && !MISSED.includes(index + 1) ? [{ is_completed: true }] : [],
  }
})
