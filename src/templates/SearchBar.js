import React, { useEffect, useRef, useState } from "react"
import { AiOutlineSearch } from "react-icons/ai"
import "../styling/menu.css"

export default function SearchBar({
  isOpen,
  openSearch,
  searchFunction,
  clearSearch,
}) {
  const [value, setValue] = useState("")
  const inputRef = useRef(null)
  const buttonRef = useRef(null)

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus({ preventScroll: true })
    }
  }, [isOpen])

  function handleSubmit(e) {
    e.preventDefault()
    if (isOpen) searchFunction(value)
  }

  function handleClear() {
    setValue("")
    clearSearch()

    if (buttonRef.current) buttonRef.current.focus()
  }

  function handleIconClick() {
    if (isOpen) {
      if (inputRef.current) inputRef.current.focus()
    } else {
      openSearch()
    }
  }

  return (
    <form
      className={`searchBar ${isOpen ? "isOpen" : ""}`}
      onSubmit={handleSubmit}
      onKeyDown={e => {
        if (isOpen && e.key === "Escape") {
          e.preventDefault()
          handleClear()
        }
      }}
    >
      <div className="searchInputWrapper">
        <button
          ref={buttonRef}
          type="button"
          className="menuSearchButton"
          aria-label={isOpen ? "Focus search input" : "Open search"}
          aria-expanded={isOpen}
          onClick={handleIconClick}
        >
          <AiOutlineSearch aria-hidden="true" />
        </button>

        <input
          ref={inputRef}
          type="text"
          placeholder="Search posts..."
          aria-label="Search posts"
          autoComplete="off"
          disabled={!isOpen}
          value={value}
          onChange={e => setValue(e.target.value)}
        />
      </div>

      <button
        type="button"
        className="clearButton"
        disabled={!isOpen}
        onClick={handleClear}
      >
        cancel
      </button>
    </form>
  )
}
