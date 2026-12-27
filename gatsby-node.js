const path = require(`path`)
const { createFilePath } = require(`gatsby-source-filesystem`)

exports.onCreateNode = ({ node, getNode, actions }) => {
  const { createNodeField } = actions

  if (node.internal.type === `MarkdownRemark`) {
    const fileNode = getNode(node.parent)
    const slug = node.frontmatter.slug || fileNode.name

    const tag = node.rawMarkdownBody.match(/location\/([a-z_]+)/)
    const untagged = {
      boston: "boston",
      maine: "maine",
      sinbala: "arcadia",
      genkiizakaya: "dc",
      "spanishpeaks-akiraback": "montana",
    }
    createNodeField({
      node,
      name: "destination",
      value: tag ? tag[1] : untagged[slug] || "",
    })

    createNodeField({
      node,
      name: `slug`,
      value: `/${slug}/`,
    })
  }
}

exports.createPages = async ({ graphql, actions }) => {
  const { createPage } = actions
  const result = await graphql(`
    query {
      allMarkdownRemark(
        sort: { fields: [frontmatter___date], order: DESC }
        limit: 1000
      ) {
        edges {
          node {
            rawMarkdownBody
            fields {
              slug
              destination
            }
            frontmatter {
              title
              date
            }
          }
        }
      }
    }
  `)
  // Keep article text out of page context. Only use it to extract topic tags.
  const topics = new Map()
  const posts = result.data.allMarkdownRemark.edges.map(({ node }) => {
    const { rawMarkdownBody, ...post } = node
    const tags = rawMarkdownBody.match(/_tags:\s*([^\n]+)/i)?.[1] || ""
    const terms =
      (post.frontmatter.title + " " + tags.replace(/location\/\w+/g, ""))
        .toLowerCase()
        .match(/[a-z]{3,}/g) || []
    const generic = new Set([
      "the",
      "and",
      "for",
      "with",
      "from",
      "food",
      "foodie",
      "claire",
      "recommendations",
      "travel",
      "blog",
      "diary",
      "travelog",
      "day",
      "nyc",
    ])
    topics.set(
      post.fields.slug,
      new Set(terms.filter((term) => !generic.has(term)))
    )
    return { node: post }
  })

  function relatedSlugs(current) {
    const terms = topics.get(current.fields.slug)
    // Stable sorting preserves newest-first order for equally close matches.
    return posts
      .filter(({ node }) => node !== current)
      .map(({ node }) => {
        const { slug, destination } = node.fields
        const overlap = [...topics.get(slug)].filter((term) =>
          terms.has(term)
        ).length
        const local = Boolean(
          destination && destination === current.fields.destination
        )
        return { slug, local, overlap }
      })
      .sort(
        (a, b) => Number(b.local) - Number(a.local) || b.overlap - a.overlap
      )
      .slice(0, 3)
      .map((item) => item.slug)
  }
  const postsPerPage = 10
  const numPages = Math.ceil(posts.length / postsPerPage)

  const monthNames = [
    "january",
    "february",
    "march",
    "april",
    "may",
    "june",
    "july",
    "august",
    "september",
    "october",
    "november",
    "december",
  ]

  function monthLabel(dateObj) {
    return (
      monthNames[dateObj.getUTCMonth()] + dateObj.getUTCFullYear().toString()
    )
  }

  // Group posts by month
  const postsByMonth = {}
  posts.forEach(({ node }) => {
    const postDate = new Date(node.frontmatter.date)
    const label = monthLabel(postDate)

    if (!postsByMonth[label]) {
      postsByMonth[label] = []
    }
    postsByMonth[label].push(node)
  })

  //all posts, broken up by 10 posts per page for ease of access
  Array.from({ length: numPages }).forEach((_, i) => {
    createPage({
      path: i === 0 ? `/` : `/page${i + 1}`,
      component: path.resolve(`./src/templates/index.js`),
      context: {
        limit: postsPerPage,
        skip: i * postsPerPage,
        numPages,
        currentPage: i + 1,
        posts,
        postsByMonth: postsByMonth,
      },
    })
  })

  // archive of posts, sorted by month
  accumulated = 0
  Object.entries(postsByMonth).forEach(([monthLabel, postsInMonth]) => {
    createPage({
      path: `/${monthLabel}`,
      component: path.resolve(`./src/templates/index.js`),
      context: {
        posts: posts,
        month: monthLabel,
        skip: accumulated,
        limit: postsInMonth.length,
        postsByMonth: postsByMonth,
      },
    })
    accumulated += postsInMonth.length
  })

  posts.forEach(({ node }, index) => {
    createPage({
      path: node.fields.slug,
      component: path.resolve(`./src/templates/single-post.js`),
      context: {
        slug: node.fields.slug,
        related: relatedSlugs(node),
        next: index === 0 ? null : posts[index - 1].node,
        prev: index === posts.length - 1 ? null : posts[index + 1].node,
      },
    })
  })
}

// Gatsby's Head renderer calls require("deepmerge") as a function. Use Gatsby's
// own CommonJS entry instead of the older ES module hoisted by npm.
exports.onCreateWebpackConfig = ({ stage, actions }) => {
  if (stage === "build-html" || stage === "develop-html") {
    const deepmerge = require.resolve("deepmerge", {
      paths: [path.dirname(require.resolve("gatsby/package.json"))],
    })
    actions.setWebpackConfig({ resolve: { alias: { "deepmerge$": deepmerge } } })
  }
}
