// Give Markdown section headings stable anchors for navigation and deep links.
function headingText(node) {
  if (typeof node.value === "string") return node.value
  if (node.alt) return node.alt
  return (node.children || []).map(headingText).join("")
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
    for (const child of node.children || []) visit(child)
  }

  visit(markdownAST)
}
