# Wiki 上传样板

这份样板包含一篇可构建的 Markdown 和一张配图。先打开[示例正文](orbbec-gemini-2-example/index.md)，再对照[现有 Gemini 2 完整稿](../../wiki/orbbec-gemini-2/index.mdx)里的多张图片和内嵌视频。

## 一篇文章一个文件夹

新文章先在本机建好下列目录。目录名用小写英文和连字符，通常就是文章的网址。

```text
content/wiki/
└── orbbec-gemini-2-example/
    ├── index.md
    └── assets/
        └── connection-check.png
```

- `index.md` 放正文。普通文字、图片、表格和代码块都可以用 Markdown。需要页内视频播放器时用 `index.mdx`，每个文件夹只保留一个首页。
- 正文开头填 `title`（标题）、`description`（一句简介）、`lang`（英文稿用 `en`，中文稿用 `zh-CN`）。按需另填 `tags` 和 `sources`。[字段模板](../wiki.md) · [字段说明](../../schemas/wiki-frontmatter.schema.json)
- 正文顺序用「适用设备和版本 → 操作步骤 → 如何确认成功 → 常见问题 → 参考资料」。命令放带语言标识的代码块。提交前补上实际验证的操作系统、软件和固件版本。
- 配图放同级 `assets/`。写 `![图的说明](./assets/connection-check.png)`，路径和文件名的大小写要一致。浏览器上传单文件上限为 25 MiB。大视频按[媒体处理说明](../../../docs/operations/wiki-import-and-media.md)交付。

## 在 GitHub 提交

公司仓库目前公开。提交前确认正文、配图和附件都可以公开分享。

1. 新文章在本机复制示例文件夹，改成实际主题的目录名，替换正文和配图。更新旧文章时沿用原目录名，打开该目录再上传修改过的文件。
2. 在公司仓库打开 `content/wiki/`，点 **Add file → Upload files**，将已整理的文章文件夹拖进去。提交前确认列表里出现 `<slug>/index.md`（或 `index.mdx`）和 `<slug>/assets/...`。
3. 在 **Commit changes** 中选择新建分支，创建 Pull Request。说明文章适用的设备和版本、怎么验证，以及素材来源。

## 预览和上架

项目的 Rspress 配置以 `content/` 为根目录。`content/wiki/<slug>/index.md` 或 `index.mdx` 会生成 `/wiki/<slug>/`。开发合并前核对图文和附件，需要从 Wiki 首页发现这篇文章时，在 [Wiki 首页清单](../../wiki/index.md)加一条链接。现有 CI 检查媒体体积，页面预览需另跑构建。

```powershell
pnpm install --frozen-lockfile
pnpm content:check
pnpm build
```

本样板在 `content/templates/`，其正文和图片用于示范。需要预览这份正文时，在本机将 `orbbec-gemini-2-example/` 复制到 `content/wiki/`，再打开构建产物 `doc_build/wiki/orbbec-gemini-2-example/index.html`。
