# 巩凯旋 · HypeYo

巩凯旋（Kaixuan Gong）的个人网站与 HypeYo 产品介绍。页面保留像素风场景与中国尊楼层交互，并提供可直接访问的静态路由：

- `/`：个人主页
- `/about/`：关于巩凯旋
- `/hypeyo/`：HypeYo 产品介绍
- `/contact/`：联系入口

## 构建和发布

运行 `node build-pixel.mjs` 会生成四个静态页面、独立的页面标题与摘要、JSON-LD、`robots.txt`、`sitemap.xml`、`llms.txt`、favicon 和 404 页面。GitHub Actions 将 `site/` 发布到 GitHub Pages。

源文件位于 `pixel/src/`，媒体素材位于 `site/assets/`。构建不依赖第三方 npm 包。

## 网站验证

Google Search Console 的现有验证标记由构建器保留。Bing Webmaster Tools 和百度搜索资源平台的站点验证值可分别保存为 GitHub Actions 仓库 Secrets `BING_SITE_VERIFICATION` 与 `BAIDU_SITE_VERIFICATION`；设置后，构建器会在各页面输出对应的验证 meta 标签。请勿提交验证令牌到源码。

## 内容范围

网站只发布经确认的简要经历、HypeYo 产品介绍、公开联系邮箱及中国·北京。HypeYo 的 AI 粉丝关系网明确标注为概念演示。
