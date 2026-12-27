export default function getSearchResults(query) {
  const index = window.__FLEXSEARCH__?.en?.index
  const store = window.__FLEXSEARCH__?.en?.store
  if (!query || !index || !store) {
    return []
  } else {
    query = query.trim()
    let tempResults = []
    Object.keys(index).forEach((idx) => {
      tempResults.push(...index[idx].values.search(query))
    })

    tempResults = Array.from(new Set(tempResults))

    var nodes = store
      .filter((node) => (tempResults.includes(node.id) ? node : null))
      .map((node) => node.node)

    return nodes
  }
}
