const destinations = {
  about:   { name: '央视总部大楼', image: $('#cctv'),   focus: [.285, .39] },
  work:    { name: '中国尊',      image: $('#zun'),    focus: [.25, .17] },
  contact: { name: '故宫角楼',    image: $('#palace'), focus: [.275, .44] }
}

const compactRoute = matchMedia('(max-aspect-ratio: 1/1), (max-width: 650px) and (min-height: 521px)')
const frameRects = new Map()
function placeCityImage(stop, progress = 0) {
  const location = destinations[stop]
  if (!location) return
  const portrait = compactRoute.matches
  let width, height, x, y
  if (stop === 'work') {
    // Move the camera, never rescale the facade between stops.
    width = Math.max(w * 1.085, portrait ? Math.min(h * .89, w * 1.72) : h)
    height = width * 1536 / 1024
    x = clamp(w * (portrait ? .247 : .194) - width * .25, w - width, 0)
    const row = towerRow(progress)
    const aim = portrait ? h * .171 : h * (.407 + .226 * progress)
    y = clamp(aim - height * row, (portrait ? h * .32 : h) - height, 0)
    // Both the illuminated windows and the pointer live inside the parallax layer.
    const light = $('#facadeLight')
    const span = width * (.122 + .225 * (row - .37) ** 2 + .044 * Math.max(0,.37-row))
    light.style.width = Math.round(span) + 'px'
    light.style.transform = 'translate3d(' + Math.round(x + .249 * width - span/2) + 'px,' +
      Math.round(y + row * height) + 'px,0)'
  } else {
    const aspect = 1672 / 941
    const targetHeight = portrait ? Math.max(h * .49, 335) : h
    width = Math.max(w, targetHeight * aspect)
    height = width / aspect
    const focus = location.focus[0]
    x = clamp((portrait ? .45 : .256) * w - width * focus, w - width, 0)
    y = Math.min(0, (targetHeight - height) * .48)
    if (portrait) y = 0
    world.style.setProperty('--photo-height', Math.round(y + height) + 'px')
  }
  const style = location.image.style
  style.width = width + 'px'
  style.height = height + 'px'
  style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
  frameRects.set(stop, {x, y, width, height})
  if (stop === 'contact') {
    const moon = $('#moonWish')
    moon.style.left = Math.round(x + width * .135) + 'px'
    moon.style.top = 'max(4px, calc(' + Math.round(y + height * .215) + 'px - var(--headroom)))'
    moon.style.width = Math.round(Math.max(48, width * .056)) + 'px'
  }
}

function updateCityLayout() {
  if (view === 'work') syncTower()
  else placeCityImage(view)
}

function updateView(to) {
  view = to
  if (to !== 'game') updateRouteHead(to)
  setMainHeading(to === 'game' ? 'home' : to)
  const place = destinations[to]
  world.dataset.view = to
  world.toggleAttribute('data-interior', Boolean(place))
  for (const section of $$('main > section, #game')) section.hidden = section.id !== to
  $('header').hidden = to === 'game'
  $('.placename').hidden = !place || to === 'work'
  $('#landmark').textContent = place?.name || ''
  for (const item of $$('#route a')) {
    if (item.dataset.go === to) item.setAttribute('aria-current','page')
    else item.removeAttribute('aria-current')
  }
  mx = my = dx = dy = 0
  fx = []
  shows = []
  if (to === 'game') {
    initGame()
    scenery.style.transform = ''
  }
  if (to === 'work') resetTower()
  if (to === 'about' || to === 'contact') $('#' + to).scrollTop = 0
  placeCityImage(to)
  redrawCity()
}

function initContacts() {
  const email = $('#emailAddress')
  $('#writeMail').href = email.href
  let messageTimeout
  for (const button of $$('[data-copy]')) {
    const field = $('#' + button.dataset.copy)
    const label = '邮箱'
    button.setAttribute('aria-label','复制' + label)
    button.onclick = async () => {
      let copied = false
      try {
        await navigator.clipboard.writeText(field.textContent)
        copied = true
      } catch {
        const range = document.createRange()
        range.selectNodeContents(field)
        const selection = window.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
        try { copied = document.execCommand('copy') } catch {}
        if (copied) selection.removeAllRanges()
      }
      const status = $('#copyStatus')
      status.textContent = copied ? label + '已复制' : '已选中，请手动复制'
      if (copied) sfx('star')
      clearTimeout(messageTimeout)
      messageTimeout = setTimeout(() => { status.textContent = '' }, 2800)
    }
  }
}

// Landmarks are also vanishing points for the short flights between stations.
function sceneFrame(stop, next) {
  const place = destinations[stop]
  const image = place?.image || $(night ? '#night img' : '#day img')
  const rect = image.getBoundingClientRect()
  let x = rect.left
  let y = rect.top
  let width = rect.width
  let height = rect.height
  const phone = w <= h
  if (!place && w / h > 2) {
    const fullHeight = width * image.naturalHeight / image.naturalWidth
    y += (height - fullHeight) * .54
    height = fullHeight
  }
  let focus = place?.focus || (phone ? [.2,.715] : [.445,.65])
  if (stop === 'about' && next === 'work') focus = [.755,.44]
  if (stop === 'work') focus = [.25,towerRow(towerProgress)]
  if (stop === 'contact' && next === 'home') focus = [.136,.21]
  return {
    image, x: x / w, y: y / h, width: width / w, height: height / h,
    u: (x + width * focus[0]) / w,
    v: clamp((y + height * focus[1]) / h,.12,.83)
  }
}

const smooth = n => n * n * (3 - 2 * n)
function ramp(n, a, b) { return smooth(clamp((n - a) / (b - a), 0, 1)) }
function drawBackdrop(ctx, frame, scale, centerX, centerY) {
  if (!frame.image.naturalWidth) return
  const width = ctx.canvas.width, height = ctx.canvas.height
  const scaledW = frame.width * scale, scaledH = frame.height * scale
  const x = centerX + (frame.x - frame.u) * scale
  const y = centerY + (frame.y - frame.v) * scale
  // Keep the edges of the travelling matte outside the lens, even on tall phones.
  const left = clamp(x,Math.min(0,1-scaledW),0)
  const top = Math.min(0, Math.max(y,1-scaledH))
  ctx.drawImage(frame.image, left*width, top*height, scaledW*width, scaledH*height)
}

// World-space building facades. Each side projects separately at its own depth.
const cityBlocks = Array.from({length: 36}, (_, i) => {
  const row = Math.floor(i / 2)
  return {
    side: i % 2 ? 1 : -1,
    z: 1.9 + row * 1.02 + (i % 2) * .33,
    x: .88 + Math.sin(i * 13) ** 2 * 1.52,
    width: 1.4 + Math.cos(i * 5.3) ** 2 * 1.4,
    roof: 1.7 - Math.sin(i * 4.9) ** 2 * 3.25,
    tint: i % 3
  }
})
function drawBlock(ctx, block, cameraZ, vanishingX, horizon, lens, dusk) {
  const z = block.z - cameraZ
  if (z < .12) return
  const scale = lens / z
  const inner = Math.round(vanishingX + block.x * block.side * scale)
  const outer = Math.round(inner + block.width * block.side * scale)
  const rearScale = lens / (z + 1.28)
  const rear = Math.round(vanishingX + block.x * block.side * rearScale)
  const top = Math.round(horizon + block.roof * scale)
  const backTop = Math.round(horizon + block.roof * rearScale)
  const bottom = ctx.canvas.height
  if (Math.min(top, backTop) > bottom || rear < 0 || rear > ctx.canvas.width) return
  const side = dusk ? '#302b66' : '#3c759f'
  const face = dusk ? ['#353372','#3c498a','#252558'] : ['#5293c2','#4988c6','#6ba8d0']
  ctx.fillStyle = side
  ctx.beginPath()
  ctx.moveTo(rear, backTop)
  ctx.lineTo(inner, top)
  ctx.lineTo(inner, bottom)
  ctx.lineTo(rear, bottom)
  ctx.fill()
  ctx.fillStyle = face[block.tint]
  ctx.fillRect(inner, top, outer - inner, bottom - top)
  const step = Math.max(3, Math.round(scale * .19))
  ctx.fillStyle = dusk ? '#ffb57c' : '#caf6ff'
  ctx.fillRect(inner, top, outer - inner, Math.max(1, step * .14))
  const left = Math.min(inner, outer), right = Math.max(inner, outer)
  for (let y = top + step; y < bottom; y += step) {
    if (y < -step) continue
    ctx.fillStyle = dusk ? '#1c2353' : '#28639a'
    ctx.fillRect(left, y, right - left, Math.ceil(step * .53))
    ctx.fillStyle = dusk ? '#ffc678' : '#9ee0fa'
    for (let x = left + step; x < right; x += step * 2) {
      if ((x + y + block.tint) % 7 < 3) ctx.fillRect(x, y, step * .68, step * .5)
    }
    const farY = Math.round(horizon + (y - horizon) * rearScale / scale)
    ctx.strokeStyle = dusk ? '#8863a1' : '#6095c1'
    ctx.beginPath()
    ctx.moveTo(inner, y)
    ctx.lineTo(rear, farY)
    ctx.stroke()
  }
}

function flyThrough(ctx, from, to, p, dusk) {
  const blend = ramp(p,.36,.62)
  const nx = ctx.canvas.width, ny = ctx.canvas.height
  const accelerate = ramp(p,0,.69)
  const arrive = ramp(p,.36,1)
  const pan = ramp(p,0,from.u > .89 ? .43 : .63)
  const centerX = from.u + (.5 - from.u) * pan + (to.u - .5) * arrive
  const centerY = from.v + (.48 - from.v) * accelerate + (to.v - .48) * arrive
  ctx.fillStyle = compactRoute.matches ? '#111d42' : dusk ? '#625493' : '#87cef8'
  ctx.fillRect(0,0,nx,ny)
  ctx.globalAlpha = 1
  if (blend < 1) drawBackdrop(ctx,from,1 + 5.6 * accelerate ** 2,centerX,centerY)
  ctx.globalAlpha = blend
  drawBackdrop(ctx,to,1.38 - .38 * arrive,centerX,centerY)

  const fly = ramp(p,.12,.45) * (1 - ramp(p,.57,.88))
  ctx.globalAlpha = fly * .68
  ctx.fillStyle = dusk ? '#ad79a8' : '#c4f1ff'
  ctx.fillRect(0,0,nx,ny)
  const z = 19 * ramp(p,.08,.91)
  const vx = nx * centerX
  const vy = ny * (centerY + Math.sin(p * Math.PI) * .06)
  const lens = Math.min(nx * .7, ny * .83)
  for (let i = cityBlocks.length - 1; i >= 0; i--) {
    const block = cityBlocks[i]
    ctx.globalAlpha = fly * clamp(1.35 - (block.z - z) / 12, 0, 1)
    if (ctx.globalAlpha > .01) drawBlock(ctx,block,z,vx,vy,lens,dusk)
  }
  ctx.globalAlpha = fly * .7
  ctx.fillStyle = dusk ? '#fff5b2' : '#ffffff'
  for (let i = 0; i < 50; i++) {
    const theta = i * 2.4
    const radius = (.32 + ((i * .074 + p * 2.7) % 1) ** 2) * Math.max(nx, ny)
    const ax = Math.cos(theta), ay = Math.sin(theta)
    for (let k = 0; k < 11; k++) {
      const length = radius * (1 + .012 * k)
      ctx.fillRect(Math.round(vx + ax * length), Math.round(vy + ay * length), 2, 1)
    }
  }
  ctx.globalAlpha = 1
}


// The sheet and text stay in the DOM. Quantise only the moving camera.
async function travel(to, { syncHistory = true } = {}) {
  if (changing || to === view) { closeMenu(); return }
  if (routePaths[to]) {
    if (syncHistory && location.pathname !== routePaths[to]) history.pushState({view: to}, '', routePaths[to])
  }
  const source = view
  changing = true
  closeMenu()
  if (source === 'work') {
    cancelAnimationFrame(liftRide)
    closeStops()
    pauseProjectVideos()
  }
  sfx(to === 'home' ? 'down' : 'up')
  try {
    if (to === 'game' || source === 'game' || reduce.matches) {
      if (source === 'game') endGame()
      updateView(to)
    } else {
      const nextImage = destinations[to]?.image || $(night ? '#night img' : '#day img')
      if (nextImage.decode) {
        await Promise.race([nextImage.decode().catch(() => {}), new Promise(done => setTimeout(done,350))])
      }
      const from = sceneFrame(source,to)
      let target
      const ctx = curtain.getContext('2d')
      const dusk = source === 'contact' || to === 'contact' || (source === 'home' && night) || (source === 'work' && towerProgress > .6)
      world.classList.add('travelling')
      mx = my = 0
      const duration = source === 'home' ? 1820 : to === 'home' ? 1280 : 1600
      await animate(duration, p => {
        if (p >= .3 && !target) {
          updateView(to)
          target = sceneFrame(to)
        }
        // Large, clean steps in the middle of the flight. Full detail on landing.
        const pixel = Math.max(1, Math.round(Math.min(w,h) * (.0015 + .0052 * Math.sin(p*Math.PI)**2)))
        const width = Math.ceil(w / pixel), height = Math.ceil(h / pixel)
        if (curtain.width !== width || curtain.height !== height) {
          curtain.width = width
          curtain.height = height
        }
        ctx.imageSmoothingEnabled = pixel < 3
        flyThrough(ctx,from,target || from,p,dusk)
        curtain.style.opacity = String(Math.min(ramp(p,0,.15), 1 - ramp(p,.73,.98)))
        if (p >= .795) world.classList.remove('travelling')
      })
      note(to === 'contact' ? 76 : 83,0,.36,.023,'triangle')
    }
  } catch (error) {
    console.warn('镜头动画未能完成，直接进入下一站。', error)
    if (view !== to) updateView(to)
  } finally {
    curtain.style.opacity = '0'
    curtain.width = 1
    curtain.height = 1
    world.classList.remove('travelling')
    changing = false
    if(pendingHistory)queueMicrotask(syncHistoryView)
  }
  const focus = {home:'.player',game:'#start',about:'#about',work:'#projects',contact:'#contact'}
  $(focus[to]).focus({preventScroll:true})
}

function animateLandmark(t) {
  const frame = frameRects.get(view)
  if (!frame) return
  sky.save()
  sky.translate(-dx*22 + .55*w, -dy*14 + .62*h)
  sky.scale(1.024,1.024)
  sky.translate(frame.x - .55*w,frame.y - .62*h)
  const fw = frame.width, fh = frame.height
  if (view === 'contact') {
    // The little dashes on the moat have the same colour as the roof lanterns.
    for (const [u,v,phase,speed] of sparks) {
      const shimmer = Math.sin(t*speed*2.5+phase)
      sky.globalAlpha = .48+.39*shimmer
      if (v < .48) {
        twinkle(u*fw, .53*v*fh, speed*2.6,'#fff8c6')
      } else {
        sky.fillStyle = u < .42 ? '#ffcd76' : '#e4edff'
        sky.globalAlpha *= .65
        sky.fillRect(Math.round((.02 + u*.54)*fw+shimmer*7),Math.round((.64+(v-.48)*.34)*fh),Math.round(2+6*speed),2)
      }
    }
  } else if (view === 'work') {
    const blink = Math.max(0, Math.sin(3.9*t))**6
    sky.globalAlpha = .25 + blink*.7
    for (const [x,y] of [[.155,.107],[.195,.093],[.261,.092],[.337,.102]]) {
      twinkle(fw*x,fh*y,2+blink*3,'#ff5365')
    }
    // Highlights stay anchored to the facade as the camera descends.
    for (const [u,v,phase,speed] of sparks) {
      const y = (.12+v*.76)*fh
      if (y + frame.y < -15 || y + frame.y > h+15) continue
      const flash = Math.max(0,Math.sin(t*speed+phase*6))**20
      if (flash < .03) continue
      sky.globalAlpha = flash * .88
      twinkle((.25+(u-.5)*(.083+Math.abs(v-.47)*.10))*fw,y,3.6*speed,v < .45 ? '#ffffff' : '#ffeb98')
    }
  } else {
    for (const [u,v,phase,speed] of sparks.slice(0,27)) {
      const flash = Math.max(0,Math.sin(t*speed+phase*3))**23
      sky.globalAlpha = flash*.88
      twinkle((.165+u*.24)*fw,(.165+v*.305)*fh,4*speed,'#efffff')
    }
  }
  sky.restore()
  if (view === 'about') { birds(t); animLeaves(t) }
  if (view === 'contact') drawFestival(t)
}


$('#moonWish').onclick = () => {
  if (view !== 'contact' || changing) return
  sfx('star')
  celebrate()
}
