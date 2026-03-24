import { useEffect, useRef, useState, useCallback } from 'react'
import { useStore, initTheme } from './store'
import Sidebar from './components/Sidebar'
import NoteList from './components/NoteList'
import NoteEditor from './components/NoteEditor'

const SIDEBAR_MIN = 200
const SIDEBAR_MAX = 380
const LIST_MIN = 220
const LIST_MAX = 420

function ResizeDivider({ onResize }: { onResize: (delta: number) => void }) {
  const isDragging = useRef(false)
  const startX = useRef(0)
  const cbRef = useRef(onResize)
  cbRef.current = onResize

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return
      const delta = e.clientX - startX.current
      startX.current = e.clientX
      cbRef.current(delta)
    }
    const onMouseUp = () => {
      if (!isDragging.current) return
      isDragging.current = false
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
    return () => {
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
    }
  }, [])

  return (
    <div
      onMouseDown={e => {
        e.preventDefault()
        isDragging.current = true
        startX.current = e.clientX
        document.body.style.cursor = 'col-resize'
        document.body.style.userSelect = 'none'
      }}
      className="w-1 cursor-col-resize bg-transparent hover:bg-indigo-400/40 active:bg-indigo-400/60 transition-colors shrink-0 self-stretch"
    />
  )
}

export default function App() {
  const { loadData, sidebarWidth, setSidebarWidth, isSidebarCollapsed } = useStore()
  const [listWidth, setListWidth] = useState(280)

  useEffect(() => {
    initTheme()
    loadData()
  }, [])

  // Global keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault()
        useStore.getState().createNote()
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        document.querySelector<HTMLInputElement>('input[placeholder="Search notes…"]')?.focus()
      }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  const onSidebarResize = useCallback((d: number) => {
    setSidebarWidth(Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, useStore.getState().sidebarWidth + d)))
  }, [setSidebarWidth])

  const onListResize = useCallback((d: number) => {
    setListWidth(w => Math.min(LIST_MAX, Math.max(LIST_MIN, w + d)))
  }, [])

  return (
    <div className="flex h-full bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 overflow-hidden">
      {/* Sidebar */}
      {!isSidebarCollapsed && (
        <>
          <div
            className="shrink-0 border-r border-gray-200 dark:border-gray-700/60 flex flex-col overflow-hidden"
            style={{ width: sidebarWidth }}
          >
            <Sidebar />
          </div>
          <ResizeDivider onResize={onSidebarResize} />
        </>
      )}

      {isSidebarCollapsed && (
        <Sidebar />
      )}

      {/* Note List */}
      <div
        className="shrink-0 flex flex-col overflow-hidden border-r border-gray-200 dark:border-gray-700/60"
        style={{ width: listWidth }}
      >
        <NoteList />
      </div>

      <ResizeDivider onResize={onListResize} />

      {/* Editor */}
      <div className="flex-1 min-w-0 overflow-hidden">
        <NoteEditor />
      </div>
    </div>
  )
}
