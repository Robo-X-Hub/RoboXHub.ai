# RoboXHub 仓库协作

## 网站改动与发布

- 从公司仓库 `main` 开任务分支。网站功能或界面改动先提 PR 到 `staging`，合入后由 ESA 自动更新[公司测试站](https://esa.console.alibabacloud.com/edge/pages/detail/roboxhub-company-staging/version)。测试站由网站负责人使用，在控制台点「访问 → 继续访问」打开预览。试用阶段的 Wiki 上新按下方流程发布。
- 测试通过后，把已验收的改动提 PR 到 `main`。`staging` 中的改动都可发布时，可以直接发 `staging` 到 `main` 的 PR。`main` 合入后，ESA 自动发布 `roboxhub.ai`。发布后实点受影响的正式页面。

## Wiki 上新

**改动范围。** 内容团队和他们的 Agent 上新或更新英文 Wiki 时，只改本次投稿对应的文章目录 `content/en/wiki/<slug>/`，包括正文和同目录的 `assets/`。页面源码、组件和模板由网站负责人维护。需要改动文章目录外的文件时，交给网站负责人处理。合并前在 PR 的 **Files changed** 核对改动范围。

1. **目录。** 每篇英文 Wiki 放在 `content/en/wiki/<slug>/`。目录名用小写英文、数字和连字符。正文用 `index.md`，需要组件或播放器时用 `index.mdx`，两者选一。更新已有文章时沿用原目录名，保持网址稳定。
2. **字段与分类。** 正文开头的 YAML 必填 `title`、`description`、`lang: en` 和一个 `topic`。`topic` 原样填写 [Wiki 的 Technical topic 筛选项](https://roboxhub.ai/wiki/browse.html)，例如 `Sensor hardware`，完整选项来自 [现有 Wiki 卡片的 `topic`](apps/web/data/wiki-cards.json)。可填 `products` 关联现有产品 SKU，用于品牌和型号筛选。可填 `tags` 作为搜索关键词，使用字符串列表。构建通过后，英文新稿自动进入 Wiki 和搜索。
3. **素材与封面。** 文章图片放在同目录的 `assets/`，在正文用 Markdown 引用 `./assets/文件名`。网站默认用正文首图做封面。要另传封面，把图片也放在 `assets/`，在开头填 `cover: ./assets/cover.webp`。文件名保持英文和大小写一致，公开图片里的标注用英文。产品专属 Wiki 的目录名与唯一关联的 SKU 一致时，产品页可直接复用正文首图。视频和大文件按[媒体交付规则](docs/operations/wiki-import-and-media.md)处理。
4. **检查与提交。** 首次检出先运行 `pnpm install --frozen-lockfile`。在仓库根目录运行 `pnpm content:check` 和 `pnpm build`。试用阶段，Wiki 投稿通过两项检查后，内容团队用自己的 GitHub 账号直接向公司仓库的 `main` 提 PR。
5. **正式站验收。** PR 合入后由 ESA 自动发布。打开 [RoboXHub 正式站](https://roboxhub.ai/)，核对英文正文、图片、列表封面、搜索和分类。有填写产品 SKU 的文章，再从产品页实点关联链接。

社区 Project 在 Discourse 提交英文标题和正文。把文章首图放在首帖开头，预览时检查它在项目列表里是否显示为封面。官网精选教程也取正文第一张 Markdown 图片，有定制图时可在开头填 `cover`。

## 目录边界

- Rspress 只从 `content/en/` 生成官网页面。已有中文稿留在 `content/wiki/` 供翻译参考。公司仓库公开，未获公开授权的原稿留在受控工作区。
- 站内精选项目放 `content/en/projects/`，社区项目发到 Discourse。产品数据放 `content/products/<brand>/<model>/product.yaml`。字段与路由见[目录说明](docs/architecture/content-layout.md)。
- `apps/web/` 管理网站代码，`docs/` 管理团队说明。GitHub 和线上操作以当前任务授权为准。
