const projectTrack = $('#projects')
const projects = $$('.room', projectTrack).map(room => ({
  room, floor: Number(room.dataset.level), title: room.dataset.title
}))
const elevator = $('#elevator')
const floorControls = $('#liftKeys')
let selected = 0, towerProgress = 0, liftRide = 0
const trailer = $('#trailer')
const liveViewer = $('#liveViewer')
const cover = $('#playTrailer')

function setupHypeYo() {
  trailer.poster = $('img',cover).src
  cover.onclick = async () => {
    cover.hidden = true
    trailer.hidden = false
    trailer.focus({preventScroll:true})
    try {
      await trailer.play()
    } catch (error) {
      if (error.name === 'AbortError') return
      if (trailer.error) showVideoError()
    }
  }
  trailer.addEventListener('error', showVideoError)
  trailer.addEventListener('ended', () => {
    trailer.hidden = true
    cover.hidden = false
  })
  $('#demoLive').append($('#livePreview img').cloneNode())
  for (const figure of $$('.product-strip [data-ref]')) {
    const button = $('[data-src-key="'+figure.dataset.ref+'"]').cloneNode(true)
    figure.prepend(button)
  }
  for (const shot of $$('.handset')) {
    shot.onclick = () => {
      pauseProjectVideos()
      const source = $('img', shot)
      $('#shotTitle').textContent = 'HypeYo · ' + shot.dataset.shot
      const image = $('img', liveViewer)
      image.src = source.src
      image.alt = source.alt
      liveViewer.showModal()
      liveViewer.scrollTop = 0
    }
  }
  $('.exit', liveViewer).onclick = () => liveViewer.close()
  liveViewer.onclick = event => {
    if (event.target === liveViewer) liveViewer.close()
  }
  $('#tryHype').addEventListener('click', pauseProjectVideos)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseProjectVideos()
  })
}

function showVideoError() {
  $('#trailerError a').href = trailer.src
  $('#trailerError').hidden = false
  trailer.hidden = true
  cover.hidden = false
}

function pauseProjectVideos(except = null) {
  for (const video of $$('video')) if (video !== except && !video.paused) video.pause()
}

function closeStops() {
  elevator.classList.remove('open')
  $('#showStops').setAttribute('aria-expanded', 'false')
}

function buildTower() {
  projects.forEach(({room,floor,title}, index) => {
    const button = document.createElement('button')
    button.innerHTML = '<b>' + floor + 'F</b><span>' + title + '</span>'
    button.setAttribute('aria-controls',room.id)
    button.onclick = () => goToFloor(index, elevator.classList.contains('open'))
    floorControls.append(button)
    $('.journey-lights').append(document.createElement('i'))
  })
  $('#showStops').onclick = () => {
    const open = elevator.classList.toggle('open')
    $('#showStops').setAttribute('aria-expanded', String(open))
    if (open) $('button[aria-pressed=true]', floorControls).focus({preventScroll:true})
  }
  elevator.addEventListener('keydown', e => {
    if (!['ArrowDown','ArrowUp'].includes(e.key)) return
    e.preventDefault()
    const i = clamp(selected + (e.key === 'ArrowUp' ? -1 : 1), 0, projects.length - 1)
    goToFloor(i)
    const target = $('#showStops').offsetWidth ? $('#showStops') : floorControls.children[i]
    target.focus({preventScroll:true})
  })
  document.addEventListener('pointerdown', e => {
    if (!elevator.contains(e.target)) closeStops()
  })
  elevator.addEventListener('focusout', e => {
    if (e.relatedTarget && !elevator.contains(e.relatedTarget)) closeStops()
  })
  $('#ascend').onclick = () => goToFloor(selected - 1, true)
  $('#descend').onclick = () => goToFloor(selected + 1, true)
  $('#toRoof').onclick = () => goToFloor(0, true)
  projectTrack.addEventListener('scroll', () => {
    if (!trailer.paused && trailer.getBoundingClientRect().bottom <= projectTrack.getBoundingClientRect().top) {
      trailer.pause()
    }
  }, {passive:true})
  setupHypeYo()
  buildExhibits()
  updateFloor(0)
}

function updateFloor(index) {
  const current = projects[index]
  selected = index
  $('#roomTitle').textContent = current.floor + 'F · ' + current.title
  projects.forEach(({room}, i) => {
    room.hidden = i !== index
    floorControls.children[i].setAttribute('aria-pressed', String(i === index))
    $('.journey-lights').children[i].classList.toggle('lit', i === index)
  })
  for (const [sel, offset] of [['#ascend',-1],['#descend',1]]) {
    const other = projects[index + offset]
    const btn = $(sel)
    btn.disabled = !other
    $('small',btn).textContent = other ? other.floor + 'F' : ''
    btn.title = other ? other.title : offset < 0 ? '已到顶层' : '已到最后一层'
  }
  pauseProjectVideos(index === 0 ? trailer : null)
  projectTrack.scrollTop = 0
}

// Normalized y coordinates in the original 1024 × 1536 tower illustration.
function towerRow(progress) { return .176 + .62 * progress }

// Three-column LED glyphs keep the moving counter the same width on every platform.
const liftGlyphs = ['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717','74644']
function drawReadout(number) {
  const glyphs = $('#floorDigits')
  if ($('#readout').textContent === number && glyphs.firstChild) return
  $('#readout').textContent = number
  let pixels = ''
  for (const [position, digit] of [...number,10].entries()) {
    Array.from(liftGlyphs[digit]).forEach((row,y) => {
      for (let x=0; x<3; x++) if (Number(row) & (4>>x)) pixels+='M'+(4*position+x)+' '+y+'h1v1h-1Z'
    })
  }
  glyphs.innerHTML = '<svg viewBox="0 0 11 5" shape-rendering="crispEdges"><path fill="currentColor" d="'+pixels+'"/></svg>'
}

function syncTower() {
  const top = projects[0].floor, base = projects[projects.length-1].floor
  const number = String(Math.round(top + (base - top) * towerProgress))
  drawReadout(number)
  placeCityImage('work', towerProgress)
}

function resetTower() {
  cancelAnimationFrame(liftRide)
  delete elevator.dataset.direction
  closeStops()
  towerProgress = 0
  updateFloor(0)
  selectFeature(0)
  showPresence(false)
  selectFan(0)
  syncTower()
}

function goToFloor(index, moveFocus = false) {
  const project = projects[index]
  if (!project || view !== 'work') return
  closeStops()
  if (moveFocus) projectTrack.focus({preventScroll:true})
  if (index === selected) return
  sfx('tap')
  cancelAnimationFrame(liftRide)
  const from = towerProgress, goal = index / (projects.length - 1)
  const down = goal > from
  const duration = 315 + Math.abs(goal - from) * 280
  updateFloor(index)
  if (reduce.matches) {
    towerProgress = goal
    delete elevator.dataset.direction
    syncTower()
    return
  }
  elevator.dataset.direction = down ? 'down' : 'up'
  project.room.animate([
    {transform: 'translateY(' + (down ? 15 : -15) + 'px)', opacity: .08},
    {transform: 'translateY(0)', opacity: 1}
  ], {duration: 285, easing: 'ease-out'})
  const start = performance.now()
  function ride(now) {
    const t = clamp((now - start) / duration, 0, 1)
    towerProgress = from + (goal - from) * t*t*(3-2*t)
    syncTower()
    if (t < 1) liftRide = requestAnimationFrame(ride)
    else delete elevator.dataset.direction
  }
  liftRide = requestAnimationFrame(ride)
}
