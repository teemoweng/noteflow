import { formatDistanceToNow, format, isToday, isYesterday } from 'date-fns'

export function formatDate(ts: number): string {
  const date = new Date(ts)
  if (isToday(date)) return formatDistanceToNow(date, { addSuffix: true })
  if (isYesterday(date)) return 'Yesterday'
  return format(date, 'MMM d, yyyy')
}

export function formatDateFull(ts: number): string {
  return format(new Date(ts), 'MMM d, yyyy · HH:mm')
}

export function countWords(text: string): number {
  const cleaned = text.trim()
  if (!cleaned) return 0
  // Handle both CJK and Latin words
  const cjk = (cleaned.match(/[\u4e00-\u9fff\u3400-\u4dbf\u3040-\u30ff]/g) || []).length
  const latin = (cleaned.match(/[a-zA-Z0-9]+/g) || []).length
  return cjk + latin
}

export function extractTitle(html: string): string {
  // Extract first line of text as title
  const temp = document.createElement('div')
  temp.innerHTML = html
  const text = temp.textContent || ''
  const firstLine = text.split('\n')[0].trim()
  return firstLine.slice(0, 100)
}
