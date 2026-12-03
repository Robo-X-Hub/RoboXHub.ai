# 用现有 Gemini 2 作为 Wiki 上传样板

[Gemini 2 文章目录](../../wiki/orbbec-gemini-2/)已经符合 Rspress 构建要求。在 GitHub 文件页点面包屑里的 `orbbec-gemini-2`，就能看到正文和配图所在的同一个目录。

```text
content/wiki/orbbec-gemini-2/
├── index.mdx
└── assets/
    ├── 01-gemini-2-product.png
    ├── 15-viewer-depth-stream.jpeg
    ├── instant-hmr-demo.mp4
    └── …（其余配图）
```

| 文件 | 内容团队填什么 |
| --- | --- |
| [index.mdx](../../wiki/orbbec-gemini-2/index.mdx) | 正文和站内视频播放器。文件开头填 `title`、`description`、`lang`，按需填 `tags` 和 `sources`。 |
| [assets/](../../wiki/orbbec-gemini-2/assets/) | 正文用到的真实图片和小附件。保留文件名及大小写，正文用 `./assets/文件名` 引用。 |
| [上一级 index.md](../../wiki/index.md) | Wiki 首页的文章入口。新文章审核时加链接，更新现有 Gemini 2 时可沿用已有入口。 |

正文里的图片写法可以直接照着现有文件。

```markdown
![Gemini 2 相机外观](./assets/01-gemini-2-product.png)
```

普通文章用 `index.md`。Gemini 2 保留 `index.mdx`，因为正文用 `import` 和 `<video>` 在页内播放 MP4。两种写法都使用同样的目录结构，每篇只放一个首页。新稿可从[空白正文模板](../wiki.md)开始，按适用设备和版本、操作步骤、成功标准、常见问题和参考资料来写。

## 在 GitHub 提交

公司仓库目前公开。提交前确认正文、配图和附件都可以公开分享。

1. 更新 Gemini 2 时，打开现有的 `content/wiki/orbbec-gemini-2/`，沿用原目录名。只改正文时编辑 `index.mdx`，新配图上传到原 `assets/` 并更新正文引用。
2. 交新文章时，在本机建一个小写英文、用连字符分隔的目录。把正文和 `assets/` 放齐，在 GitHub 的 `content/wiki/` 下点 **Add file → Upload files**，拖入整个文章文件夹。
3. 在 **Commit changes** 中选择新建分支，创建 Pull Request。说明文章适用的设备和版本、怎么验证，以及素材来源。

现有 MP4 约 29 MiB，已经在仓库里。日常更新正文可直接沿用；要替换或新增超过浏览器单文件 25 MiB 上限的视频，按[媒体处理说明](../../../docs/operations/wiki-import-and-media.md)交付。

## 预览和上架

Rspress 以 `content/` 为根目录。现有的 `content/wiki/orbbec-gemini-2/index.mdx` 构建为 `/wiki/orbbec-gemini-2/`。合并前核对正文、图片、视频引用和 Wiki 首页入口。现有 CI 检查媒体体积，页面预览需另跑构建。

```powershell
pnpm install --frozen-lockfile
pnpm content:check
pnpm build
```

构建后打开 `doc_build/wiki/orbbec-gemini-2/index.html`，也可以运行 `pnpm dev` 查看当前文章。
