import React from "react"
import Seo from "../templates/Seo"
import { graphql } from "gatsby"
import "../styling/index.css"

import Journal from "./Journal"
import JournalLayout from "./JournalLayout"

export function Head({ location, pageContext: { month, currentPage } }) {
  const title = month
    ? month.slice(0, -4) + " " + month.slice(-4)
    : currentPage > 1 ? "earlier posts, page " + currentPage : null
  return <Seo path={location.pathname} title={title} />
}

export default function Home({ data, pageContext }) {
  const { blog } = data

  const { month, currentPage } = pageContext
  const title = month
    ? month.slice(0, -4) + " " + month.slice(-4)
    : currentPage === 1
    ? null
    : "earlier posts"

  return (
    <div>
      <JournalLayout>
        {title && <h1 className="feedHeading">{title}</h1>}
        <Journal data={blog.posts} context={pageContext} />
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
