import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'
import { db } from '../db'
import type { Note, Folder, ViewMode, SortBy, Theme } from '../types'

interface AppState {
  // Data
  notes: Note[]
  folders: Folder[]

  // UI state
  activeNoteId: string | null
  activeFolderId: string | null // null = All Notes
  viewMode: ViewMode
  sortBy: SortBy
  sortAsc: boolean
  searchQuery: string
  sidebarWidth: number
  theme: Theme
  showFavorites: boolean
  showPinned: boolean
  isSidebarCollapsed: boolean
  activeTag: string | null

  // Actions
  loadData: () => Promise<void>
  createNote: (folderId?: string | null) => Promise<Note>
  updateNote: (id: string, updates: Partial<Note>) => Promise<void>
  deleteNote: (id: string) => Promise<void>
  duplicateNote: (id: string) => Promise<void>
  togglePin: (id: string) => Promise<void>
  toggleFavorite: (id: string) => Promise<void>
  moveNote: (noteId: string, folderId: string | null) => Promise<void>

  createFolder: (name: string, parentId?: string | null) => Promise<Folder>
  updateFolder: (id: string, updates: Partial<Folder>) => Promise<void>
  deleteFolder: (id: string) => Promise<void>

  setActiveNote: (id: string | null) => void
  setActiveFolder: (id: string | null) => void
  setViewMode: (mode: ViewMode) => void
  setSortBy: (sort: SortBy) => void
  toggleSortDir: () => void
  setSearchQuery: (q: string) => void
  setSidebarWidth: (w: number) => void
  setTheme: (t: Theme) => void
  setShowFavorites: (v: boolean) => void
  setShowPinned: (v: boolean) => void
  toggleSidebar: () => void
  setActiveTag: (tag: string | null) => void
}

const FOLDER_COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444', '#14b8a6']
const FOLDER_ICONS = ['📁', '📂', '📓', '📔', '📒', '📕', '📗', '📘', '📙', '🗂️', '💼', '🎨', '🔬', '💡', '🏠', '⭐']

export const useStore = create<AppState>((set, get) => ({
  notes: [],
  folders: [],
  activeNoteId: null,
  activeFolderId: null,
  viewMode: 'list',
  sortBy: 'updatedAt',
  sortAsc: false,
  searchQuery: '',
  sidebarWidth: 260,
  theme: 'system',
  showFavorites: false,
  showPinned: false,
  isSidebarCollapsed: false,
  activeTag: null,

  loadData: async () => {
    const { seedDemoData } = await import('../db/seed')
    await seedDemoData()

    const [notes, folders] = await Promise.all([
      db.notes.orderBy('updatedAt').reverse().toArray(),
      db.folders.orderBy('order').toArray(),
    ])
    set({ notes, folders })

    // Auto-select first note if none selected
    if (!get().activeNoteId && notes.length > 0) {
      set({ activeNoteId: notes[0].id })
    }
  },

  createNote: async (folderId = null) => {
    const targetFolder = folderId ?? get().activeFolderId
    const note: Note = {
      id: uuidv4(),
      title: '',
      content: '',
      plainText: '',
      folderId: targetFolder,
      tags: [],
      isPinned: false,
      isFavorite: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      wordCount: 0,
    }
    await db.notes.add(note)
    set(state => ({ notes: [note, ...state.notes], activeNoteId: note.id }))
    return note
  },

  updateNote: async (id, updates) => {
    const now = Date.now()
    const patch = { ...updates, updatedAt: now }
    await db.notes.update(id, patch)
    set(state => ({
      notes: state.notes.map(n => n.id === id ? { ...n, ...patch } : n)
    }))
  },

  deleteNote: async (id) => {
    await db.notes.delete(id)
    const { notes, activeNoteId } = get()
    const remaining = notes.filter(n => n.id !== id)
    set({ notes: remaining })
    if (activeNoteId === id) {
      set({ activeNoteId: remaining.length > 0 ? remaining[0].id : null })
    }
  },

  duplicateNote: async (id) => {
    const original = get().notes.find(n => n.id === id)
    if (!original) return
    const copy: Note = {
      ...original,
      id: uuidv4(),
      title: original.title ? `${original.title} (Copy)` : '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    await db.notes.add(copy)
    set(state => ({ notes: [copy, ...state.notes], activeNoteId: copy.id }))
  },

  togglePin: async (id) => {
    const note = get().notes.find(n => n.id === id)
    if (!note) return
    await get().updateNote(id, { isPinned: !note.isPinned })
  },

  toggleFavorite: async (id) => {
    const note = get().notes.find(n => n.id === id)
    if (!note) return
    await get().updateNote(id, { isFavorite: !note.isFavorite })
  },

  moveNote: async (noteId, folderId) => {
    await get().updateNote(noteId, { folderId })
  },

  createFolder: async (name, parentId = null) => {
    const { folders } = get()
    const order = folders.length
    const folder: Folder = {
      id: uuidv4(),
      name,
      parentId,
      color: FOLDER_COLORS[Math.floor(Math.random() * FOLDER_COLORS.length)],
      icon: FOLDER_ICONS[0],
      createdAt: Date.now(),
      order,
    }
    await db.folders.add(folder)
    set(state => ({ folders: [...state.folders, folder] }))
    return folder
  },

  updateFolder: async (id, updates) => {
    await db.folders.update(id, updates)
    set(state => ({
      folders: state.folders.map(f => f.id === id ? { ...f, ...updates } : f)
    }))
  },

  deleteFolder: async (id) => {
    // Move notes in this folder to root
    const notesInFolder = get().notes.filter(n => n.folderId === id)
    await Promise.all(notesInFolder.map(n => db.notes.update(n.id, { folderId: null })))

    await db.folders.delete(id)
    set(state => ({
      folders: state.folders.filter(f => f.id !== id),
      notes: state.notes.map(n => n.folderId === id ? { ...n, folderId: null } : n),
      activeFolderId: state.activeFolderId === id ? null : state.activeFolderId,
    }))
  },

  setActiveNote: (id) => set({ activeNoteId: id }),
  setActiveFolder: (id) => set({ activeFolderId: id, showFavorites: false, showPinned: false, activeTag: null }),
  setViewMode: (viewMode) => set({ viewMode }),
  setSortBy: (sortBy) => set({ sortBy }),
  toggleSortDir: () => set(s => ({ sortAsc: !s.sortAsc })),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSidebarWidth: (sidebarWidth) => set({ sidebarWidth }),
  setTheme: (theme) => {
    set({ theme })
    applyTheme(theme)
    localStorage.setItem('nf-theme', theme)
  },
  setShowFavorites: (v) => set({ showFavorites: v, showPinned: false, activeFolderId: null, activeTag: null }),
  setShowPinned: (v) => set({ showPinned: v, showFavorites: false, activeFolderId: null, activeTag: null }),
  toggleSidebar: () => set(s => ({ isSidebarCollapsed: !s.isSidebarCollapsed })),
  setActiveTag: (tag) => set({ activeTag: tag, activeFolderId: null, showFavorites: false, showPinned: false }),
}))

export function applyTheme(theme: Theme) {
  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', isDark)
}

// Initialize theme from localStorage
export function initTheme() {
  const saved = (localStorage.getItem('nf-theme') as Theme) || 'system'
  applyTheme(saved)
  useStore.setState({ theme: saved })

  // Listen for system changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    const { theme } = useStore.getState()
    if (theme === 'system') applyTheme('system')
  })
}
