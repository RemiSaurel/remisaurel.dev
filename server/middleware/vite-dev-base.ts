// Dev only. Vite serves its modules under Nuxt's base (/_nuxt/), but the Vite DevTools dock
// imports its client scripts (the component inspector's crosshair among them) from the root:
// /@id/... falls through to the Nuxt router and answers HTML, so the dock action never loads.
// Send those requests to the same path under the base.
export default defineEventHandler((event) => {
  if (!import.meta.dev)
    return
  const url = event.node.req.url ?? ''
  if (url.startsWith('/@id/') || url.startsWith('/@fs/'))
    return sendRedirect(event, `/_nuxt${url}`, 307)
})
