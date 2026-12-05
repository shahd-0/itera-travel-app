import { useEffect, useRef, useState } from 'react'
import OrganizerSidebar from './OrganizerSidebar.jsx'
import SearchPanel from './SearchPanel.jsx'
import './OrganizerLayout.css'

const KEY = 'itera.sidebarOpen'

// starts closed on phones, so the open sidebar doesn't cover the page
const isPhone = () => window.matchMedia('(max-width: 820px)').matches

function readOpen() {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved !== null && !isPhone()) return saved !== 'false'
  } catch {
    /* storage blocked: fall through */
  }
  return !isPhone()
}

export default function OrganizerLayout({ drafts = [], mainClassName = '', children }) {
  const [open, setOpen] = useState(readOpen)
  const [searching, setSearching] = useState(false)
  const opener = useRef(null)

  function openSearch() {
    opener.current = document.activeElement
    setSearching(true)
  }

  function closeSearch() {
    setSearching(false)
    opener.current?.focus?.() // focus goes back to where it was
  }

  // Ctrl + K (Cmd + K on a Mac) opens Search chats from anywhere
  useEffect(() => {
    function onKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        openSearch()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function toggle() {
    setOpen((o) => {
      try {
        localStorage.setItem(KEY, String(!o))
      } catch {
        /* storage blocked: just don't remember it */
      }
      return !o
    })
  }

  return (
    <div className={'org-layout' + (open ? '' : ' sidebar-collapsed')}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <OrganizerSidebar
        drafts={drafts}
        open={open}
        onToggle={toggle}
        onSearch={openSearch}
        searching={searching}
      />

      <main
        id="main-content"
        className={('org-main ' + mainClassName).trim()}
        tabIndex={-1}
      >
        {children}
      </main>

      {searching && <SearchPanel onClose={closeSearch} />}
    </div>
  )
}