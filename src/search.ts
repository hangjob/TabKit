// Only navigate directly to web addresses. Everything else is a search.
export function destination(text: string, engine: string) {
  const query = text.trim()
  const bareHost = /^(?:[\w-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#]|$)/i.test(query)
  if (!/\s/.test(query) && (bareHost || /^https?:\/\//i.test(query))) {
    try {
      return new URL(bareHost ? 'https://' + query : query).href
    } catch {
      // Let the selected search engine handle incomplete addresses.
    }
  }
  return engine + encodeURIComponent(query)
}

export function setupSearch() {
  const form = document.querySelector<HTMLFormElement>('[role="search"]')!
  const input = form.querySelector('input')!
  const engine = form.querySelector('select')!
  form.onsubmit = event => {
    event.preventDefault()
    if (input.value.trim()) location.assign(destination(input.value, engine.value))
    else input.focus()
  }
  document.addEventListener('keydown', event => {
    if (event.key !== '/' || event.ctrlKey || event.altKey || event.metaKey ||
        event.target === input || document.querySelector('dialog[open]')) return
    event.preventDefault()
    input.focus()
  })
}
