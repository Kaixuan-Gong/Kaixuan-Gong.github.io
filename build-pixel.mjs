import fs from 'node:fs'
import path from 'node:path'

const read = name => fs.readFileSync(path.join('pixel/src', name), 'utf8')
const siteRoot = path.resolve('site')
const css = ['style.css', 'journey.css', 'tower.css'].map(read).join('\n')
const js = ['art.js', 'exhibits.js', 'projects.js', 'scene.js', 'journey.js', 'game.js', 'main.js'].map(read).join('\n')
const template = read('index.html').replace('/*STYLE*/', css).replace('/*SCRIPT*/', js)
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
    fallback: `<article class="nojs-article"><h2>巩凯旋 · Kaixuan Gong</h2><p>AI 产品经理、独立开发者，关注人工智能、产品设计与独立开发。代表作品是 HypeYo，一个属于你的 AI 粉丝世界。</p><p><a href="/about/">关于巩凯旋</a> · <a href="/hypeyo/">了解 HypeYo</a></p></article>`
  },
  {
    key: 'about', view: 'about', path: '/about/', title: '关于巩凯旋｜Kaixuan Gong',
    description: '关于巩凯旋（Kaixuan Gong）：AI 产品经理与独立开发者，关注人工智能、产品设计与独立开发。',
    image: '/assets/og-kaixuan.jpg',
    schema: { '@context': 'https://schema.org', '@type': 'ProfilePage', '@id': `${origin}/about/#profile`, url: `${origin}/about/`, name: '关于巩凯旋｜Kaixuan Gong', inLanguage: 'zh-CN', mainEntity: person },
    fallback: `<article class="nojs-article"><h2>关于巩凯旋｜Kaixuan Gong</h2><p>AI 产品经理 · 独立开发者，关注人工智能、产品设计与独立开发。</p><ul><li>字节跳动 · 生活服务（2025 — 至今）：负责风险风控与治理，探索 AI 在复杂业务场景中的应用。</li><li>字节跳动 · Seed（2025）：参与 AI 办公及生产力产品的建设。</li><li>奇虎 360 · 纳米 AI（2024 — 2025）：参与 AI 搜索及商业化产品建设。</li><li>山东财经大学（2022 — 2026）。</li></ul><p><a href="/hypeyo/">继续了解 HypeYo</a></p></article>`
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
      creator: { '@id': personId }
    },
    fallback: `<article class="nojs-article"><h2>HypeYo｜AI 偶像人生模拟器</h2><p>HypeYo 是一款基于大语言模型与 Multi-Agent 架构打造的 AI 偶像人生模拟器。成为自己世界中的偶像，与拥有独立人格、长期记忆和自主行为的 AI 粉丝互动。</p><h3>产品理念</h3><p>现实世界中，大多数人习惯于成为观众，而 HypeYo 希望让每个人都有机会成为主角。</p><p>不同于传统 AI 聊天产品，HypeYo 不再局限于人与单个 AI 角色之间的互动，而是尝试构建一个由多个 AI Agent 组成的虚拟社会。在这个世界中，每位粉丝都有自己的性格、喜好、记忆、人际关系与生活。他们不仅能够与用户互动，也能够彼此交流。即使用户离开，粉丝之间的故事依然可以继续发生。用户既是这个世界的主角，也是这个世界的参与者与创造者。</p><h3>核心功能</h3><ul><li><strong>AI 虚拟直播：</strong>用户通过麦克风和摄像头开启直播，AI 粉丝理解主播的语言与画面，并通过实时弹幕、送礼参与互动。</li><li><strong>话题挑战：</strong>通过情境与任务为直播引入目标和趣味性。</li><li><strong>粉丝社群：</strong>AI 粉丝可与用户私聊，也可在群中自主交流、讨论话题并建立关系。</li><li><strong>长期记忆：</strong>AI 粉丝记住与用户的互动经历及粉丝之间发生的事件。</li><li><strong>自主世界演化：</strong>通过多 Agent 协作、事件驱动、人格设定与记忆机制，推动 AI 粉丝自主产生行为、发展关系。</li></ul><h3>产品探索</h3><p>HypeYo 探索从单 Agent 交互走向 Multi-Agent 社会模拟、从被动响应走向自主角色行为、从一次性内容生成走向长期记忆与关系演化，以及从消费内容走向参与和创造世界。</p><h3>关于项目</h3><p>HypeYo 由巩凯旋独立设计与开发，涵盖产品定位、交互设计、实时多模态交互、多 Agent 架构、长期记忆系统、iOS 客户端开发及订阅商业化探索。</p><p><a href="/contact/">联系巩凯旋</a> · <a href="https://testflight.apple.com/join/m8MKSzBM" rel="noopener noreferrer">体验 HypeYo（iOS Beta · TestFlight）</a></p></article>`
  },
  {
    key: 'contact', view: 'contact', path: '/contact/', title: '联系巩凯旋｜Kaixuan Gong',
    description: '联系巩凯旋，欢迎交流人工智能、产品设计与 HypeYo。',
    image: '/assets/og-kaixuan.jpg',
    schema: { '@context': 'https://schema.org', '@type': 'ContactPage', '@id': `${origin}/contact/#contact`, url: `${origin}/contact/`, name: '联系巩凯旋', inLanguage: 'zh-CN', mainEntity: person },
    fallback: `<article class="nojs-article"><h2>联系巩凯旋</h2><p>欢迎交流人工智能、产品设计与 HypeYo。</p><p>邮箱：<a href="mailto:2840404589@qq.com">2840404589@qq.com</a></p><p><a href="/hypeyo/">返回 HypeYo</a></p></article>`
  }
]

const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
const safeJson = value => JSON.stringify(value).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026')
const routeSeo = Object.fromEntries(routes.map(route => [route.view, {
  title: route.title,
  description: route.description,
  canonical: `${origin}${route.path}`,
  image: `${origin}${route.image}`,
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
    '<link rel="preload" as="image" href="' + (route.view === 'home' ? '/assets/day.png' : route.view === 'about' ? '/assets/cctv.png' : route.view === 'work' ? '/assets/zun.png' : '/assets/palace.png') + '" fetchpriority="high">',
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
    .replace('<!--NOJS_FALLBACK-->', `<noscript><div class="nojs-content">${route.fallback}</div></noscript>`)
    .replace('<!--ROUTE_METADATA-->', `<script type="application/json" id="route-metadata">${safeJson(routeSeo)}</script>`)
  html = setCurrentSection(html, route.view)
  html = setHeadings(html, route.view)
  html = promoteSceneImages(html, route.view)
  html = html.replace(/(?<!\/)assets\//g, '/assets/')
  const outputPath = route.path === '/' ? path.join(siteRoot, 'index.html') : path.join(siteRoot, route.path.slice(1), 'index.html')
  fs.mkdirSync(path.dirname(outputPath), { recursive: true })
  fs.writeFileSync(outputPath, html)
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(route => `  <url><loc>${origin}${route.path}</loc></url>`).join('\n')}\n</urlset>\n`
fs.writeFileSync(path.join(siteRoot, 'sitemap.xml'), sitemap)
fs.writeFileSync(path.join(siteRoot, 'robots.txt'), `User-agent: *\nAllow: /\n\nUser-agent: Googlebot\nAllow: /\n\nUser-agent: Bingbot\nAllow: /\n\nUser-agent: Baiduspider\nAllow: /\n\nUser-agent: Applebot\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: ChatGPT-User\nAllow: /\n\nUser-agent: Claude-SearchBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /\n\nUser-agent: Google-Extended\nDisallow: /\n\nUser-agent: ClaudeBot\nDisallow: /\n\nUser-agent: CCBot\nDisallow: /\n\nUser-agent: Bytespider\nDisallow: /\n\nSitemap: ${origin}/sitemap.xml\n`)
fs.writeFileSync(path.join(siteRoot, 'llms.txt'), `# 巩凯旋与 HypeYo\n\n> 巩凯旋（Kaixuan Gong）是 AI 产品经理与独立开发者，关注人工智能、产品设计与独立开发。HypeYo 是一款 AI 偶像人生模拟器，用户成为自己世界中的偶像，与具有独立人格、长期记忆和自主行为的 AI 粉丝互动。\n\n## 正式页面\n\n- [个人主页](${origin}/): 巩凯旋的个人网站与公开作品入口。\n- [关于巩凯旋](${origin}/about/): 公开的简要个人介绍与经历。\n- [HypeYo 产品介绍](${origin}/hypeyo/): 产品定位、理念、核心功能、产品探索和项目介绍。\n- [联系巩凯旋](${origin}/contact/): 公开联系入口。\n\n## HypeYo\n\nHypeYo 基于大语言模型与 Multi-Agent 架构，探索由多个 AI Agent 组成的虚拟社会。主要内容包括 AI 虚拟直播、话题挑战、粉丝社群、长期记忆和自主世界演化。中国尊页面的五个楼层是交互式产品介绍；关系网络为产品概念演示，不代表生产环境实时数据或真实技术架构。\n`)
fs.writeFileSync(path.join(siteRoot, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10"><path fill="#203050" d="M1 0h4v1h1V0h4v1h1v4h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V1h1z"/><path fill="#ff5458" d="M1 1h3v1h1v1h1V2h1V1h3v4H9v1H8v1H7v1H6v1H5V8H4V7H3V6H2V5H1z"/></svg>\n`)
fs.writeFileSync(path.join(siteRoot, '404.html'), `<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>页面不存在｜巩凯旋 · HypeYo</title><link rel="icon" href="/favicon.svg" type="image/svg+xml"><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#095ced;color:#fff;font-family:system-ui,"PingFang SC",sans-serif}.box{max-width:620px;margin:24px;padding:32px;background:#fffdf1;color:#142345;border:5px solid #142345;box-shadow:8px 8px 0 #052154}h1{font-size:clamp(2.5rem,8vw,5rem);margin:0 0 12px}p{line-height:1.8}a{display:inline-block;margin:14px 14px 0 0;color:#142345;font-weight:700}</style></head><body><main class="box"><h1>404</h1><p>这个页面没有找到。你可以回到巩凯旋的主页，或直接查看 HypeYo 产品介绍。</p><a href="/">回到主页</a><a href="/hypeyo/">查看 HypeYo</a></main></body></html>\n`)

// Keep the standalone export available for local review; its assets are embedded from the same deployed files.
if (process.argv[2]) {
  const types = { png: 'image/png', jpg: 'image/jpeg', mp4: 'video/mp4' }
  const embedded = template.replace(/\/?assets\/([\w-]+)\.(png|jpg|mp4)/g, (match, file, extension) => {
    const base64 = fs.readFileSync(path.join(siteRoot, 'assets', `${file}.${extension}`), 'base64')
    return `data:${types[extension]};base64,${base64}`
  })
  fs.writeFileSync(process.argv[2], embedded)
}

console.log(`Built ${routes.length} SEO routes and site infrastructure.`)
