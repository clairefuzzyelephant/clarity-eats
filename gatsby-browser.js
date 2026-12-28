// Section links use smooth scrolling, but page transitions need an instant
// reset. Preserve Gatsby's saved scroll position when going back or forward.
exports.shouldUpdateScroll = ({
  prevRouterProps,
  routerProps: { location },
  getSavedScrollPosition,
}) => {
  if (
    !prevRouterProps ||
    location.hash ||
    prevRouterProps.location.pathname === location.pathname
  ) {
    return undefined
  }

  const [left, top] =
    location.action === "POP" ? getSavedScrollPosition(location) : [0, 0]

  window.scrollTo({ left: left || 0, top: top || 0, behavior: "instant" })
  return false
}
