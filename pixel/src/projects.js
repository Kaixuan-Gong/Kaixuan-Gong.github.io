const projectTrack = $('#projects')
const projects = $$('.room', projectTrack).map(room => ({
  room, floor: Number(room.dataset.level), title: room.dataset.title
}))
let towerProgress = 0, towerFrame = 0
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

function towerRow(progress) { return .176 + .62 * progress }

// Use the actual chapter positions, including any changes in the open demo.
// The camera interpolates between them while the label follows the reading line.
function syncTower() {
  if (view !== 'work') return
  const height = projectTrack.clientHeight
  const end = Math.max(0, projectTrack.scrollHeight - height)
  const top = clamp(projectTrack.scrollTop, 0, end)
  const lead = projects[0].room
  const space = height - lead.offsetTop - lead.offsetHeight
  const showCue = top < 1 && space >= 30 && space < 95
  const stops = projects.map(({room},i) => i ? clamp(room.offsetTop - height * .15,0,end) : 0)
  let index = 0
  while (index + 1 < stops.length && top + 1 >= stops[index+1]) index++
  const span = stops[index+1] - stops[index]
  const fraction = span > 0 ? clamp((top-stops[index])/span,0,1) : 0
  const {floor,title} = projects[index]
  projectTrack.parentElement.classList.toggle('show-cue',showCue)
  if ($('#floorName').textContent !== title) {
    $('#readout').textContent = floor + 'F'
    $('#floorName').textContent = title
  }
  towerProgress = reduce.matches ? 0 : (index + fraction) / (projects.length - 1)
  placeCityImage('work', towerProgress)
}

function queueTowerSync() {
  if (towerFrame || view !== 'work') return
  towerFrame = requestAnimationFrame(() => {
    towerFrame = 0
    syncTower()
  })
}

function buildTower() {
  setupHypeYo()
  buildExhibits()
  $('#toRoof').onclick = () => {
    projectTrack.focus({preventScroll:true})
    projectTrack.scrollTo({top:0,behavior:reduce.matches ? 'instant' : 'smooth'})
  }
  projectTrack.addEventListener('scroll', queueTowerSync, {passive:true})
  // A direct visit starts with focus on the document, before the first Tab.
  document.addEventListener('keydown', event => {
    if (view !== 'work' || changing || event.target !== document.body || event.defaultPrevented) return
    if (event.altKey || event.ctrlKey || event.metaKey || liveViewer.open) return
    const page = projectTrack.clientHeight * .85
    const amounts = {PageDown:page,PageUp:-page,ArrowDown:48,ArrowUp:-48,' ':event.shiftKey ? -page : page,
      Home:-projectTrack.scrollHeight,End:projectTrack.scrollHeight}
    if (!Object.hasOwn(amounts,event.key)) return
    event.preventDefault()
    projectTrack.scrollBy({top:amounts[event.key],behavior:reduce.matches ? 'instant' : 'smooth'})
  })
  const layout = new ResizeObserver(queueTowerSync)
  layout.observe(projectTrack)
  projects.forEach(({room}) => layout.observe(room))
  reduce.addEventListener('change',queueTowerSync)
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === trailer && !entry.isIntersecting && !trailer.paused) trailer.pause()
      if (entry.target.id === 'fanMap') entry.target.classList.toggle('in-view',entry.isIntersecting)
    }
  },{root:projectTrack})
  visibility.observe(trailer)
  visibility.observe($('#fanMap'))
  // The card scrolls natively. A wheel over the skyline drives the same page.
  $('#work').addEventListener('wheel', event => {
    if (event.ctrlKey || projectTrack.contains(event.target) || changing || liveViewer.open) return
    const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? projectTrack.clientHeight : 1
    projectTrack.scrollTop += event.deltaY * unit
  },{passive:true})
}

function resetTower() {
  selectFeature(0)
  showPresence(false)
  selectFan(0)
  projectTrack.scrollTop = 0
  syncTower()
}
