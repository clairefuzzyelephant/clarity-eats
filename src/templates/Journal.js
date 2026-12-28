import React, { useState } from "react"
import { Link, navigate } from "gatsby"
import { AiOutlineInstagram, AiOutlineYoutube } from "react-icons/ai"
import SearchBar from "./SearchBar"
import { Dropdown } from "./Menu"
import coast from "./coast.svg"
import "../styling/journal.css"

export function Header({ site, image, months, onSubscribe, search, children }) {
  const years = {}
  Object.entries(months).forEach(([month, count]) => {
    const year = month.slice(-4)
    if (!years[year]) years[year] = []
    years[year].push({
      label: month.slice(0, -4) + " (" + count + ")",
      value: month,
    })
  })
  return (
    <header className="journalHeader">
      <Link className="wordmark" to="/">
        <img src={image.publicURL} alt="" />
        {site.siteMetadata.title}
      </Link>
      {children}
      <nav aria-label="Main">
        <div className="headerTools" data-searching={search.open}>
          <div className="headerLinks" aria-hidden={search.open}>
            <Link to="/">home</Link>
            <Link to="/about/">about</Link>
            <Link to="/thebestof/">faves</Link>
            <Dropdown
              placeholder="archive"
              value={null}
              options={Object.keys(years)
                .reverse()
                .map((year) => ({ label: year, options: years[year] }))}
              onChange={(item) => navigate("/" + item.value + "/")}
            />
          </div>
          <div className="menuSearch">
            <SearchBar
              isOpen={search.open}
              openSearch={search.start}
              clearSearch={search.close}
              searchFunction={search.submit}
            />
          </div>
        </div>
        <button
          type="button"
          className="signUp"
          aria-haspopup="dialog"
          onClick={onSubscribe}
        >
          subscribe
        </button>
      </nav>
    </header>
  )
}

export function Socials() {
  return (
    <div className="journalSocial">
      <a aria-label="Instagram" href="https://www.instagram.com/clarityeats/">
        <AiOutlineInstagram />
      </a>
      <a aria-label="YouTube" href="https://www.youtube.com/@clarityeats">
        <AiOutlineYoutube />
      </a>
    </div>
  )
}

// Longitude, latitude and label offsets keep nearby destinations distinct.
const places = [
  ["canada", "canada", -110, 55, -10, -17],
  ["sfba", "sf bay area", -122, 38, -23, -4],
  ["hawaii", "hawaii", -158, 21.5, 0, 0],
  ["arcadia", "arcadia, ca", -118, 34, -10, 19],
  ["montana", "montana", -111, 46, 14, -1],
  ["nyc", "new york", -74, 41, 16, 9],
  ["dc", "washington, dc", -77, 39, -4, 22],
  ["boston", "boston", -71, 42, 26, -7],
  ["maine", "maine", -70, 44, 9, -21],
  ["europe", "europe", 3, 46, 0, 0],
  ["china", "shanghai", 121, 31, -18, -8],
  ["hong_kong", "hong kong", 114, 22, -12, 12],
  ["taiwan", "taiwan", 121, 24, 10, 16],
  ["korea", "korea", 127, 37, 1, -20],
  ["japan", "japan", 138, 36, 14, -3],
].map(([value, label, lon, lat, dx = 0, dy = 0]) => ({
  value,
  label,
  x: lon + 180,
  y: 90 - lat,
  dx,
  dy,
}))

const resultDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

function TravelMap({ posts }) {
  const [selected, setSelected] = useState(null)
  const [page, setPage] = useState(1)
  function choose(place) {
    setSelected(place)
    setPage(1)
  }
  const byDestination = new Map()
  posts.forEach((post) => {
    const key = post.node.fields.destination
    if (!byDestination.has(key)) byDestination.set(key, [])
    byDestination.get(key).push(post)
  })
  const options = places.filter((place) => byDestination.has(place.value))
  const ranked = [...options].sort(
    (a, b) =>
      byDestination.get(b.value).length - byDestination.get(a.value).length ||
      a.label.localeCompare(b.label)
  )
  const results = byDestination.get(selected?.value) || []
  const pageSize = 5
  const pages = Math.ceil(results.length / pageSize)
  const start = (page - 1) * pageSize
  return (
    <section
      id="destinations"
      className="travel"
      aria-label="Browse posts by destination"
    >
      <h2>take me somewhere...</h2>
      <div className="atlas">
        <img alt="" src={coast} />
        <svg aria-hidden="true" viewBox="0 0 360 150">
          {options.map(({ x, y, dx, dy, value }) => (
            <g key={value}>
              <line
                x1={x}
                y1={y}
                x2={x + dx}
                y2={y + dy}
                stroke="#866c49"
                strokeWidth=".55"
              />
              <circle cx={x} cy={y} r="1.2" fill="#664a24" />
            </g>
          ))}
        </svg>
        {options.map((place) => (
          <button
            type="button"
            key={place.value}
            aria-label={place.label}
            aria-pressed={selected === place}
            className="mapPin"
            style={{
              left: (place.x + place.dx) / 3.6 + "%",
              top: (place.y + place.dy) / 1.5 + "%",
            }}
            onClick={() => choose(place)}
          >
            <span>{place.label}</span>
          </button>
        ))}
      </div>
      <Dropdown
        placement="top"
        placeholder="choose a destination"
        options={ranked}
        value={selected}
        onChange={choose}
      />
      <div aria-live="polite">
        {selected && (
          <div className="travelResults">
            <button onClick={() => choose(null)}>clear ×</button>
            <strong>
              {results.length} {results.length === 1 ? "story" : "stories"} in{" "}
              {selected.label}
            </strong>
            {results.slice(start, start + pageSize).map(({ node }) => (
              <Link key={node.fields.slug} to={node.fields.slug}>
                <span>{node.frontmatter.title}</span>
                <time dateTime={node.frontmatter.date}>
                  {resultDate.format(new Date(node.frontmatter.date))}
                </time>
              </Link>
            ))}
            {pages > 1 && (
              <nav className="travelPages" aria-label="Destination pages">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  ← previous
                </button>
                <span>
                  page {page} of {pages}
                </span>
                <button
                  type="button"
                  disabled={page === pages}
                  onClick={() => setPage(page + 1)}
                >
                  next →
                </button>
              </nav>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

function Story({ post }) {
  const { title, date, featuredImage } = post.frontmatter
  const fluid = featuredImage.childImageSharp.fluid
  return (
    <Link className="story" to={post.fields.slug}>
      <img
        alt=""
        src={fluid.src}
        srcSet={fluid.srcSet}
        sizes="(max-width: 720px) 90vw, 520px"
      />
      <div>
        {title}
        <time>{date}</time>
      </div>
    </Link>
  )
}
export default function Journal({ data, context }) {
  const lead = context.currentPage === 1
  const cards = data.map((post) => <Story key={post.fields.slug} post={post} />)
  return (
    <>
      {lead && <div className="leadStories">{cards.slice(0, 4)}</div>}
      {lead && <TravelMap posts={context.posts} />}
      {lead && cards.length > 4 && <h2>earlier posts</h2>}
      <div className="storyPairs">{cards.slice(lead ? 4 : 0)}</div>
      {context.numPages > 1 && (
        <nav className="journalPages" aria-label="Post pages">
          {Array.from({ length: context.numPages }, (_, i) => (
            <Link
              key={i}
              aria-current={context.currentPage === i + 1 ? "page" : undefined}
              to={i ? "/page" + (i + 1) + "/" : "/"}
            >
              {i + 1}
            </Link>
          ))}
        </nav>
      )}
    </>
  )
}
