// Give Markdown section headings stable anchors for navigation and deep links.
function headingText(node) {
  if (typeof node.value === "string") return node.value
  if (node.alt) return node.alt
  return (node.children || []).map(headingText).join("")
}

// Older posts use plain HTML headings, sometimes in a block with an image
// or address. Split those heading lines out and preserve the surrounding HTML.
function normalizeHtmlHeadings(node) {
  if (node.type !== "html") return [node]

  const sections = []
  let offset = 0
  const pattern = /^[ \t]*<h([23])>([^<>\r\n]+)<\/h\1>[ \t]*\r?$/gim
  for (const match of node.value.matchAll(pattern)) {
    const label = match[2].trim()
    // Keep HTML with entity references intact instead of double-escaping it.
    if (!label || /&(?:#\d+|#x[0-9a-f]+|[a-z][a-z0-9]+);/i.test(label)) continue

    const before = node.value.slice(offset, match.index)
    if (before.trim()) sections.push({ ...node, value: before })
    sections.push({
      type: "heading",
      depth: Number(match[1]),
      children: [{ type: "text", value: label }],
    })
    offset = match.index + match[0].length
  }

  if (!sections.length) return [node]
  const after = node.value.slice(offset)
  if (after.trim()) sections.push({ ...node, value: after })
  return sections
}

module.exports = ({ markdownAST }) => {
  const usedIds = new Set()

  function visit(node) {
    if (node.type === "heading" && [2, 3].includes(node.depth)) {
      const slug = headingText(node)
        .normalize("NFC")
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\p{M}]+/gu, "-")
        .replace(/^-+|-+$/g, "")

      const base = "section-" + (slug || "heading")
      let id = base
      let suffix = 2
      while (usedIds.has(id)) {
        id = base + "-" + suffix++
      }
      usedIds.add(id)

      node.data = node.data || {}
      node.data.hProperties = {
        ...node.data.hProperties,
        id,
        tabIndex: -1,
      }
    }
    if (node.children) {
      node.children = node.children.flatMap(normalizeHtmlHeadings)
      for (const child of node.children) visit(child)
    }
  }

  visit(markdownAST)
}
