/**
 * Configure your Gatsby site with this file.
 *
 * See: https://www.gatsbyjs.com/docs/gatsby-config/
 */

require("dotenv").config({
  path: `.env.${process.env.NODE_ENV}`,
})

module.exports = {
  siteMetadata: {
    siteUrl: `https://clarityeats.com/`,
    title: "clarity eats",
    description: "a food-centered travel blog. devour at your own risk!",
  },
  plugins: [
    {
      resolve: `gatsby-plugin-sitemap`,
      options: {
        serialize: ({ path }) => {
          let priority = 0.5

          if (path === `/`) {
            priority = 1.0
          } else if (path.startsWith(`/page`)) {
            priority = 0.3
          } else if (
            /^\/(january|february|march|april|may|june|july|august|september|october|november|december)\d{4}\/?$/.test(
              path
            )
          ) {
            priority = 0.4
          } else {
            priority = 0.8
          }

          return {
            url: path,
            priority,
          }
        },
      },
    },
    {
      resolve: `gatsby-source-filesystem`,
      options: {
        name: `images`,
        path: `${__dirname}/src/images/`,
      },
    },
    {
      resolve: `gatsby-source-filesystem`,
      options: {
        name: `blog`,
        path: `${__dirname}/src/blog/`,
      },
    },
    `gatsby-plugin-sharp`,
    `gatsby-transformer-sharp`,
    {
      resolve: `gatsby-transformer-remark`,
      options: {
        plugins: [
          `gatsby-remark-section-links`,
          {
            resolve: `gatsby-remark-images`,
            options: {
              maxWidth: 600,
              quality: 80,
            },
          },
        ],
      },
    },
    {
      resolve: "gatsby-plugin-flexsearch",
      options: {
        languages: ["en"],
        type: "MarkdownRemark",
        fields: [
          {
            name: "title",
            indexed: true,
            resolver: "frontmatter.title",
            attributes: {
              encode: "balance",
              tokenize: "strict",
              threshold: 6,
              depth: 3,
            },
            store: true,
          },
          {
            name: "body",
            indexed: true,
            resolver: "rawMarkdownBody",
            attributes: {
              encode: "balance",
              tokenize: "strict",
              threshold: 6,
              depth: 3,
            },
            store: true,
          },
          {
            name: "url",
            indexed: false,
            resolver: "fields.slug",
            store: true,
          },
          `gatsby-plugin-nodejs`,
        ],
      },
    },
    {
      resolve: `gatsby-plugin-disqus`,
      options: {
        shortname: `clarity-eats`,
      },
    },
    {
      resolve: "gatsby-plugin-mailchimp",
      options: {
        endpoint: process.env.MAILCHIMP_ENDPOINT, // string; add your MC list endpoint here; see instructions below
        timeout: 3500, // number; the amount of time, in milliseconds, that you want to allow mailchimp to respond to your request before timing out. defaults to 3500
      },
    },
  ],
}
