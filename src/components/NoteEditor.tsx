import { useState, useRef, useEffect, useCallback } from 'react'
import {
  Star, Pin, MoreHorizontal, Trash2, Copy, ChevronRight,
  Tag, X, Hash, FileText, Maximize2, Minimize2, Calendar, PanelLeft
} from 'lucide-react'
import { useStore } from '../store'
import Editor from './Editor'
import { formatDateFull } from '../utils/format'

interface TagEditorProps {
  tags: string[]
  onAdd: (tag: string) => void
  onRemove: (tag: string) => void
}

function TagEditor({ tags, onAdd, onRemove }: TagEditorProps) {
  const [input, setInput] = useState('')
  const [isEditing, setIsEditing] = useState(false)

  const handleAdd = () => {
    const tag = input.trim().toLowerCase().replace(/\s+/g, '-')
    if (tag && !tags.includes(tag)) {
      onAdd(tag)
    }
    setInput('')
  }

  return (
    <div className="flex items-center flex-wrap gap-1.5">
      {tags.map(tag => (
        <span
          key={tag}
          className="flex items-center gap-1 text-xs px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-full border border-indigo-100 dark:border-indigo-800 group"
        >
          <Hash size={9} />
          {tag}
          <button
            onClick={() => onRemove(tag)}
            className="opacity-0 group-hover:opacity-100 ml-0.5 transition-opacity"
          >
            <X size={9} />
          </button>
        </span>
      ))}

      {isEditing ? (
        <input
          autoFocus
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); handleAdd() }
            if (e.key === 'Escape') setIsEditing(false)
          }}
          onBlur={() => { handleAdd(); setIsEditing(false) }}
          placeholder="tag name…"
          className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded-full outline-none border border-indigo-300 dark:border-indigo-700 min-w-[80px] w-24 text-gray-700 dark:text-gray-300"
        />
      ) : (
        <button
          onClick={() => setIsEditing(true)}
          className="flex items-center gap-1 text-xs px-2 py-0.5 text-gray-400 dark:text-gray-600 border border-dashed border-gray-200 dark:border-gray-700 rounded-full hover:border-indigo-300 dark:hover:border-indigo-700 hover:text-indigo-500 transition-colors"
        >
          <Tag size={9} />
          Add tag
        </button>
      )}
    </div>
  )
}

export default function NoteEditor() {
  const {
    notes, activeNoteId, folders, isSidebarCollapsed,
    updateNote, deleteNote, duplicateNote, togglePin, toggleFavorite,
    toggleSidebar,
  } = useStore()

  const [isFocusMode, setIsFocusMode] = useState(false)
  const titleRef = useRef<HTMLTextAreaElement>(null)

  const note = notes.find(n => n.id === activeNoteId)

  const handleTitleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!note) return
    const title = e.target.value.replace(/\n/g, '')
    updateNote(note.id, { title })
  }, [note, updateNote])

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      // Focus the editor
      document.querySelector<HTMLElement>('.ProseMirror')?.focus()
    }
  }

  const handleEditorUpdate = useCallback((html: string, plainText: string, wordCount: number) => {
    if (!note) return
    updateNote(note.id, { content: html, plainText, wordCount })
  }, [note, updateNote])

  const handleAddTag = useCallback((tag: string) => {
    if (!note) return
    updateNote(note.id, { tags: [...note.tags, tag] })
  }, [note, updateNote])

  const handleRemoveTag = useCallback((tag: string) => {
    if (!note) return
    updateNote(note.id, { tags: note.tags.filter(t => t !== tag) })
  }, [note, updateNote])

  const folderPath = note?.folderId
    ? folders.find(f => f.id === note.folderId)?.name
    : null

  if (!note) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 text-center p-8">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center mb-4">
          <FileText size={28} className="text-indigo-400" />
        </div>
        <h3 className="text-base font-semibold text-gray-700 dark:text-gray-300 mb-1">No note selected</h3>
        <p className="text-sm text-gray-400 dark:text-gray-600 max-w-xs">
          Select a note from the list, or create a new one to get started.
        </p>
      </div>
    )
  }

  return (
    <div className={`flex flex-col h-full bg-white dark:bg-gray-900 transition-all ${isFocusMode ? 'max-w-3xl mx-auto w-full' : ''}`}>
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-2.5 border-b border-gray-200 dark:border-gray-700/60 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          {isSidebarCollapsed && (
            <button
              onClick={toggleSidebar}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 mr-1 shrink-0"
            >
              <PanelLeft size={14} />
            </button>
          )}
          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-gray-600 min-w-0">
            <FileText size={11} />
            {folderPath && (
              <>
                <span className="truncate max-w-[100px]">{folderPath}</span>
                <ChevronRight size={11} />
              </>
            )}
            <span className="truncate max-w-[160px] text-gray-500 dark:text-gray-400">
              {note.title || 'Untitled'}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => toggleFavorite(note.id)}
            title="Favorite"
            className={`p-1.5 rounded-lg transition-colors ${note.isFavorite ? 'text-amber-500' : 'text-gray-400 hover:text-amber-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          >
            <Star size={15} fill={note.isFavorite ? 'currentColor' : 'none'} />
          </button>
          <button
            onClick={() => togglePin(note.id)}
            title="Pin"
            className={`p-1.5 rounded-lg transition-colors ${note.isPinned ? 'text-indigo-500' : 'text-gray-400 hover:text-indigo-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          >
            <Pin size={15} fill={note.isPinned ? 'currentColor' : 'none'} />
          </button>
          <button
            onClick={() => setIsFocusMode(!isFocusMode)}
            title={isFocusMode ? 'Exit Focus Mode' : 'Focus Mode'}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            {isFocusMode ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>

          {/* More menu */}
          <div className="relative group/more">
            <button className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <MoreHorizontal size={15} />
            </button>
            <div className="absolute right-0 top-8 z-50 hidden group-hover/more:block min-w-[160px] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg py-1 animate-fadeIn">
              <MoreMenuItem icon={<Copy size={12} />} label="Duplicate" onClick={() => duplicateNote(note.id)} />
              <div className="my-1 border-t border-gray-100 dark:border-gray-700" />
              <MoreMenuItem icon={<Trash2 size={12} />} label="Delete" onClick={() => deleteNote(note.id)} danger />
            </div>
          </div>
        </div>
      </div>

      {/* Note content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Title */}
        <div className="px-8 pt-6 pb-2 shrink-0">
          <textarea
            ref={titleRef}
            value={note.title}
            onChange={handleTitleChange}
            onKeyDown={handleTitleKeyDown}
            placeholder="Untitled"
            rows={1}
            className="w-full resize-none bg-transparent text-2xl font-bold text-gray-900 dark:text-gray-50 placeholder-gray-300 dark:placeholder-gray-700 outline-none leading-tight overflow-hidden"
            style={{ height: 'auto' }}
            onInput={e => {
              const t = e.target as HTMLTextAreaElement
              t.style.height = 'auto'
              t.style.height = t.scrollHeight + 'px'
            }}
          />
        </div>

        {/* Meta */}
        <div className="px-8 pb-3 shrink-0 flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-gray-600">
            <Calendar size={11} />
            {formatDateFull(note.updatedAt)}
          </div>
          <TagEditor tags={note.tags} onAdd={handleAddTag} onRemove={handleRemoveTag} />
        </div>

        {/* Editor */}
        <div className="flex-1 overflow-hidden">
          <Editor
            key={note.id}
            noteId={note.id}
            content={note.content}
            onUpdate={handleEditorUpdate}
          />
        </div>
      </div>
    </div>
  )
}

function MoreMenuItem({ icon, label, onClick, danger }: {
  icon: React.ReactNode
  label: string
  onClick: () => void
  danger?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-xs hover:bg-gray-50 dark:hover:bg-gray-700/60 text-left
        ${danger ? 'text-red-500 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'}`}
    >
      {icon}{label}
    </button>
  )
}
