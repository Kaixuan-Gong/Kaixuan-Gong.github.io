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

// Small stage and desk vignettes are drawn in the same coordinate system as the pixel sprites.
function towerArt(scene) {
  const wide = scene === 'stage' || scene === 'studio'
  const width = wide ? 200 : 84
  const height = wide ? 56 : 94
  let art = ''
  function rect(x,y,w,h,fill) {
    art += '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>'
  }
  function stamp(name,x,y,size) {
    let source = typeof name === 'number' ? fanFace(name) : icon(name)
    if (name === 'moon') source = source.replaceAll(palette.k, '#ffe6a4')
    art += source.replace('<svg ','<svg style="--size:'+size+'px" x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'" ')
  }
  function layer(cls,draw) {
    art+='<g class="'+cls+'">';draw();art+='</g>'
  }
  rect(0,0,width,height,'#18264f')
  for(let i=0;i<52;i++) rect((i*43)%width,(i*i*19+4*i)%height,1,1,i%4?'#6883b9':'#ffe6ad')
  if (scene === 'stage') {
    rect(0,36,200,20,'#352858')
    for(let x=4;x<200;x+=8) rect(x,34,3,2,'#ec94ae')
    for(let i=0;i<3;i++) {
      const x=[38,100,162][i]
      rect(x-5,0,10,4,'#0e1736')
      rect(x-3,4,6,2,i===1?'#fff8a9':'#c0caef')
    }
    layer('beam',()=>{
      art+='<path fill="#9ba9ff" opacity=".22" d="M35 6H41L100 40H55ZM159 6H165L145 40H100Z"/>'+
        '<path fill="#ffdc92" opacity=".43" d="M97 6H103L125 41H75Z"/>'
    })
    rect(64,39,72,4,'#f4a4a9');rect(80,39,40,2,'#fff3bb')
    rect(69,43,62,4,'#aa597b')
    layer('performer',()=>{
      rect(94,31,12,8,'#101b3e');rect(99,35,2,4,'#fff1b8')
      stamp('kai',89,12,22);stamp('star',112,12,7);stamp('star',82,22,5)
      rect(108,30,1,9,'#101b3e');rect(106,29,4,2,'#101b3e')
    })
    for(let i=0;i<24;i++) {
      const x=i*9-4, y=43+(i*7)%5
      rect(x,y+2,8,11,'#0e1938');rect(x+1,y,6,6,'#0e1938')
      rect(x+2,y,4,1,'#576291')
      layer(i%2?'stick':'stick alt',()=>rect(x-1,y-3,2,6,['#fe89b5','#fff68b','#77eff4'][i%3]))
    }
    for(const [x,y] of [[18,16],[54,24],[140,22],[178,13]]) stamp('heart',x,y,6)
  } else if (scene === 'studio') {
    for (let k=0;k<3;k++) rect(0,17+k*6,200,7,['#314980','#515997','#986898'][k])
    stamp('moon',158,5,11)
    for(let x=1;x<200;x+=8) {
      const start=20+(x*13)%15
      rect(x,start,7,44-start,'#19284f')
      for(let y=start+2;y<40;y+=4) rect(x+1+(y%3),y,2,1,y%3?'#798cc9':'#ffd373')
    }
    for(const x of [44,146]) rect(x,0,3,44,'#0d1a38')
    rect(0,39,200,17,'#111932');rect(0,43,200,10,'#945764');rect(0,43,200,2,'#ffc184')
    rect(89,34,10,10,'#0b1833');rect(80,42,28,3,'#0b1833')
    rect(63,7,63,31,'#10162e');rect(65,9,59,26,'#283355')
    for(let i=0;i<5;i++) rect(69+(i%3)*3,14+4*i,12+(i*4)%11,2,['#8edbe2','#fe9cbd','#ffdf99'][i%3])
    stamp('heart',101,14,16)
    rect(78,47,36,3,'#162241');rect(79,47,34,1,'#c8cce3')
    rect(131,24,10,21,'#0f132f');rect(132,26,8,16,'#525783');stamp('heart',133,31,6)
    rect(47,36,8,10,'#ffdca7');rect(55,38,3,5,'#ffdca7');rect(55,39,2,3,'#6e4b65')
    rect(28,28,2,15,'#0b152d');rect(24,42,10,2,'#101735')
    rect(21,20,16,9,'#db605e');rect(24,16,10,6,'#fb9266');rect(22,28,14,2,'#fff4b4')
    stamp('shiba',153,28,20)
  } else {
    stamp('sun',9,10,22);stamp('moon',53,9,23)
    art += '<path d="M20 70L42 42L64 70ZM20 70L42 70" stroke="#ffa7bb" stroke-dasharray="3 2" fill="none"/>'
    stamp('heart',32,34,20)
    for(let i=0;i<3;i++) stamp(i+2,8+i*23,61,21)
  }
  return '<svg viewBox="0 0 '+width+' '+height+'" aria-hidden="true" shape-rendering="crispEdges">'+art+'</svg>'
}

function selectFeature(index) {
  $$('.feature').forEach((feature,i) => {
    feature.hidden = i !== index
    $('#featureKeys').children[i].setAttribute('aria-pressed',String(i === index))
  })
}

function buildExhibits() {
  for (const host of $$('[data-art]')) host.innerHTML = towerArt(host.dataset.art)
  buildConstellation()
  $('#exploreWorld').onclick = () => goToFloor(3,true)
  $$('.feature').forEach((feature,i) => {
    const item = document.createElement('button')
    item.textContent = $('h3',feature).textContent
    item.onclick = () => {
      sfx('tap')
      selectFeature(i)
      projectTrack.scrollTop = 0
    }
    $('#featureKeys').append(item)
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
