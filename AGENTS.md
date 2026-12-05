# RoboXHub 仓库协作

## 网站改动与发布

- 从公司仓库 `main` 开任务分支。需要看网页效果的改动先提 PR 到 `staging`，合入后由 ESA 自动更新[公司测试站](https://esa.console.alibabacloud.com/edge/pages/detail/roboxhub-company-staging/version)。在控制台点「访问 → 继续访问」打开预览。
- 测试通过后，把已验收的改动提 PR 到 `main`。`staging` 中的改动都可发布时，可以直接发 `staging` 到 `main` 的 PR。`main` 合入后，ESA 自动发布 `roboxhub.ai`。发布后实点受影响的正式页面。

## Wiki 上新

1. **目录。** 每篇英文 Wiki 放在 `content/en/wiki/<slug>/`。目录名用小写英文、数字和连字符。正文用 `index.md`，需要组件或播放器时用 `index.mdx`，两者选一。更新已有文章时沿用原目录名，保持网址稳定。
2. **字段与分类。** 正文开头的 YAML 必填 `title`、`description`、`lang: en` 和一个 `topic`。`topic` 原样填写 [Wiki 的 Technical topic 筛选项](https://roboxhub.ai/wiki/browse.html)，例如 `Sensor hardware`，完整选项来自 [现有 Wiki 卡片的 `topic`](apps/web/data/wiki-cards.json)。可填 `products` 关联现有产品 SKU，用于品牌和型号筛选。可填 `tags` 作为搜索关键词，使用字符串列表。构建通过后，英文新稿自动进入 Wiki 和搜索。
3. **素材。** 文章图片放在同目录的 `assets/`，在正文里用 `./assets/文件名` 引用，大小写与文件名一致。只提交获准公开的素材。视频和大文件按[媒体交付规则](docs/operations/wiki-import-and-media.md)处理。
4. **检查与提交。** 首次检出先运行 `pnpm install --frozen-lockfile`。在仓库根目录运行 `pnpm content:check` 和 `pnpm build`，两项通过后开 PR 到 `main`。合并后 ESA 自动更新官网。

## 目录边界

- Rspress 只从 `content/en/` 生成官网页面。已有中文稿留在 `content/wiki/` 供翻译参考。公司仓库公开，未获公开授权的原稿留在受控工作区。
- 站内精选项目放 `content/en/projects/`，社区项目发到 Discourse。产品数据放 `content/products/<brand>/<model>/product.yaml`。字段与路由见[目录说明](docs/architecture/content-layout.md)。
- `apps/web/` 管理网站代码，`docs/` 管理团队说明。GitHub 和线上操作以当前任务授权为准。
