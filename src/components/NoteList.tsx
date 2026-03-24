import { useMemo, useEffect } from 'react'
import { Pin, Star, FileText, MoreHorizontal, Plus, Trash2, Copy, FolderInput, SortAsc, SortDesc, LayoutList, LayoutGrid } from 'lucide-react'
import { useStore } from '../store'
import { searchNotes, buildSearchIndex } from '../utils/search'
import { formatDate, countWords } from '../utils/format'
import type { Note, SortBy } from '../types'

function NoteCard({
  note,
  isActive,
  isGrid,
}: {
  note: Note
  isActive: boolean
  isGrid: boolean
}) {
  const { setActiveNote, deleteNote, duplicateNote, togglePin, toggleFavorite } = useStore()

  const preview = useMemo(() => {
    const div = document.createElement('div')
    div.innerHTML = note.content
    return div.textContent?.trim().slice(0, 120) || ''
  }, [note.content])

  return (
    <div
      onClick={() => setActiveNote(note.id)}
      className={`
        group relative rounded-xl cursor-pointer transition-all duration-150
        ${isGrid ? 'p-3 border' : 'px-3 py-2.5 border'}
        ${isActive
          ? 'bg-indigo-50 border-indigo-200 dark:bg-indigo-950/40 dark:border-indigo-700/50'
          : 'bg-white dark:bg-gray-800/60 border-gray-200 dark:border-gray-700/50 hover:border-indigo-200 dark:hover:border-indigo-700/40 hover:shadow-sm'
        }
        animate-fadeIn
      `}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-1.5 min-w-0 flex-1">
          {note.isPinned && <Pin size={11} className="mt-0.5 shrink-0 text-indigo-400 fill-indigo-400" />}
          {note.isFavorite && !note.isPinned && <Star size={11} className="mt-0.5 shrink-0 text-amber-400 fill-amber-400" />}
          <div className="min-w-0 flex-1">
            <div className={`font-medium truncate leading-tight ${isActive ? 'text-indigo-900 dark:text-indigo-100' : 'text-gray-900 dark:text-gray-100'}`}>
              {note.title || <span className="text-gray-400 dark:text-gray-500 italic">Untitled</span>}
            </div>
            {!isGrid && preview && (
              <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 truncate leading-snug">
                {preview}
              </div>
            )}
          </div>
        </div>

        {/* Context menu */}
        <div className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <NoteMenu note={note} />
        </div>
      </div>

      {isGrid && preview && (
        <div className="text-xs text-gray-400 dark:text-gray-500 mt-1.5 line-clamp-3 leading-relaxed">
          {preview}
        </div>
      )}

      <div className="flex items-center gap-2 mt-1.5">
        <span className="text-[10px] text-gray-400 dark:text-gray-600">{formatDate(note.updatedAt)}</span>
        {note.tags.slice(0, 2).map(tag => (
          <span key={tag} className="text-[10px] px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-full">
            {tag}
          </span>
        ))}
        {note.tags.length > 2 && (
          <span className="text-[10px] text-gray-400">+{note.tags.length - 2}</span>
        )}
      </div>
    </div>
  )
}

function NoteMenu({ note }: { note: Note }) {
  const { deleteNote, duplicateNote, togglePin, toggleFavorite } = useStore()

  return (
    <div className="relative group/menu">
      <button
        onClick={e => e.stopPropagation()}
        className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400"
      >
        <MoreHorizontal size={13} />
      </button>
      <div className="absolute right-0 top-5 z-50 hidden group-hover/menu:block min-w-[160px] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg py-1 animate-fadeIn">
        <MenuItem icon={<Pin size={12} />} label={note.isPinned ? 'Unpin' : 'Pin'} onClick={() => togglePin(note.id)} />
        <MenuItem icon={<Star size={12} />} label={note.isFavorite ? 'Remove from Favorites' : 'Favorite'} onClick={() => toggleFavorite(note.id)} />
        <MenuItem icon={<Copy size={12} />} label="Duplicate" onClick={() => duplicateNote(note.id)} />
        <div className="my-1 border-t border-gray-100 dark:border-gray-700" />
        <MenuItem icon={<Trash2 size={12} />} label="Delete" onClick={() => deleteNote(note.id)} danger />
      </div>
    </div>
  )
}

function MenuItem({ icon, label, onClick, danger }: {
  icon: React.ReactNode
  label: string
  onClick: () => void
  danger?: boolean
}) {
  return (
    <button
      onClick={e => { e.stopPropagation(); onClick() }}
      className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-xs hover:bg-gray-50 dark:hover:bg-gray-700/60 transition-colors text-left
        ${danger ? 'text-red-500 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'}`}
    >
      {icon}
      {label}
    </button>
  )
}

const SORT_OPTIONS: { value: SortBy; label: string }[] = [
  { value: 'updatedAt', label: 'Modified' },
  { value: 'createdAt', label: 'Created' },
  { value: 'title', label: 'Title' },
  { value: 'wordCount', label: 'Length' },
]

export default function NoteList() {
  const {
    notes, activeNoteId, activeFolderId, viewMode, sortBy, sortAsc,
    searchQuery, showFavorites, showPinned, activeTag,
    setViewMode, setSortBy, toggleSortDir, createNote,
  } = useStore()

  // Rebuild search index when notes change
  useEffect(() => {
    buildSearchIndex(notes)
  }, [notes])

  const filtered = useMemo(() => {
    let list = [...notes]

    // Filter by context
    if (showFavorites) list = list.filter(n => n.isFavorite)
    else if (showPinned) list = list.filter(n => n.isPinned)
    else if (activeTag) list = list.filter(n => n.tags.includes(activeTag))
    else if (activeFolderId !== null) list = list.filter(n => n.folderId === activeFolderId)

    // Search
    if (searchQuery.trim()) list = searchNotes(searchQuery, list)

    // Sort
    list.sort((a, b) => {
      let cmp = 0
      if (sortBy === 'title') cmp = (a.title || '').localeCompare(b.title || '')
      else if (sortBy === 'wordCount') cmp = a.wordCount - b.wordCount
      else cmp = a[sortBy] - b[sortBy]
      return sortAsc ? cmp : -cmp
    })

    // Pinned always first (when not in pinned view)
    if (!showPinned) {
      list.sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0))
    }

    return list
  }, [notes, activeFolderId, showFavorites, showPinned, activeTag, searchQuery, sortBy, sortAsc])

  const title = showFavorites ? 'Favorites' : showPinned ? 'Pinned' : activeTag ? `#${activeTag}` : activeFolderId ? 'Notes' : 'All Notes'

  return (
    <div className="flex flex-col h-full bg-gray-50/60 dark:bg-gray-900/40 border-r border-gray-200 dark:border-gray-700/60">
      {/* Header */}
      <div className="px-3 pt-3 pb-2 shrink-0">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">{title}</h2>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setViewMode(viewMode === 'list' ? 'grid' : 'list')}
              className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 transition-colors"
              title={viewMode === 'list' ? 'Grid view' : 'List view'}
            >
              {viewMode === 'list' ? <LayoutGrid size={14} /> : <LayoutList size={14} />}
            </button>
            <button
              onClick={() => createNote()}
              className="p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
              title="New Note (⌘N)"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>

        {/* Sort bar */}
        <div className="flex items-center gap-1 overflow-x-auto">
          {SORT_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => sortBy === opt.value ? toggleSortDir() : setSortBy(opt.value)}
              className={`flex items-center gap-1 text-[11px] px-2 py-1 rounded-lg transition-colors whitespace-nowrap
                ${sortBy === opt.value
                  ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
            >
              {opt.label}
              {sortBy === opt.value && (sortAsc ? <SortAsc size={10} /> : <SortDesc size={10} />)}
            </button>
          ))}
        </div>
      </div>

      {/* Note list */}
      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <FileText size={28} className="text-gray-300 dark:text-gray-600 mb-2" />
            <p className="text-xs text-gray-400 dark:text-gray-500">
              {searchQuery ? 'No notes match your search' : 'No notes yet'}
            </p>
            {!searchQuery && (
              <button
                onClick={() => createNote()}
                className="mt-2 text-xs text-indigo-500 hover:text-indigo-600"
              >
                Create one
              </button>
            )}
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-2 gap-2' : 'flex flex-col gap-1.5'}>
            {filtered.map(note => (
              <NoteCard
                key={note.id}
                note={note}
                isActive={note.id === activeNoteId}
                isGrid={viewMode === 'grid'}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer count */}
      <div className="px-3 py-1.5 border-t border-gray-200 dark:border-gray-700/60 shrink-0">
        <p className="text-[10px] text-gray-400 dark:text-gray-600">
          {filtered.length} {filtered.length === 1 ? 'note' : 'notes'}
        </p>
      </div>
    </div>
  )
}
