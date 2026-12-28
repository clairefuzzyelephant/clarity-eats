import React from "react"
import Seo from "../templates/Seo"
import { graphql, Link } from "gatsby"
import "../styling/single-post.css"
import { Disqus } from "gatsby-plugin-disqus"
import JournalLayout from "./JournalLayout"

export function Head({ data: { markdownRemark: post } }) {
  const { title, seoTitle, description } = post.frontmatter
  return (
    <Seo
      path={post.fields.slug}
      title={seoTitle || title}
      description={description || post.excerpt}
      post={post.frontmatter}
    />
  )
}

function SectionLinks({ sections }) {
  return (
    <nav aria-label="Jump to a section">
      <ul className="readingTocLinks">
        {sections.map(section => (
          <li key={section.id}>
            <a href={"#" + encodeURIComponent(section.id)}>{section.value}</a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default function BlogPost({ data, pageContext }) {
  const { prev, next, related = [] } = pageContext
  const post = data.markdownRemark
  const sections = post.headings.filter(section => section.id && section.value)
  const showToc = sections.length >= 3

  const heading = post.frontmatter.title
    .replace(/「 +/g, "「\u00a0")
    .replace(/ +」/g, "\u00a0」")

  const disqusConfig = {
    url: "https://clarity-eats.netlify.app" + post.fields.slug,
    title: post.frontmatter.title,
    identifier: post.id,
  }

  return (
    <JournalLayout>
      <div className="readingLayout">
        <article className="readingArticle">
          <header>
            <h1>{heading}</h1>
            <time>{post.frontmatter.date}</time>
          </header>
          {showToc && (
            <details className="readingTocMobile">
              <summary>jump to...</summary>
              <SectionLinks sections={sections} />
            </details>
          )}
          <div
            className="readingBody"
            dangerouslySetInnerHTML={{ __html: post.html }}
          />
          <nav aria-label="Post navigation" className="singlePostEndNavigation">
            {next ? (
              <Link to={next.fields.slug} className="singlePostBackButton">
                ← newer post
              </Link>
            ) : (
              <div />
            )}
            <Link to="/" className="singlePostBackButton">
              home
            </Link>
            {prev ? (
              <Link to={prev.fields.slug} className="singlePostBackButton">
                older post →
              </Link>
            ) : (
              <span />
            )}
          </nav>
        </article>
        {(showToc || related.length > 0) && (
          <aside className="readingAside" aria-label="Article navigation">
            {showToc && (
              <section className="readingTocDesktop">
                <h2>jump to...</h2>
                <SectionLinks sections={sections} />
              </section>
            )}
            {related.length > 0 && <h2>keep exploring</h2>}
            {related.map(slug => {
              const story = data.suggestions.nodes.find(
                item => item.fields.slug === slug
              )
              if (!story) return null
              const { title, date, featuredImage } = story.frontmatter
              return (
                <Link className="story" key={slug} to={slug}>
                  <img alt="" src={featuredImage.childImageSharp.resize.src} />
                  <div>
                    {title}
                    <time>{date}</time>
                  </div>
                </Link>
              )
            })}
          </aside>
        )}
        <section className="readingComments">
          <h2>share your thoughts!</h2>
          <Disqus config={disqusConfig} />
        </section>
      </div>
    </JournalLayout>
  )
}
export const query = graphql`
  query JournalArticleQuery($slug: String!, $related: [String!]! = []) {
    suggestions: allMarkdownRemark(
      filter: { fields: { slug: { in: $related } } }
    ) {
      nodes {
        fields {
          slug
        }
        frontmatter {
          title
          date(formatString: "LL")
          featuredImage {
            childImageSharp {
              resize(width: 280, height: 220) {
                src
              }
            }
          }
        }
      }
    }
    markdownRemark(fields: { slug: { eq: $slug } }) {
      html
      headings {
        id
        value
      }
      excerpt(pruneLength: 160)
      id
      frontmatter {
        title
        seoTitle
        description
        published: date(formatString: "YYYY-MM-DD")
        featuredImage { publicURL }
        date(formatString: "LL")
      }
      fields {
        slug
      }
    }
  }
`
