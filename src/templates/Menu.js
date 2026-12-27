import React, { useState } from "react"
import SearchBar from "./SearchBar.js"
import Select from "react-select"

import "../styling/menu.css"

export function Dropdown({
  options,
  value,
  placeholder,
  placement = "bottom",
  onChange,
}) {
  const [menuState, setMenuState] = useState("closed")

  function closeLocationMenu() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMenuState("closed")
    } else {
      setMenuState((state) => (state === "open" ? "closing" : state))
    }
  }

  const customStyles = {
    control: (provided, state) => ({
      ...provided,
      width: "100%",
      borderWidth: 0,
      boxShadow: 0,
      color: "#1B1102",
      backgroundColor: "transparent",
      marginTop: 4,
      cursor: "pointer",
    }),
  }

  return (
    <div
      className="menuOptions"
      data-menu={menuState}
      data-placement={placement}
      onAnimationEnd={(event) => {
        if (event.animationName === "locationCollapse") {
          setMenuState("closed")
        }
      }}
    >
      <Select
        classNamePrefix="location"
        menuPlacement={placement}
        menuIsOpen={menuState !== "closed"}
        onMenuOpen={() => setMenuState("open")}
        onMenuClose={closeLocationMenu}
        styles={customStyles}
        className="menuLocationSelect"
        aria-label={placeholder}
        instanceId={placeholder.replace(/ +/g, "-")}
        isSearchable={false}
        theme={(theme) => ({
          ...theme,
          colors: {
            ...theme.colors,
            text: "#1B1102",
            primary25: "#E9DCC2",
            primary75: "#E9DCC2",
            primary50: "#d6c4a1",
            primary: "#CCB995",
          },
        })}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        options={options}
      />
    </div>
  )
}
export default function Menu({ title, searchFunction, clearSearch }) {
  const [searching, setSearching] = useState(false)

  function closeSearch() {
    clearSearch()

    setSearching(false)
  }

  return (
    <div className={`menuContainer ${searching ? "isSearching" : ""}`}>
      <div className="menuToolbar">
        <h1 className="menuOptions">{title}</h1>
        <div className="menuSearch">
          <SearchBar
            isOpen={searching}
            openSearch={() => setSearching(true)}
            searchFunction={searchFunction}
            clearSearch={closeSearch}
          />
        </div>
      </div>
    </div>
  )
}
