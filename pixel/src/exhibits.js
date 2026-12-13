// Reuse the site's pixel sprites. The portraits describe fictional fans in the concept demo.
const fanCast = [
  {name:'小满', hair:'#ae5366', shade:'#f4929c', vibe:'热情的组织者', memory:'记得你第一次直播唱的歌', tie:'和阿屿一起准备下次合唱', x:50,y:16},
  {name:'阿屿', hair:'#345499', shade:'#68abeb', vibe:'安静的乐迷', memory:'记得你说过喜欢木吉他', tie:'给小满发了一段伴奏', x:83,y:39},
  {name:'可可', hair:'#8e4d9a', shade:'#d087de', vibe:'好奇的提问者', memory:'记得你上次没答完的问题', tie:'和米粒聊起下次挑战', x:72,y:80},
  {name:'米粒', hair:'#995b29', shade:'#ffb84e', vibe:'爱出点子的乐天派', memory:'记得你挑战时的一个笑场', tie:'邀请可可一起出题', x:28,y:80},
  {name:'青禾', hair:'#287774', shade:'#55cec1', vibe:'细心的记录者', memory:'记得你说过想办一场小型演出', tie:'把大家的点歌单发给小满', x:17,y:39}
]

function fanFace(index) {
  const {hair,shade} = fanCast[index]
  const extras = [
    '<path fill="#ffccd7" d="M2 3h3v1h2V3h2v4H7V6H5v1H2z"/>',
    '<path fill="#172750" d="M3 10h6v1h1v-1h6v4h-6v-2H9v2H3z"/><path fill="#9de9ff" d="M4 11h2v1H4zM11 11h2v1h-2z"/>',
    '<path fill="'+hair+'" d="M2 2h3v4H2zM14 2h3v4h-3zM0 12h3v5H0zM16 12h3v5h-3z"/>',
    '<path fill="#e66d43" d="M4 3h11v3h3v2H1V6h3z"/><path fill="#ffe67f" d="M8 4h3v2H8z"/>',
    '<path fill="#ecfff5" d="M1 7h2v2h2v2H3v2H1zM15 6h2v2h-2z"/>'
  ]
  return icon('kai').replaceAll(palette.i,hair).replaceAll(palette.n,shade)
    .replaceAll(palette.b,shade).replace('</svg>',extras[index]+'</svg>')
}

function buildConstellation() {
  const map = $('#fanMap'), lines = $('svg',map)
  const idol = {x:50,y:50}
  let paths = ''
  function link(a, b, i, j, delay) {
    const path = 'M'+a.x+' '+a.y+' L'+b.x+' '+b.y
    paths += '<g data-ends="'+i+' '+j+'"><path d="'+path+'"/><path class="message" style="animation-delay:-'+delay+'s" pathLength="100" d="'+path+'"/></g>'
  }
  fanCast.forEach((fan,i) => {
    const next = (i + 1) % fanCast.length
    link(idol,fan,-1,i,i*.63)
    link(fan,fanCast[next],i,next,1+i*.74)
    const button = document.createElement('button')
    button.className = 'person fan'
    button.style.left = fan.x+'%'
    button.style.top = fan.y+'%'
    button.innerHTML = '<i>'+fanFace(i)+'</i>'+fan.name
    button.setAttribute('aria-label','查看 AI 粉丝'+fan.name+'的记忆和关系')
    button.setAttribute('aria-controls','fanStory')
    button.onclick = () => { selectFan(i); sfx('tap') }
    map.append(button)
  })
  lines.innerHTML = paths
  $('#presenceToggle').onclick = $('.idol',map).onclick = () => {
    showPresence(!map.classList.contains('away'))
    sfx('tap')
  }
  selectFan(0)
}

function showPresence(away) {
  const map = $('#fanMap')
  map.classList.toggle('away',away)
  $('.idol',map).setAttribute('aria-pressed',String(away))
  $('.idol',map).setAttribute('aria-label',away ? '回到现场' : '让偶像暂时离场')
  $('.idol span',map).textContent = away ? '已离场' : '你 · 偶像'
  $('#presenceText').textContent = away ? '你离场了，粉丝仍在交流。' : '你在场'
  $('#presenceToggle').textContent = away ? '回到现场' : '暂时离场'
}

function selectFan(index) {
  const fan = fanCast[index]
  $$('#fanMap .fan').forEach((button,i) => button.setAttribute('aria-pressed',String(i === index)))
  $$('#fanMap g').forEach(group => group.classList.toggle('connected', group.dataset.ends.split(' ').includes(String(index))))
  $('#fanStory').innerHTML = '<div><strong>'+fan.name+' · '+fan.vibe+'</strong><small>点头像切换</small></div>'+
    '<p>'+fan.memory+'，'+fan.tie+'。</p>'
}

// Enhance the five readable HTML descriptions in place. Keep a single
// active demo so its screen can share the left column on wider displays.
function selectFeature(index) {
  $$('#featureShow .feature').forEach((feature,i) => {
    const active = i === index
    $('h3 button',feature).setAttribute('aria-expanded', String(active))
    $('.feature-copy',feature).hidden = !active
  })
}

function buildExhibits() {
  buildConstellation()
  $$('#featureShow .feature').forEach((feature,i) => {
    const copy = $('.feature-copy',feature)
    const title = $('h3',copy)
    const trigger = document.createElement('button')
    const label = document.createElement('span')
    label.dataset.editId = title.dataset.editId
    delete title.dataset.editId
    label.textContent = title.textContent
    trigger.append(label)
    title.replaceChildren(trigger)
    feature.prepend(title)
    copy.id = 'feature-detail-' + i
    copy.append($('.shots',feature))
    trigger.setAttribute('aria-controls',copy.id)
    trigger.onclick = () => {
      if (trigger.getAttribute('aria-expanded') === 'true') return
      sfx('tap')
      selectFeature(i)
      const panel = projectTrack.getBoundingClientRect()
      const behavior = reduce.matches ? 'instant' : 'smooth'
      const demo = $('#featureShow')
      const bounds = demo.getBoundingClientRect()
      if (getComputedStyle($('.shots',copy)).position === 'absolute' && bounds.height <= panel.height) {
        if (bounds.top < panel.top || bounds.bottom > panel.bottom) demo.scrollIntoView({block:'center',behavior})
      } else {
        const top = trigger.getBoundingClientRect().top - panel.top
        if (top < 0 || top > panel.height * .3) trigger.scrollIntoView({block:'start',behavior})
      }
    }
    const shots = $$('.handset',feature)
    if (shots.length < 2) return
    const controls = $('.photo-switch',feature)
    function choose(n) {
      shots.forEach((shot, k) => {
        shot.hidden = n !== k
        controls.children[k].setAttribute('aria-pressed',String(n === k))
      })
    }
    shots.forEach((shot,k) => {
      const button = document.createElement('button')
      button.textContent = shot.dataset.shot
      button.onclick = () => { choose(k); sfx('tap') }
      controls.appendChild(button)
    })
    choose(0)
  })
  selectFeature(0)
}
