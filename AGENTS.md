# RoboXHub 仓库协作

## Wiki 上新

1. **目录。** 每篇英文 Wiki 放在 `content/en/wiki/<slug>/`。目录名用小写英文、数字和连字符。正文用 `index.md`，需要组件或播放器时用 `index.mdx`，两者选一。更新已有文章时沿用原目录名，保持网址稳定。
2. **字段与分类。** 正文开头的 YAML 必填 `title`、`description` 和 `lang: en`。`products` 可填现有产品 SKU 列表，用于按设备关联 `Wiki`。`tags` 是可选的字符串列表。构建将新稿自动收录进 Wiki 和搜索，新稿的主题目前统一为 `Getting started`。
3. **素材。** 文章图片放在同目录的 `assets/`，在正文里用 `./assets/文件名` 引用，大小写与文件名一致。只提交获准公开的素材。视频和大文件按[媒体交付规则](docs/operations/wiki-import-and-media.md)处理。
4. **检查与提交。** 首次检出先运行 `pnpm install --frozen-lockfile`。在仓库根目录运行 `pnpm content:check` 和 `pnpm build`，两项通过后开 PR 到 `main`。合并后 ESA 自动更新官网。

## 目录边界

- Rspress 只从 `content/en/` 生成官网页面。已有中文稿留在 `content/wiki/` 供翻译参考。公司仓库公开，未获公开授权的原稿留在受控工作区。
- 站内精选项目放 `content/en/projects/`，社区项目发到 Discourse。产品数据放 `content/products/<brand>/<model>/product.yaml`。字段与路由见[目录说明](docs/architecture/content-layout.md)。
- `apps/web/` 管理网站代码，`docs/` 管理团队说明。GitHub 和线上操作以当前任务授权为准。
