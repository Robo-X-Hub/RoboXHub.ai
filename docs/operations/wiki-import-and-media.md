# 飞书 Wiki 导入与媒体处理

## GitHub 文件大小

| 场景 | 单个文件限制或行为 |
| --- | --- |
| 浏览器直接上传到仓库 | 最大 25 MiB |
| 普通 Git push | 大于 50 MiB 会收到警告，大于 100 MiB 会被拒绝 |
| Git LFS | Free 与 Pro 每文件最大 2 GB，Team 4 GB，Enterprise Cloud 5 GB。存储和下载流量按账号额度与计费规则计算。 |

一张 12 MiB 图片或一段 18 MiB 视频通常能传，反复替换大文件会让 Git 历史增长。超过普通 Git 上限的文件如果已经出现在提交里，只从最新版本删除仍会保留旧提交中的大对象。处理前先判断相关提交是否已经共享。 [GitHub 大文件文档](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github) · [Git LFS 限额](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage) · [Git LFS 计费](https://docs.github.com/en/billing/concepts/product-billing/git-lfs)

## 视频交付

更新正文时可沿用已跟踪的素材。例如 [Gemini 2 的 InstantHMR 视频](../../content/wiki/orbbec-gemini-2/assets/instant-hmr-demo.mp4) 已在仓库里，编辑文章时可继续使用原有引用。新增或替换超过 **25 MiB** 的视频时，优先将发布用 MP4 放到对象存储，并在 PR 中提供可播放的 HTTPS 地址。确需在 Git 中保留视频时，用 Git 命令行提交到投稿分支，并遵守上表的大小限制。

## 图片与附件

| 文件 | 建议放置位置与方式 |
| --- | --- |
| 截图、接线图、产品小图 | 放文章的 `assets/`，用 `![描述](./assets/<文件名>.webp)` 引用。图片可先尝试压到每张 2 MiB 以内。接线标注、日志或小字号界面优先用无损 WebP 或 PNG，按原字样检查清晰度。 |
| 十几 MiB 的视频 | 发布用 MP4 放在对象存储，正文引用长期有效的 HTTPS 地址，封面图走文章的 `assets/`。有公网条件时可使用自定义媒体域名和 CDN。 |
| 只有团队需要保留版本的原片 | 用内部资料库或 Git LFS。采用 LFS 时，在加入文件前配置 `.gitattributes`，协作者与需要素材的构建环境安装 Git LFS。 |
| 随项目版本提供的下载包 | 可以作为 GitHub Release 附件，正文注明对应项目和版本。 |

网站视频可用 Cloudflare R2 自定义域名或已有的对象存储加 CDN。上传 MP4 时设置正确的 `Content-Type`，上线前测试匿名访问与拖动进度条。预览版没有对象存储时，少量短视频可以先用普通 Git 试跑，网站发布前再替换为媒体地址。GitHub Pages 不支持直接使用 Git LFS 文件，已发布的 Pages 站点大小上限为 1 GB。 [R2 公共桶与自定义域名](https://developers.cloudflare.com/r2/buckets/public-buckets/) · [GitHub Pages 限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [Git LFS 与 Pages](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage)

需要重编码视频时，可使用 FFmpeg 输出 H.264/AAC MP4。示例把 MP4 索引前置，便于边下边播。 [FFmpeg MP4 封装文档](https://ffmpeg.org/ffmpeg-formats.html#mov_002c-mp4_002c-ismv)

```powershell
ffmpeg -i original.mov -c:v libx264 -crf 23 -pix_fmt yuv420p -c:a aac -movflags +faststart demo-v1.mp4
```

## 从飞书整理正文

1. **取出正文和素材。** 在飞书选「下载为 → Markdown → 所有内容」。导出的 Markdown 中会有图片或附件链接。用有权限的账号取回素材，再把引用改成本地相对路径或已发布的媒体 URL。内嵌视频如果没有随导出取到，回飞书单独下载原文件。 [飞书 Markdown 导出说明](https://www.feishu.cn/content/article/7644456827538820052)
2. **按文章落盘。** 用主题确定 slug，例如 `content/wiki/lidar-quick-start/index.md`。同一篇的图片进 `assets/`。统一文件名大小写和连字符，避免只在 Windows 上能打开的路径。原始导出可先放在仓库已忽略的 `.import/`。
3. **整理成站点格式。** 用 [Wiki 模板](../../content/templates/wiki.md) 补齐标题、简介和语言。每篇使用一个 H1，章节从 H2 开始，命令与输出使用带语言标识的代码块。拆开含合并单元格的复杂表格，飞书卡片或内嵌文档改成普通链接。保留驱动版本、型号和步骤的原意，并与原文对照。
4. **预览并提交审核。** 在仓库根目录执行 `pnpm content:check` 和 `pnpm build`。用 `pnpm dev` 核对导航、代码高亮、图片和视频。公开链接可在无痕窗口确认附件能直接访问。 [Wiki 投稿与更新](../../content/templates/wiki-upload-example/README.md)

只有 Word 文件时，可在目标文章目录中用 Pandoc 降为 Markdown，并抽取容器内或可读取的素材。转换后仍需核对复杂表格、链接和视频。 [Pandoc 用户手册](https://pandoc.org/MANUAL.html#option--extract-media)

```powershell
pandoc "D:/exports/article.docx" --from=docx --to=gfm --extract-media=assets --output=index.md
```

## 视频在正文里的写法

普通 Markdown 可以放可点击的封面。下例中的域名和文件名需要替换成实际资源位置。

```markdown
[![室内建图演示封面](./assets/mapping-demo-poster.webp)](https://media.example.com/wiki/indoor-mapping/mapping-demo-v1.mp4)
```

在 Rspress 页面内播放时，可以使用 `index.mdx`。下例采用按需预加载，并提供直达视频的备选链接。 [Rspress 静态资源](https://rspress.rs/guide/basic/static-assets)

```mdx
import poster from './assets/mapping-demo-poster.webp';

<video controls preload="metadata" poster={poster} style={{ width: '100%' }}>
  <source src="https://media.example.com/wiki/indoor-mapping/mapping-demo-v1.mp4" type="video/mp4" />
  <a href="https://media.example.com/wiki/indoor-mapping/mapping-demo-v1.mp4">打开视频</a>
</video>
```
