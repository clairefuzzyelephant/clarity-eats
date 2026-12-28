import React from "react"
import Seo from "../templates/Seo"
import JournalLayout from "../templates/JournalLayout"
export default function About() {
  return (
    <JournalLayout>
      <article className="journalPage">
        <h1>about</h1>
        hello and welcome to my travel and food blog, clarity eats! i love
        trying foods in new places, so i decided to make a blog out of it. this
        is still very much a work in progress, but hopefully you'll find
        something of interest here :) ☆
        <br />
        <br />
        (follow my{" "}
        <a target="_blank" href="https://www.instagram.com/clarityeats/">
          instagram
        </a>{" "}
        and{" "}
        <a target="_blank" href="https://www.youtube.com/@clarityeats">
          youtube
        </a>{" "}
        for more content!)
        <br />
        <br />
        <i>
          all images on this site are my own unless stated otherwise. logo and
          icon art commission created by{" "}
          <a target="_blank" href="https://twitter.com/jiefinch">
            @jiefinch
          </a>
        </i>
        .
      </article>
    </JournalLayout>
  )
}

export function Head({ location }) {
  return (
    <Seo
      path={location.pathname}
      title="about"
      description="hello and welcome to my travel and food blog! i love trying foods in new places, so i decided to make a blog out of it."
    />
  )
}
