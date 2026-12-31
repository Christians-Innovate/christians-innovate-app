import { useSyncExternalStore } from 'react'
import { toDateKey } from './plan-dates'

const subscribe = () => () => {}

/** Today where the member is. The server may be in another time zone, so it only supplies the first render. */
export function useLocalToday(serverToday: string): string {
  return useSyncExternalStore(subscribe, () => toDateKey(new Date()), () => serverToday)
}
