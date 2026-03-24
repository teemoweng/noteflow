import { useState, useRef } from 'react'
import {
  FileText, Star, Pin, FolderPlus, ChevronRight, ChevronDown,
  MoreHorizontal, Trash2, Edit3, Hash, Sun, Moon, Monitor,
  PanelLeftClose, PanelLeft, Search, Plus
} from 'lucide-react'
import { useStore } from '../store'
import type { Folder, Theme } from '../types'

function FolderItem({ folder, depth = 0 }: { folder: Folder; depth?: number }) {
  const { folders, activeFolderId, setActiveFolder, createFolder, updateFolder, deleteFolder, createNote, notes } = useStore()
  const [isOpen, setIsOpen] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState(folder.name)
  const inputRef = useRef<HTMLInputElement>(null)

  const children = folders.filter(f => f.parentId === folder.id)
  const noteCount = notes.filter(n => n.folderId === folder.id).length
  const isActive = activeFolderId === folder.id

  const handleRename = () => {
    setIsEditing(true)
    setTimeout(() => inputRef.current?.select(), 50)
  }

  const commitRename = () => {
    const name = editName.trim()
    if (name && name !== folder.name) updateFolder(folder.id, { name })
    setIsEditing(false)
  }

  return (
    <div>
      <div
        className={`group flex items-center gap-1 px-2 py-1.5 rounded-lg cursor-pointer transition-colors select-none
          ${isActive
            ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300'
            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        style={{ paddingLeft: `${8 + depth * 14}px` }}
        onClick={() => setActiveFolder(folder.id)}
      >
        {children.length > 0 ? (
          <button
            onClick={e => { e.stopPropagation(); setIsOpen(!isOpen) }}
            className="shrink-0 -ml-1"
          >
            {isOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </button>
        ) : (
          <span className="w-3 shrink-0" />
        )}

        <span className="text-sm shrink-0" style={{ color: folder.color }}>
          {folder.icon || '📁'}
        </span>

        {isEditing ? (
          <input
            ref={inputRef}
            value={editName}
            onChange={e => setEditName(e.target.value)}
            onBlur={commitRename}
            onKeyDown={e => {
              if (e.key === 'Enter') commitRename()
              if (e.key === 'Escape') setIsEditing(false)
              e.stopPropagation()
            }}
            onClick={e => e.stopPropagation()}
            className="flex-1 min-w-0 text-xs bg-transparent border-b border-indigo-400 outline-none"
            autoFocus
          />
        ) : (
          <span className="flex-1 min-w-0 text-xs font-medium truncate">{folder.name}</span>
        )}

        {noteCount > 0 && !isEditing && (
          <span className="text-[10px] text-gray-400 dark:text-gray-600 shrink-0">{noteCount}</span>
        )}

        {!isEditing && (
          <FolderMenu
            onRename={handleRename}
            onNewNote={() => createNote(folder.id)}
            onNewSubfolder={() => createFolder('New Folder', folder.id)}
            onDelete={() => deleteFolder(folder.id)}
          />
        )}
      </div>

      {isOpen && children.length > 0 && (
        <div>
          {children.map(child => (
            <FolderItem key={child.id} folder={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  )
}

function FolderMenu({ onRename, onNewNote, onNewSubfolder, onDelete }: {
  onRename: () => void
  onNewNote: () => void
  onNewSubfolder: () => void
  onDelete: () => void
}) {
  return (
    <div className="relative group/fm opacity-0 group-hover:opacity-100 shrink-0">
      <button
        onClick={e => e.stopPropagation()}
        className="p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
      >
        <MoreHorizontal size={12} />
      </button>
      <div className="absolute left-0 top-5 z-50 hidden group-hover/fm:block min-w-[160px] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg py-1 animate-fadeIn">
        <FolderMenuItem icon={<Plus size={11} />} label="New Note" onClick={onNewNote} />
        <FolderMenuItem icon={<FolderPlus size={11} />} label="New Subfolder" onClick={onNewSubfolder} />
        <FolderMenuItem icon={<Edit3 size={11} />} label="Rename" onClick={onRename} />
        <div className="my-1 border-t border-gray-100 dark:border-gray-700" />
        <FolderMenuItem icon={<Trash2 size={11} />} label="Delete" onClick={onDelete} danger />
      </div>
    </div>
  )
}

function FolderMenuItem({ icon, label, onClick, danger }: {
  icon: React.ReactNode
  label: string
  onClick: () => void
  danger?: boolean
}) {
  return (
    <button
      onClick={e => { e.stopPropagation(); onClick() }}
      className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-gray-50 dark:hover:bg-gray-700/60 text-left
        ${danger ? 'text-red-500 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'}`}
    >
      {icon}{label}
    </button>
  )
}

function TagSection() {
  const { notes, activeTag, setActiveTag } = useStore()

  const allTags = [...new Set(notes.flatMap(n => n.tags))].sort()
  if (allTags.length === 0) return null

  return (
    <div className="mt-2">
      <p className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-600">Tags</p>
      <div className="flex flex-wrap gap-1.5 px-3 pb-2">
        {allTags.map(tag => (
          <button
            key={tag}
            onClick={() => setActiveTag(activeTag === tag ? null : tag)}
            className={`flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border transition-colors
              ${activeTag === tag
                ? 'bg-indigo-100 border-indigo-300 text-indigo-700 dark:bg-indigo-900/50 dark:border-indigo-700 dark:text-indigo-300'
                : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-indigo-300 dark:hover:border-indigo-700'
              }`}
          >
            <Hash size={9} />
            {tag}
          </button>
        ))}
      </div>
    </div>
  )
}

const THEMES: { value: Theme; icon: React.ReactNode; label: string }[] = [
  { value: 'light', icon: <Sun size={13} />, label: 'Light' },
  { value: 'dark', icon: <Moon size={13} />, label: 'Dark' },
  { value: 'system', icon: <Monitor size={13} />, label: 'System' },
]

export default function Sidebar() {
  const {
    folders, activeFolderId, notes,
    setActiveFolder, createFolder, createNote,
    showFavorites, showPinned, setShowFavorites, setShowPinned,
    theme, setTheme, isSidebarCollapsed, toggleSidebar,
    searchQuery, setSearchQuery,
  } = useStore()

  const rootFolders = folders.filter(f => f.parentId === null)
  const favoriteCount = notes.filter(n => n.isFavorite).length
  const pinnedCount = notes.filter(n => n.isPinned).length

  const [isAddingFolder, setIsAddingFolder] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')

  const handleAddFolder = async () => {
    const name = newFolderName.trim()
    if (name) {
      const folder = await createFolder(name)
      setActiveFolder(folder.id)
    }
    setIsAddingFolder(false)
    setNewFolderName('')
  }

  if (isSidebarCollapsed) {
    return (
      <div className="w-12 flex flex-col items-center py-3 gap-2 border-r border-gray-200 dark:border-gray-700/60 bg-white dark:bg-gray-900 shrink-0">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500"
          title="Expand sidebar"
        >
          <PanelLeft size={16} />
        </button>
        <button onClick={() => createNote()} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500" title="New Note">
          <Plus size={16} />
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 overflow-hidden">
      {/* App Header */}
      <div className="flex items-center justify-between px-4 py-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center">
            <FileText size={13} className="text-white" />
          </div>
          <span className="font-semibold text-sm text-gray-900 dark:text-gray-100">NoteFlow</span>
        </div>
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors"
          title="Collapse sidebar"
        >
          <PanelLeftClose size={14} />
        </button>
      </div>

      {/* Search */}
      <div className="px-3 pb-2 shrink-0">
        <div className="flex items-center gap-2 px-2.5 py-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <Search size={13} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Search notes…"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-xs text-gray-700 dark:text-gray-300 placeholder-gray-400 outline-none min-w-0"
          />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 pb-2">
        {/* Static nav items */}
        <NavItem
          icon={<FileText size={13} />}
          label="All Notes"
          count={notes.length}
          active={activeFolderId === null && !showFavorites && !showPinned}
          onClick={() => setActiveFolder(null)}
        />
        <NavItem
          icon={<Star size={13} />}
          label="Favorites"
          count={favoriteCount}
          active={showFavorites}
          onClick={() => setShowFavorites(!showFavorites)}
        />
        <NavItem
          icon={<Pin size={13} />}
          label="Pinned"
          count={pinnedCount}
          active={showPinned}
          onClick={() => setShowPinned(!showPinned)}
        />

        {/* Folders */}
        {rootFolders.length > 0 && (
          <div className="mt-3">
            <div className="flex items-center justify-between px-2 mb-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-600">Folders</p>
              <button
                onClick={() => setIsAddingFolder(true)}
                className="p-0.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors"
                title="New folder"
              >
                <FolderPlus size={12} />
              </button>
            </div>
            {rootFolders.map(folder => (
              <FolderItem key={folder.id} folder={folder} />
            ))}
          </div>
        )}

        {isAddingFolder && (
          <div className="mt-1 px-2">
            <input
              autoFocus
              type="text"
              placeholder="Folder name…"
              value={newFolderName}
              onChange={e => setNewFolderName(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleAddFolder()
                if (e.key === 'Escape') { setIsAddingFolder(false); setNewFolderName('') }
              }}
              onBlur={handleAddFolder}
              className="w-full text-xs px-2 py-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg outline-none border border-indigo-300 dark:border-indigo-700 text-gray-700 dark:text-gray-300"
            />
          </div>
        )}

        {rootFolders.length === 0 && !isAddingFolder && (
          <button
            onClick={() => setIsAddingFolder(true)}
            className="mt-3 w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs text-gray-400 dark:text-gray-500 border border-dashed border-gray-200 dark:border-gray-700 rounded-xl hover:border-indigo-300 dark:hover:border-indigo-700 hover:text-indigo-500 transition-colors"
          >
            <FolderPlus size={12} />
            New Folder
          </button>
        )}

        {/* Tags */}
        <TagSection />
      </nav>

      {/* Theme switcher */}
      <div className="px-3 py-2 border-t border-gray-200 dark:border-gray-700/60 shrink-0">
        <div className="flex items-center justify-between bg-gray-100 dark:bg-gray-800 rounded-xl p-0.5">
          {THEMES.map(t => (
            <button
              key={t.value}
              onClick={() => setTheme(t.value)}
              title={t.label}
              className={`flex-1 flex items-center justify-center py-1.5 rounded-lg transition-all text-xs gap-1
                ${theme === t.value
                  ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm font-medium'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
            >
              {t.icon}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function NavItem({ icon, label, count, active, onClick }: {
  icon: React.ReactNode
  label: string
  count?: number
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors
        ${active
          ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300'
          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
        }`}
    >
      <span className={active ? 'text-indigo-500 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-600'}>{icon}</span>
      <span className="flex-1 text-left">{label}</span>
      {count !== undefined && count > 0 && (
        <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${active ? 'bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600'}`}>
          {count}
        </span>
      )}
    </button>
  )
}
