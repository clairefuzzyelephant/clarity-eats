import React, { useEffect, useRef, useState } from "react"
import { graphql, useStaticQuery } from "gatsby"
import { Header, Socials } from "./Journal"
import SearchResults from "./SearchResults"
import getSearchResults from "./searchPosts"
import Subscribe from "./Subscribe"
import { MobileActions, MobileFooter } from "./MobileNav"
import "./../styling/mobile-nav.css"
import "../styling/index.css"

export default function JournalLayout({ children }) {
  const { site, image, archive } = useStaticQuery(graphql`
    query JournalNavigation {
      site {
        siteMetadata {
          title
          description
        }
      }
      image: file(base: { eq: "totoro-gif2music.gif" }) {
        publicURL
      }
      archive: allMarkdownRemark(sort: { frontmatter: { date: DESC } }) {
        nodes {
          frontmatter {
            date(formatString: "MMMMYYYY")
          }
        }
      }
    }
  `)
  const [searching, setSearching] = useState(false)
  const [matches, setMatches] = useState(null)
  function closeSearch() {
    setSearching(false)
    setMatches(null)
  }
  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 720px)")
    function resize() {
      if (mobile.matches) closeSearch()
    }
    mobile.addEventListener("change", resize)
    return () => mobile.removeEventListener("change", resize)
  }, [])
  const [subscribed, setSubscribed] = useState(false)
  const dialog = useRef(null)
  const mobileMenu = useRef(null)
  const openSubscribe = () => dialog.current.showModal()
  useEffect(() => {
    if (!subscribed) return
    const popup = dialog.current
    const timer = setTimeout(
      () => {
        if (popup.open) popup.close()
      },
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 3000
        : 3300
    )
    return () => clearTimeout(timer)
  }, [subscribed])

  const months = {}
  archive.nodes.forEach(({ frontmatter }) => {
    const month = frontmatter.date.toLowerCase()
    months[month] = (months[month] || 0) + 1
  })
  return (
    <div className="journal" id="journal-top" tabIndex={-1}>
      <Header
        search={{
          open: searching,
          start: () => setSearching(true),
          close: closeSearch,
          submit: (value) => {
            const query = value.trim()
            setMatches(
              query ? { query, results: getSearchResults(query) } : null
            )
          },
        }}
        site={site}
        image={image}
        months={months}
        onSubscribe={openSubscribe}
      >
        <MobileActions
          menu={mobileMenu}
          months={months}
          onSubscribe={openSubscribe}
        />
      </Header>
      <dialog
        ref={dialog}
        onClose={() => setSubscribed(false)}
        className="subscribeDialog"
        data-thanks={subscribed}
        aria-labelledby="subscribeTitle"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current.close()
        }}
      >
        <div>
          <h2 id="subscribeTitle" aria-live="polite">
            {subscribed
              ? "thanks for subscribing!"
              : "subscribe to clarity eats"}
          </h2>
          {!subscribed && (
            <>
              <p>get new posts in your inbox.</p>
              <Subscribe
                onSuccess={() => {
                  if (dialog.current?.open) {
                    setSubscribed(true)
                    dialog.current.querySelector(".dismiss").focus()
                  }
                }}
              />
            </>
          )}
          <button
            type="button"
            className="dismiss"
            aria-label="Close"
            onClick={() => dialog.current.close()}
          >
            ×
          </button>
        </div>
      </dialog>
      <main>
        {matches && (
          <section aria-live="polite">
            <h1 className="feedHeading">
              search results for “{matches.query}”
            </h1>
            <SearchResults
              results={matches.results}
              searchQuery={matches.query}
            />
          </section>
        )}
        <div hidden={Boolean(matches)}>{children}</div>
      </main>
      <footer className="postcard" id="updates">
        <div className="postcardSeal">
          <img src={image.publicURL} alt="" />
        </div>
        <h2>postcards from clarity eats</h2>
        <p>get new food and travel stories in your inbox.</p>
        <Subscribe />
        <div className="postcardBase">
          <small>© clarity eats 2026</small>
          <div className="postcardContact">
            <Socials />
            <a href="mailto:clarityeats@gmail.com">email me</a>
          </div>
          <a href="#journal-top">↑ back to top</a>
        </div>
        <MobileFooter menu={mobileMenu} />
      </footer>
    </div>
  )
}
