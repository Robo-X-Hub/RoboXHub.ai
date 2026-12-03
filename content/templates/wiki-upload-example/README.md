# Wiki 投稿与更新

用 [Gemini 2 文章目录](../../wiki/orbbec-gemini-2/) 对照正文、图片和视频的摆放位置。普通图文从 [空白正文模板](../wiki.md) 开始。

## 准备文章

每篇文章一个小写英文目录，单词用连字符分隔。正文与图片一起准备。

```text
content/wiki/lidar-quick-start/
├── index.md
└── assets/
    └── 01-device-connected.webp
```

- 普通图文用 `index.md`。需要页内视频播放器时用 `index.mdx`，可参考 [Gemini 2 正文](../../wiki/orbbec-gemini-2/index.mdx)。一个目录使用一个首页。
- 正文开头填写 `title`、`description` 和 `lang`。中文稿使用 `zh-CN`。正文按适用设备和版本、操作步骤、怎么确认成功、常见问题、参考资料来写。
- 图片放同级 `assets/`，路径和文件名的大小写保持一致。提交前核对正文、图片和附件的公开分享权限。

```markdown
![设备连接后的终端输出](./assets/01-device-connected.webp)
```

## 在 GitHub 提交审核

1. **新稿**在 [`content/wiki/`](../../wiki/) 选择 **Add file → Upload files**，拖入整个文章文件夹，检查待提交列表是否包含正文及素材。**更新旧稿**进入现有文章目录，沿用原目录名，只提交改动的正文和素材。
2. 在 **Commit changes** 选择新建分支。若是新稿，切到新分支后编辑 [Wiki 首页](../../wiki/index.md)，加一条指向文章的相对链接。更换素材文件名时，在同一分支更新正文引用。
3. 从该分支发起 Pull Request，目标分支选 `main`。说明适用设备和版本、怎么验证成功，以及新增素材的来源。 [GitHub 上传文件说明](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)

更新 Gemini 2 正文时可直接引用现有的 `instant-hmr-demo.mp4`。新增或替换超过 **25 MiB** 的视频按 [媒体交付说明](../../../docs/operations/wiki-import-and-media.md#视频交付) 处理。

## 预览和审核

GitHub Actions 会检查文件体积并构建站点。构建会检查文章首页和开头的必要字段，也会捕获缺失的本地图片与失效的站内链接。审核时核对正文、素材和首页入口，实际播放视频。英文页面由维护者按 [双语内容指南](../../../docs/operations/bilingual-content.md) 更新。

有本地环境时可在仓库根目录运行以下命令。

```powershell
pnpm install --frozen-lockfile
pnpm content:check
pnpm build
```

运行 `pnpm dev` 可预览网页。Gemini 2 的站点路径为 `/wiki/orbbec-gemini-2/`。
