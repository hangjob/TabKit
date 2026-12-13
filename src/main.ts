import info from 'lucide/icons/info.svg?raw'
import search from 'lucide/icons/search.svg?raw'
import pin from 'lucide/icons/map-pin.svg?raw'
import check from 'lucide/icons/list-checks.svg?raw'
import cloud from 'lucide/icons/cloud.svg?raw'
import github from 'simple-icons/icons/github.svg?raw'
import bilibili from 'simple-icons/icons/bilibili.svg?raw'
import zhihu from 'simple-icons/icons/zhihu.svg?raw'
import xiaohongshu from 'simple-icons/icons/xiaohongshu.svg?raw'
import juejin from 'simple-icons/icons/juejin.svg?raw'
import douban from 'simple-icons/icons/douban.svg?raw'
import notion from 'simple-icons/icons/notion.svg?raw'
import youtube from 'simple-icons/icons/youtube.svg?raw'
import { startClock } from './clock'
import { setupSearch } from './search'
import { sites, tasks, weeks } from './demo-data'

startClock()
setupSearch()

const help = document.querySelector<HTMLButtonElement>('#help')!
help.innerHTML = info
help.onclick = () => document.querySelector('dialog')!.showModal()
document.querySelector('[role="search"] button')!.innerHTML = search
document.querySelector('.sky')!.innerHTML = cloud

// SVG markup comes from the local icon packages only.
const brands: Record<string, string> = {
  github, bilibili, zhihu, xiaohongshu, juejin, douban, notion, youtube,
}
for (const [label, icon, host, color] of sites) {
  const link = document.createElement('a')
  link.href = 'https://' + host
  link.style.setProperty('--brand', color)
  link.innerHTML = '<span aria-hidden="true">' + brands[icon] + '</span>'
  link.append(label)
  document.querySelector('nav')!.append(link)
}

document.querySelector('.tasks h2')!.insertAdjacentHTML('afterbegin', check)
document.querySelector('.weather h2')!.insertAdjacentHTML('afterbegin', pin)
document.querySelector('.github h2')!.insertAdjacentHTML('afterbegin', github)

const items = document.querySelector('#items')!
for (const [index, text] of tasks.entries()) {
  const label = document.createElement('label')
  const box = document.createElement('input')
  box.type = 'checkbox'
  box.checked = index === 0
  label.append(box, text)
  items.append(label)
}

function updateProgress() {
  const done = items.querySelectorAll(':checked').length
  document.querySelector('output')!.value = done + ' / ' + tasks.length
}
items.addEventListener('change', updateProgress)
updateProgress()

const chart = document.querySelector('#weeks')!
const colors = ['#ffffff12', '#154e40', '#167c56', '#22b574', '#63e698']
let total = 0
for (const value of weeks.join('')) {
  const cell = document.createElement('i')
  cell.style.backgroundColor = colors[Number(value)]
  chart.append(cell)
  total += Number(value)
}
document.querySelector('.github p')!.textContent = '近 20 周共 ' + total + ' 次贡献'
