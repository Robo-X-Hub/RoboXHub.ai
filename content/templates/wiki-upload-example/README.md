# Wiki 投稿与更新

用 [Gemini 2 英文文章目录](../../en/wiki/orbbec-gemini-2/) 对照正文与图片的摆放位置。普通图文从 [空白正文模板](../wiki.md) 开始。

## 准备文章

每篇文章一个小写英文目录，单词用连字符分隔。正文与图片一起准备。

```text
content/en/wiki/lidar-quick-start/
├── index.md
└── assets/
    └── 01-device-connected.webp
```

- 普通图文用 `index.md`。需要页内视频播放器时用 `index.mdx`。一个目录使用一个首页。
- 英文正文开头填写 `title`、`description` 和 `lang: en`。可用 `products` 填写对应的产品 SKU。正文按适用设备和版本、操作步骤、怎么确认成功、常见问题、参考资料来写。
- 图片放同级 `assets/`，路径和文件名的大小写保持一致。提交前核对正文、图片和附件的公开分享权限。

```markdown
![Terminal output after connecting the device](./assets/01-device-connected.webp)
```

## 在 GitHub 提交审核

1. **新稿**在 [`content/en/wiki/`](../../en/wiki/) 选择 **Add file → Upload files**，拖入整个文章文件夹，检查待提交列表是否包含英文正文及可公开素材。**更新旧稿**沿用原目录名，只提交改动的正文和素材。
2. 在 **Commit changes** 选择新建分支。合规的新稿会自动进入 Wiki 列表和搜索。更换素材文件名时，在同一分支更新正文引用。
3. 从该分支发起 Pull Request，目标分支选 `main`。说明适用设备和版本、怎么验证成功，以及新增素材的来源。 [GitHub 上传文件说明](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)

新增或替换视频时，先确认可公开使用。超过 **25 MiB** 的视频按 [媒体交付说明](../../../docs/operations/wiki-import-and-media.md#视频交付) 处理。

## 预览和审核

GitHub Actions 会检查媒体、构建英文站并验证生成的页面与链接。审核时核对正文、素材和首页入口，实际播放视频。已存档的中文原稿供团队翻译参考。[翻译指南](../../../docs/operations/bilingual-content.md)

有本地环境时可在仓库根目录运行以下命令。

```powershell
pnpm install --frozen-lockfile
pnpm content:check
pnpm build
```

运行 `pnpm dev` 可预览网页。Gemini 2 的站点路径为 `/wiki/orbbec-gemini-2/`。
