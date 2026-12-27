import getSearchResults from "./searchPosts"
import React, { useState } from "react"
import { graphql } from "gatsby"
import "../styling/index.css"

import Journal from "./Journal"
import JournalLayout from "./JournalLayout"
import Menu from "./Menu.js"
import SearchResults from "./SearchResults"
import { Helmet } from "react-helmet"

export default function Home({ data, pageContext }) {
  const { blog } = data

  const [results, setResults] = useState([])
  const [searchQuery, setSearchQuery] = useState("")
  const [searchQueryLabel, setSearchQueryLabel] = useState("")

  function search(query, queryLabel = null) {
    query = query.trim()
    let res
    res = getSearchResults(query)
    setResults(res)
    setSearchQuery(query)
    if (queryLabel) {
      setSearchQueryLabel(queryLabel)
    } else {
      setSearchQueryLabel(null)
    }
  }
  function clearSearch() {
    setSearchQuery("")
    setResults([])
  }

  return (
    <div>
      <Helmet>
        <meta charSet="utf-8" />
        <title>clarity eats</title>
      </Helmet>
      <JournalLayout>
        <Menu
          title={
            pageContext.month
              ? pageContext.month.slice(0, -4) +
                " " +
                pageContext.month.slice(-4)
              : pageContext.currentPage === 1
              ? "recent explorations"
              : "earlier posts"
          }
          searchFunction={search}
          clearSearch={clearSearch}
        />
        {searchQuery.length > 0 ? (
          <SearchResults
            results={results}
            searchQuery={searchQuery}
            queryLabel={searchQueryLabel}
          />
        ) : (
          <Journal data={blog.posts} context={pageContext} />
        )}
      </JournalLayout>
    </div>
  )
}
export const pageQuery = graphql`
  query MetadataQuery($skip: Int!, $limit: Int!) {
    blog: allMarkdownRemark(
      sort: { fields: [frontmatter___date], order: DESC }
      limit: $limit
      skip: $skip
    ) {
      posts: nodes {
        fields {
          slug
        }
        frontmatter {
          date(formatString: "LL")
          title
          featuredImage {
            childImageSharp {
              fluid(maxWidth: 800) {
                ...GatsbyImageSharpFluid
              }
            }
          }
        }
        excerpt
        id
      }
    }
  }
`
