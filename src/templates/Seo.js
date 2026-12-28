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
  const isHome = url === new URL(meta.siteUrl).href
  const homeTitle = `${meta.title} | food & travel blog by claire`
  const homeDescription = "Explore clarity eats (@clarityeats), claire’s food and travel blog featuring restaurant reviews, travel diaries, and foodie discoveries around the world."
  const headline = isHome ? homeTitle : title || meta.title
  const summary = isHome ? homeDescription : description || meta.description
  const imagePath = post?.featuredImage?.publicURL
  const image = imagePath && new URL(imagePath, meta.siteUrl).href
  const website = isHome && {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: meta.title,
    alternateName: "clarityeats",
    url: meta.siteUrl,
  }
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
      <title>{isHome ? homeTitle : title ? title + " | " + meta.title : meta.title}</title>
      <meta name="description" content={summary} />
      <link rel="canonical" href={url} />
      <meta property="og:url" content={url} />
      <meta property="og:site_name" content={meta.title} />
      <meta property="og:type" content={post ? "article" : "website"} />
      <meta property="og:title" content={headline} />
      <meta property="og:description" content={summary} />
      {image && <meta property="og:image" content={image} />}
      <meta name="twitter:card" content={image ? "summary_large_image" : "summary"} />
      {website && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(website).replace(/</g, "\\u003c"),
          }}
        />
      )}
      {article && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(article).replace(/</g, "\\u003c"),
          }}
        />
      )}
    </>
  )
}
