import React from "react"
import Seo from "../templates/Seo"
import JournalLayout from "../templates/JournalLayout"
export default function TheBestOf() {
  return (
    <JournalLayout>
      <article className="journalPage">
        <h1>faves</h1>
        the best of nyc according to me. updated periodically.
        <br />
        <br />
        <h3>nyc</h3>
        1. <a href="/antidote">antidote</a>
        <br />
        2. chongqing lao zao
        <br />
        3. <a href="/udonstmarks">udon st. marks</a>{" "}
        <i>
          Note: This place became TikTok-famous recently so beware of a wait!
        </i>
        <br />
        4. <a href="/chodanggol">cho dang gol</a>
        <br />
        5. nai brother sauerkraut fish
        <br />
        <br />
        <i>last updated Dec 27, 2026</i>
      </article>
    </JournalLayout>
  )
}

export function Head({ location }) {
  return (
    <Seo
      path={location.pathname}
      title="faves"
      description="the best of nyc according to me. updated periodically."
    />
  )
}
