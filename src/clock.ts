const formatter = new Intl.DateTimeFormat('zh-CN', {
  month: 'long', day: 'numeric', weekday: 'long',
})

export function startClock() {
  const clock = document.querySelector('time')!
  const digits = clock.querySelectorAll('span')
  const date = document.querySelector('#date')!

  function update() {
    const now = new Date()
    const time = now.toTimeString().slice(0, 5)
    if (clock.dateTime === time && date.textContent === formatter.format(now)) return
    clock.dateTime = time
    clock.setAttribute('aria-label', time)
    date.textContent = formatter.format(now)
    digits.forEach((digit, i) => {
      const value = time.replace(':', '')[i]
      if (digit.textContent === value) return
      digit.textContent = value
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        digit.animate([{ transform: 'rotateX(-65deg)' }, { transform: 'rotateX(0)' }], 220)
      }
    })
  }

  update()
  setInterval(update, 1000)
  document.addEventListener('visibilitychange', update)
}
