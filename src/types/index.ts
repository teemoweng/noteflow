export interface Note {
  id: string
  title: string
  content: string // HTML from TipTap
  plainText: string // for search
  folderId: string | null
  tags: string[]
  isPinned: boolean
  isFavorite: boolean
  createdAt: number
  updatedAt: number
  wordCount: number
}

export interface Folder {
  id: string
  name: string
  parentId: string | null
  color: string
  icon: string
  createdAt: number
  order: number
}

export type ViewMode = 'list' | 'grid'
export type SortBy = 'updatedAt' | 'createdAt' | 'title' | 'wordCount'
export type Theme = 'light' | 'dark' | 'system'
