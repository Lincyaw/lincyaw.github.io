/*
 * Hover definitions. A concept linked in the text (a.concept-ref, see linkConcepts in site/blog.mjs) shows its
 * definition from the note's glossary in a small card beside the word: on hover or keyboard focus, or on a tap where
 * there is no hover. The card can be entered with the pointer, so it stays while being read.
 */
const SHOW_DELAY = 120
const HIDE_DELAY = 180
const GAP = 8
const MARGIN = 12

const tip = document.createElement('div')
tip.className = 'concept-tip'
tip.id = 'concept-tip'
tip.setAttribute('role', 'tooltip')
tip.hidden = true

let current = null
let showTimer = 0
let hideTimer = 0

function place(ref) {
  const box = ref.getBoundingClientRect()
  tip.style.left = '0px'
  tip.style.top = '0px'
  const { width, height } = tip.getBoundingClientRect()
  const below = box.bottom + GAP + height <= innerHeight - MARGIN || box.top - GAP - height < MARGIN
  tip.dataset.side = below ? 'below' : 'above'
  tip.style.top = `${below ? box.bottom + GAP : box.top - GAP - height}px`
  tip.style.left = `${Math.max(MARGIN, Math.min(box.left, innerWidth - width - MARGIN))}px`
}

function show(ref) {
  clearTimeout(hideTimer)
  if (current === ref && !tip.hidden) return
  const entry = document.getElementById(`concept-${ref.dataset.concept}`)
  if (!entry) return
  current?.removeAttribute('aria-describedby')
  current = ref
  // The entry's name and definition, with links and ids left out so the copy adds no second target.
  tip.innerHTML = `<b class="concept-tip__name">${entry.querySelector('dt').innerHTML}</b><span class="concept-tip__body">${entry.querySelector('dd').innerHTML}</span>`
  tip.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'))
  tip.querySelectorAll('a').forEach(link => link.replaceWith(...link.childNodes))
  tip.hidden = false
  place(ref)
  ref.setAttribute('aria-describedby', tip.id)
}

function hide() {
  clearTimeout(showTimer)
  tip.hidden = true
  current?.removeAttribute('aria-describedby')
  current = null
}

const later = (fn, ms) => { clearTimeout(hideTimer); hideTimer = setTimeout(fn, ms) }
const refOf = target => target instanceof Element ? target.closest('a.concept-ref') : null

if (document.querySelector('[data-glossary]')) {
  document.body.append(tip)
  document.addEventListener('pointerover', event => {
    if (event.pointerType !== 'mouse') return
    const ref = refOf(event.target)
    if (ref) { clearTimeout(showTimer); showTimer = setTimeout(() => show(ref), current ? 0 : SHOW_DELAY) }
    else if (tip.contains(event.target)) clearTimeout(hideTimer)
  })
  document.addEventListener('pointerout', event => {
    if (event.pointerType !== 'mouse') return
    if (refOf(event.target) || tip.contains(event.target)) { clearTimeout(showTimer); later(hide, HIDE_DELAY) }
  })
  document.addEventListener('focusin', event => { const ref = refOf(event.target); if (ref) show(ref) })
  document.addEventListener('focusout', event => { if (refOf(event.target)) later(hide, HIDE_DELAY) })
  // A click shows the definition in place instead of jumping to the glossary; a second tap, or one elsewhere, closes
  // it. Whether it was already open is read on pointerdown, before the tap's own focus opens it.
  let wasOpen = false
  document.addEventListener('pointerdown', event => { const ref = refOf(event.target); wasOpen = !!ref && current === ref && !tip.hidden })
  document.addEventListener('click', event => {
    const ref = refOf(event.target)
    if (ref) { event.preventDefault(); if (wasOpen && event.pointerType !== 'mouse') hide(); else show(ref) }
    else if (!tip.contains(event.target)) hide()
  })
  document.addEventListener('keydown', event => { if (event.key === 'Escape') hide() })
  addEventListener('scroll', () => { if (!tip.hidden) place(current) }, { passive: true })
  addEventListener('resize', hide)
  document.addEventListener('blog:language', hide)
}
