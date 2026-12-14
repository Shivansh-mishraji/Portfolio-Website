const menu = document.querySelector('#mobnav')
const trigger = document.querySelector('#burger')
function setMenu(open) {
  menu.hidden = !open
  trigger.classList.toggle('open', open)
  trigger.setAttribute('aria-expanded', String(open))
  document.body.classList.toggle('nav-open', open)
}
window.toggleNav = () => setMenu(menu.hidden)
window.closeNav = () => setMenu(false)
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) {
    setMenu(false)
    trigger.focus()
  }
})
matchMedia('(max-width:980px)').addEventListener('change', () => setMenu(false))

const tabs = document.querySelectorAll('.tab')
window.switchTab = (id, selected) => {
  for (const tab of tabs) {
    tab.classList.toggle('on', tab === selected)
    tab.setAttribute('aria-pressed', String(tab === selected))
  }
  for (const panel of document.querySelectorAll('.panel')) {
    panel.classList.toggle('on', panel.id === 'panel-' + id)
  }
}
window.switchTab('core', document.querySelector('#tab-core'))
for (const bar of document.querySelectorAll('.bar-fill')) {
  bar.style.width = bar.dataset.pct + '%'
}

const archive = document.querySelector('#archive')
const search = archive.querySelector('input')
const rows = [...archive.querySelectorAll('li')]
archive.open = location.hash === '#archive'
for (const link of document.querySelectorAll('a[href="#archive"]')) {
  link.addEventListener('click', () => { archive.open = true })
}
window.addEventListener('hashchange', () => {
  if (location.hash === '#archive') archive.open = true
})
function filter() {
  const terms = search.value.toLowerCase().trim().split(/\s+/)
  let found = 0
  for (const row of rows) {
    const text = row.querySelector('strong').textContent.toLowerCase()
    row.hidden = !terms.every(term => text.includes(term))
    if (!row.hidden) found++
  }
  archive.querySelector('output').textContent = found
    ? found + ' of ' + rows.length + ' entries'
    : 'No matching projects. Try Python or FastAPI.'
}
search.addEventListener('input', filter)
filter()

const progress = document.querySelector('#prog')
const back = document.querySelector('#btt')
const nav = document.querySelector('#nav')
function scrollState() {
  const range = document.documentElement.scrollHeight - innerHeight
  progress.style.width = Math.min(100, scrollY * 100 / Math.max(1, range)) + '%'
  back.classList.toggle('show', scrollY > 400)
  nav.classList.toggle('stuck', scrollY > 50)
}
window.addEventListener('scroll', scrollState, { passive: true })
new ResizeObserver(scrollState).observe(document.body)
const links = [...nav.querySelectorAll('.nav-ul a')]
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const link = links.find(item => item.hash === '#' + entry.target.id)
    link.classList.toggle('on', entry.isIntersecting)
  }
}, { rootMargin: '-12% 0px -60% 0px' })
links.forEach(link => observer.observe(document.querySelector(link.hash)))

const form = document.querySelector('#cform')
const submit = document.querySelector('#cform-btn')
const delivery = document.querySelector('#delivery')
form.addEventListener('submit', async event => {
  event.preventDefault()
  if (submit.disabled) return
  const data = new FormData(form)
  if (data.get('_honey')) return
  if (!data.get('name').trim() || !data.get('message').trim()) {
    delivery.textContent = 'Please enter your name and a message.'
    return
  }
  data.set('_subject', data.get('subject').trim() || 'Portfolio enquiry')
  submit.disabled = true
  delivery.textContent = 'Sending…'
  try {
    const response = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
      method: 'POST',
      body: data,
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(15000)
    })
    const result = await response.json()
    if (!response.ok || String(result.success) !== 'true') throw new Error('Delivery failed')
    delivery.textContent = 'Thank you. Your message was submitted.'
    form.reset()
  } catch {
    delivery.textContent = 'Could not send your message. Please retry or email shivanshmishraji90@gmail.com.'
  } finally {
    submit.disabled = false
  }
})
