import Dexie, { type Table } from 'dexie'
import type { Note, Folder } from '../types'

class NoteflowDB extends Dexie {
  notes!: Table<Note>
  folders!: Table<Folder>

  constructor() {
    super('NoteflowDB')
    this.version(1).stores({
      notes: 'id, folderId, updatedAt, createdAt, isPinned, isFavorite, *tags',
      folders: 'id, parentId, order, createdAt',
    })
  }
}

export const db = new NoteflowDB()
