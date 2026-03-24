import Fuse from 'fuse.js'
import type { Note } from '../types'

let fuse: Fuse<Note> | null = null

export function buildSearchIndex(notes: Note[]) {
  fuse = new Fuse(notes, {
    keys: [
      { name: 'title', weight: 2 },
      { name: 'plainText', weight: 1 },
      { name: 'tags', weight: 1.5 },
    ],
    threshold: 0.3,
    includeScore: true,
    minMatchCharLength: 2,
  })
}

export function searchNotes(query: string, notes: Note[]): Note[] {
  if (!query.trim()) return notes
  if (!fuse) buildSearchIndex(notes)
  const results = fuse!.search(query)
  return results.map(r => r.item)
}
