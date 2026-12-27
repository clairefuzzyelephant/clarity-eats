import React, { useState, useImperativeHandle, useEffect, useRef } from "react"
import { Link } from "gatsby"
import {
  AiOutlineMenu,
  AiOutlineClose,
  AiOutlineSearch,
  AiOutlineMail,
} from "react-icons/ai"
import getSearchResults from "./searchPosts"

function Links({ close, showArchive }) {
  return (
    <>
      <Link to="/" onClick={close}>
        home
      </Link>
      <Link to="/about/" onClick={close}>
        about
      </Link>
      <Link to="/thebestof/" onClick={close}>
        faves
      </Link>
      <button onClick={showArchive}>archive</button>
    </>
  )
}

export function MobileActions({ menu, months, onSubscribe }) {
  const sheet = useRef(null)
  const [panel, setPanel] = useState("menu")
  const [query, setQuery] = useState("")
  useImperativeHandle(menu, () => ({ archive: () => open("archive") }))
  const close = () => sheet.current.close()
  function open(name) {
    setPanel(name)
    if (!sheet.current.open) sheet.current.showModal()
  }
  useEffect(() => {
    if (!sheet.current.open) return
    const field = sheet.current.querySelector("input")
    const heading = sheet.current.querySelector("h2")
    sheet.current.scrollTop = 0
    ;(field || heading).focus({ preventScroll: true })
  }, [panel])
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 721px)")
    const resize = () => {
      if (desktop.matches) close()
    }
    desktop.addEventListener("change", resize)
    return () => desktop.removeEventListener("change", resize)
  }, [])
  const results = query.trim().length >= 3 ? getSearchResults(query) : []
  return (
    <div className="phoneActions">
      <button
        aria-label="Search posts"
        aria-haspopup="dialog"
        onClick={() => open("search")}
      >
        <AiOutlineSearch />
      </button>
      <button
        aria-label="Open menu"
        aria-haspopup="dialog"
        onClick={() => open("menu")}
      >
        <AiOutlineMenu />
      </button>
      <dialog
        ref={sheet}
        className="phoneSheet"
        aria-labelledby="phoneTitle"
        onClose={() => {
          setQuery("")
          setPanel("menu")
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close()
        }}
      >
        <div>
          <div className="phoneBar">
            <h2 tabIndex={-1} id="phoneTitle">
              {panel === "menu" ? "clarity eats" : panel}
            </h2>
            <button aria-label="Close panel" onClick={close}>
              <AiOutlineClose />
            </button>
          </div>
          {panel === "menu" && (
            <nav aria-label="Mobile">
              <Links close={close} showArchive={() => open("archive")} />
              <Link to="/#destinations" onClick={close}>
                take me somewhere...
              </Link>
              <button
                onClick={() => {
                  close()
                  onSubscribe()
                }}
              >
                subscribe
              </button>
            </nav>
          )}
          {panel === "archive" && (
            <>
              <button onClick={() => open("menu")}>← menu</button>
              {Object.entries(months).map(([month, count]) => (
                <Link key={month} onClick={close} to={"/" + month + "/"}>
                  {month.slice(0, -4)} {month.slice(-4)} <small>{count}</small>
                </Link>
              ))}
            </>
          )}
          {panel === "search" && (
            <>
              <input
                type="search"
                aria-label="Search all posts"
                placeholder="search posts..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <div role="status">
                {query.trim().length >= 3
                  ? results.length + " results"
                  : "enter at least 3 characters"}
              </div>
              {results.map((post) => (
                <Link to={post.url} key={post.url} onClick={close}>
                  {post.title}
                </Link>
              ))}
            </>
          )}
        </div>
      </dialog>
    </div>
  )
}

export function MobileFooter({ menu }) {
  return (
    <footer className="phoneFoot">
      <nav aria-label="Footer">
        <Links showArchive={() => menu.current.archive()} />
      </nav>
      <a href="mailto:clarityeats@gmail.com">
        <AiOutlineMail /> email me
      </a>
      <a href="#journal-top">↑ back to top</a>
      <small>© clarity eats 2026</small>
    </footer>
  )
}
