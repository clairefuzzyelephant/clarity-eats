import React from "react"
import { graphql, useStaticQuery } from "gatsby"

export default function Seo({ path, title, description, post }) {
  const { site } = useStaticQuery(graphql`
    query JournalSeoMetadata {
      site {
        siteMetadata { siteUrl title description }
      }
    }
  `)
  const meta = site.siteMetadata
  const url = new URL(path.replace(/\/?$/, "/"), meta.siteUrl).href
  const headline = title || meta.title
  const summary = description || meta.description
  const imagePath = post?.featuredImage?.publicURL
  const image = imagePath && new URL(imagePath, meta.siteUrl).href
  const article = post && {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    mainEntityOfPage: url,
    headline,
    description: summary,
    datePublished: post.published,
    image,
  }

  return (
    <>
      <title>{title ? title + " | " + meta.title : meta.title}</title>
      <meta name="description" content={summary} />
      <link rel="canonical" href={url} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content={post ? "article" : "website"} />
      <meta property="og:title" content={headline} />
      <meta property="og:description" content={summary} />
      {image && <meta property="og:image" content={image} />}
      <meta name="twitter:card" content={image ? "summary_large_image" : "summary"} />
      {article && (
        <script type="application/ld+json">
          {JSON.stringify(article).replace(/</g, "\\u003c")}
        </script>
      )}
    </>
  )
}
