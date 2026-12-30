/**
 * Calendar days, such as the date of a meet or a goal's deadline.
 *
 * A day has no time of day, but JavaScript's Date is always a moment. The site stores a day as
 * midnight UTC: a number for timeline events, or 'YYYY-MM-DD', which Date also reads as midnight
 * UTC. In Iowa that moment is still the evening before, so a day must be read in UTC as well.
 *
 * Don't use these for moments, such as when a message arrived. Those belong in local time.
 */
type Day = number | string

const MS_PER_DAY = 24 * 60 * 60 * 1000

/** Text for the page, the same day for every visitor */
export const formatDay = (day: Day, options?: Intl.DateTimeFormatOptions): string =>
  new Date(day).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' })

/** 'YYYY-MM-DD', the format of <input type="date"> */
export const toDateInputValue = (day: Day): string => new Date(day).toISOString().slice(0, 10)

/** Today on the visitor's own calendar, stored the way every other day is */
export const today = (now = new Date()): number =>
  Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())

/** Whole days from today: 0 is today, negative is past */
export const daysUntil = (day: Day, now = new Date()): number =>
  (new Date(day).getTime() - today(now)) / MS_PER_DAY
