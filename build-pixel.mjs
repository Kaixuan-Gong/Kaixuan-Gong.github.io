import fs from 'node:fs'
import path from 'node:path'
import {Script} from 'node:vm'

const read = name => fs.readFileSync(path.join('pixel/src', name), 'utf8')
const siteRoot = path.resolve('site')
const css = ['style.css', 'journey.css', 'tower.css'].map(read).join('\n')
const js = ['art.js', 'exhibits.js', 'projects.js', 'scene.js', 'journey.js', 'game.js', 'main.js'].map(read).join('\n')
// Use callback replacements: a replacement string interprets `$$` specially and
// would corrupt the query helper used throughout the classic script bundle.
const template = read('index.html').replace('/*STYLE*/', () => css).replace('/*SCRIPT*/', () => js)
const origin = 'https://kaixuan-gong.github.io'
const personId = `${origin}/about/#person`
const person = {
  '@type': 'Person',
  '@id': personId,
  name: '巩凯旋',
  alternateName: 'Kaixuan Gong',
  jobTitle: 'AI 产品经理 · 独立开发者',
  url: `${origin}/about/`,
  description: '关注人工智能、产品设计与独立开发。'
}

const routes = [
  {
    key: 'home', view: 'home', path: '/', title: '巩凯旋｜AI 产品经理 · 独立开发者',
    description: '巩凯旋的个人网站，关注人工智能、产品设计与独立开发。探索个人作品 HypeYo，一个属于你的 AI 粉丝世界。',
    image: '/assets/og-kaixuan.jpg',
    schema: {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebSite', '@id': `${origin}/#website`, url: `${origin}/`, name: '巩凯旋 · HypeYo', inLanguage: 'zh-CN', description: '巩凯旋的个人网站，关注人工智能、产品设计与独立开发。', publisher: { '@id': personId } },
        person
      ]
    },
  },
  {
    key: 'about', view: 'about', path: '/about/', title: '关于巩凯旋｜Kaixuan Gong',
    description: '关于巩凯旋（Kaixuan Gong）：AI 产品经理与独立开发者，关注人工智能、产品设计与独立开发。',
    image: '/assets/og-kaixuan.jpg',
    schema: { '@context': 'https://schema.org', '@type': 'ProfilePage', '@id': `${origin}/about/#profile`, url: `${origin}/about/`, name: '关于巩凯旋｜Kaixuan Gong', inLanguage: 'zh-CN', mainEntity: person },
  },
  {
    key: 'work', view: 'work', path: '/hypeyo/', title: 'HypeYo｜AI 偶像人生模拟器',
    description: 'HypeYo 是一款基于大语言模型与 Multi-Agent 架构打造的 AI 偶像人生模拟器。成为自己世界中的偶像，与拥有独立人格、长期记忆和自主行为的 AI 粉丝互动。',
    image: '/assets/og-hypeyo.jpg',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      '@id': `${origin}/hypeyo/#software`,
      name: 'HypeYo',
      applicationCategory: 'EntertainmentApplication',
      operatingSystem: 'iOS',
      inLanguage: 'zh-CN',
      url: `${origin}/hypeyo/`,
      image: `${origin}/assets/og-hypeyo.jpg`,
      description: 'HypeYo 是一款基于大语言模型与 Multi-Agent 架构打造的 AI 偶像人生模拟器。用户成为自己世界中的偶像，与拥有独立人格、长期记忆和自主行为的 AI 粉丝互动。',
      creator: person
    },
  },
  {
    key: 'contact', view: 'contact', path: '/contact/', title: '联系巩凯旋｜Kaixuan Gong',
    description: '联系巩凯旋，欢迎交流人工智能、产品设计与 HypeYo。',
    image: '/assets/og-kaixuan.jpg',
    schema: { '@context': 'https://schema.org', '@type': 'ContactPage', '@id': `${origin}/contact/#contact`, url: `${origin}/contact/`, name: '联系巩凯旋', inLanguage: 'zh-CN', mainEntity: person },
  }
]

const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
const safeJson = value => JSON.stringify(value).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026')
const routeSeo = Object.fromEntries(routes.map(route => [route.view, {
  title: route.title,
  description: route.description,
  canonical: `${origin}${route.path}`,
  image: `${origin}${route.image}`,
  alt: route.view === "work" ? "HypeYo AI 偶像人生模拟器宣传画面" : "巩凯旋个人网站的像素风城市场景",
  schema: route.schema
}]))

function setAttr(tag, name, value) {
  const attr = new RegExp(`\\s${name}=(?:"[^"]*"|'[^']*'|[^\\s>]+)`, 'i')
  const clean = tag.replace(attr, '')
  return clean.replace(/\s*\/?\s*>$/, ` ${name}="${esc(value)}">`)
}
function setImageLoad(tag, { eager = false, priority = false } = {}) {
  tag = setAttr(tag, 'loading', eager ? 'eager' : 'lazy')
  tag = setAttr(tag, 'decoding', 'async')
  tag = setAttr(tag, 'fetchpriority', priority ? 'high' : 'low')
  return tag
}
function setCurrentSection(html, view) {
  html = html.replace(/<section id="(home|about|work|contact)"([^>]*)>/g, (whole, id, attrs) => {
    attrs = attrs.replace(/\s+hidden(?=\s|$)/g, '')
    if (id !== view) attrs += ' hidden'
    return `<section id="${id}"${attrs}>`
  })
  html = html.replace('<div id="world" data-view="__VIEW__">', `<div id="world" data-view="${view}"${view === 'home' ? '' : ' data-interior'}>`)
  html = html.replaceAll('data-start-view="__VIEW__"', `data-start-view="${view}"`)
  return html
}
function setHeadings(html, view) {
  const headings = [
    { view: 'home', re: /<h1 aria-label="巩凯旋 Kaixuan Gong">[\s\S]*?<\/h1>/ },
    { view: 'about', re: /<h2>关于我<\/h2>/ },
    { view: 'work', re: /<h2 id="roomTitle" aria-live="polite" aria-atomic="true">[\s\S]*?<\/h2>/ },
    { view: 'contact', re: /<h2>联系我<\/h2>/ }
  ]
  for (const item of headings) {
    const level = item.view === view ? 'h1' : 'h2'
    html = html.replace(item.re, match => match.replace(/^<h[12]/, `<${level}`).replace(/<\/h[12]>$/, `</${level}>`))
  }
  return html
}
function pageHead(route) {
  const canonical = `${origin}${route.path}`
  const image = `${origin}${route.image}`
  const bing = process.env.BING_SITE_VERIFICATION?.trim()
  const baidu = process.env.BAIDU_SITE_VERIFICATION?.trim()
  return [
    `<title>${esc(route.title)}</title>`,
    `<meta name="description" content="${esc(route.description)}">`,
    '<meta name="author" content="巩凯旋">',
    '<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">',
    `<link rel="canonical" href="${canonical}">`,
    '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
    '<meta name="google-site-verification" content="pxf9gaeoKP55I2fA1BrcVJKVD6cvzd1iY-rDyiOzz8U">',
    bing ? `<meta name="msvalidate.01" content="${esc(bing)}">` : '',
    baidu ? `<meta name="baidu-site-verification" content="${esc(baidu)}">` : '',
    '<meta property="og:type" content="website">',
    '<meta property="og:locale" content="zh_CN">',
    '<meta property="og:site_name" content="巩凯旋 · HypeYo">',
    `<meta property="og:title" content="${esc(route.title)}">`,
    `<meta property="og:description" content="${esc(route.description)}">`,
    `<meta property="og:url" content="${canonical}">`,
    `<meta property="og:image" content="${image}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(route.key === 'work' ? 'HypeYo AI 偶像人生模拟器宣传画面' : '巩凯旋个人网站的像素风城市场景')}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${esc(route.title)}">`,
    `<meta name="twitter:description" content="${esc(route.description)}">`,
    `<meta name="twitter:image" content="${image}">`,
    '<meta name="twitter:image:alt" content="' + routeSeo[route.view].alt + '">',
    route.view==='home' ? '' : '<link rel="preload" as="image" href="' + (route.view === 'home' ? '/assets/day.png' : route.view === 'about' ? '/assets/cctv.png' : route.view === 'work' ? '/assets/zun.png' : '/assets/palace.png') + '" fetchpriority="high">',
    `<script type="application/ld+json" id="structured-data">${safeJson(route.schema)}</script>`
  ].filter(Boolean).join('\n')
}
function promoteSceneImages(html, view) {
  const ids = ['cctv', 'zun', 'palace']
  const active = { home: 'day', about: 'cctv', work: 'zun', contact: 'palace' }[view]
  for (const id of ids) {
    html = html.replace(new RegExp(`<img\\b[^>]*\\bid="${id}"[^>]*>`), tag => setImageLoad(tag, { eager: id === active, priority: id === active }))
  }
  for (const id of ['day', 'night']) {
    const image = id === 'day' ? 'day.png' : 'night.png'
    html = html.replace(new RegExp(`<img src="assets\\/${image}"[^>]*>`), tag => setImageLoad(tag, { eager: id === active, priority: id === active }))
  }
  const productFirstView = view === 'work'
  html = html.replace(/<img src="assets\/hypeyo-logo\.png"[^>]*>/, tag => setImageLoad(tag, { eager: productFirstView, priority: productFirstView }))
  html = html.replace(/<img src="assets\/hypeyo-poster\.jpg"[^>]*>/, tag => setImageLoad(tag, { eager: productFirstView, priority: productFirstView }))
  html = html.replace(/<img src="assets\/hypeyo-live\.jpg"[^>]*>/, tag => setImageLoad(tag, { eager: productFirstView, priority: productFirstView }))
  return html
}

fs.mkdirSync(siteRoot, { recursive: true })
for (const route of routes) {
  let html = template
    .replace('<!--PAGE_HEAD-->', pageHead(route))
    .replace('<!--ROUTE_METADATA-->', `<script type="application/json" id="route-metadata">${safeJson(routeSeo)}</script>`)
  html = setCurrentSection(html, route.view)
  html = setHeadings(html, route.view)
  html = promoteSceneImages(html, route.view)
  html = html.replaceAll('="assets/', '="/assets/')
  const outputPath = route.path === '/' ? path.join(siteRoot, 'index.html') : path.join(siteRoot, route.path.slice(1), 'index.html')
  fs.mkdirSync(path.dirname(outputPath), { recursive: true })
  const code = html.split('<script>')[1].split('</script>')[0]
  new Script(code)
  if(code !== js) throw Error('Embedded script differs from source')
  fs.writeFileSync(outputPath, html)
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(route => `  <url><loc>${origin}${route.path}</loc></url>`).join('\n')}\n</urlset>\n`
fs.writeFileSync(path.join(siteRoot, 'sitemap.xml'), sitemap)
fs.writeFileSync(path.join(siteRoot, 'robots.txt'), `User-agent: *\nAllow: /\n\nUser-agent: Googlebot\nAllow: /\n\nUser-agent: Bingbot\nAllow: /\n\nUser-agent: Baiduspider\nAllow: /\n\nUser-agent: Applebot\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: ChatGPT-User\nAllow: /\n\nUser-agent: Claude-SearchBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: Applebot-Extended\nDisallow: /\n\nUser-agent: GPTBot\nDisallow: /\n\nUser-agent: Google-Extended\nDisallow: /\n\nUser-agent: ClaudeBot\nDisallow: /\n\nUser-agent: CCBot\nDisallow: /\n\nUser-agent: Bytespider\nDisallow: /\n\nSitemap: ${origin}/sitemap.xml\n`)
fs.writeFileSync(path.join(siteRoot, 'llms.txt'), `# 巩凯旋与 HypeYo\n\n> 巩凯旋（Kaixuan Gong）是 AI 产品经理与独立开发者，关注人工智能、产品设计与独立开发。HypeYo 是一款 AI 偶像人生模拟器，用户成为自己世界中的偶像，与具有独立人格、长期记忆和自主行为的 AI 粉丝互动。\n\n## 正式页面\n\n- [个人主页](${origin}/): 巩凯旋的个人网站与公开作品入口。\n- [关于巩凯旋](${origin}/about/): 公开的简要个人介绍与经历。\n- [HypeYo 产品介绍](${origin}/hypeyo/): 产品定位、理念、核心功能、产品探索和项目介绍。\n- [联系巩凯旋](${origin}/contact/): 公开联系入口。\n\n## HypeYo\n\n作为一款 AI 粉丝模拟器，HypeYo 基于大语言模型与 Multi-Agent 架构，探索由多个 AI Agent 组成的虚拟社会。主要内容包括 AI 虚拟直播、话题挑战、粉丝社群、长期记忆和自主世界演化。中国尊页面的五个楼层是交互式产品介绍；关系网络为产品概念演示，不代表生产环境实时数据或真实技术架构。\n`)
fs.writeFileSync(path.join(siteRoot, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10"><path fill="#203050" d="M1 0h4v1h1V0h4v1h1v4h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V1h1z"/><path fill="#ff5458" d="M1 1h3v1h1v1h1V2h1V1h3v4H9v1H8v1H7v1H6v1H5V8H4V7H3V6H2V5H1z"/></svg>\n`)
fs.writeFileSync(path.join(siteRoot, '404.html'), `<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>页面不存在｜巩凯旋 · HypeYo</title><link rel="icon" href="/favicon.svg" type="image/svg+xml"><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#095ced;color:#fff;font-family:system-ui,"PingFang SC",sans-serif}.box{max-width:620px;margin:24px;padding:32px;background:#fffdf1;color:#142345;border:5px solid #142345;box-shadow:8px 8px 0 #052154}h1{font-size:clamp(2.5rem,8vw,5rem);margin:0 0 12px}p{line-height:1.8}a{display:inline-block;margin:14px 14px 0 0;color:#142345;font-weight:700}</style></head><body><main class="box"><h1>404</h1><p>这个页面没有找到。你可以回到巩凯旋的主页，或直接查看 HypeYo 产品介绍。</p><a href="/">回到主页</a><a href="/hypeyo/">查看 HypeYo</a></main></body></html>\n`)

console.log('Built static pages')
