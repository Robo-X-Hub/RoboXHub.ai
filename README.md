# RoboXHub 内容仓库

集中维护 RoboXHub 的 Wiki、精选项目和产品。官网只发布英文。英文网页放在 `content/en/`，产品共用数据放在 `content/products/`，Rspress 工程放在 `apps/web/`。

## 目录

```text
roboxhub/
├─ apps/
│  ├─ web/
│  │  ├─ src/
│  │  ├─ components/
│  │  ├─ theme/
│  │  └─ rspress.config.ts
│  └─ knowledge-mcp/
├─ content/
│  ├─ products/seeed-studio/recomputer-j4012/
│  │  ├─ product.yaml
│  │  ├─ zh-CN.md
│  │  ├─ en.md
│  │  └─ assets/
│  ├─ en/
│  │  ├─ wiki/
│  │  └─ projects/
│  ├─ wiki/                 # 中文翻译源稿归档
│  ├─ templates/
│  ├─ schemas/
│  ├─ taxonomy/
│  └─ sources/
├─ scripts/
│  ├─ validate/
│  ├─ generate/
│  └─ monitor/
├─ generated/
├─ packages/
├─ docs/
│  ├─ architecture/
│  ├─ product-design/
│  └─ operations/
├─ discourse/
├─ .agents/skills/
├─ .github/
│  ├─ workflows/
│  ├─ ISSUE_TEMPLATE/
│  └─ CODEOWNERS
├─ AGENTS.md
├─ package.json
└─ README.md
```

## 投稿与更新 Wiki

每篇文章一个目录。英文正文用 `content/en/wiki/<slug>/index.md`，页内视频用 `index.mdx`，素材放同级 `assets/`。新稿和更新通过 GitHub 分支和 PR 提交审核。 [投稿步骤与 Gemini 2 样板](content/templates/wiki-upload-example/README.md) · [空白正文模板](content/templates/wiki.md) · [飞书导入与媒体处理](docs/operations/wiki-import-and-media.md)

用 Node.js 22.12 或更高版本检查三类正式内容的文件体积。此命令无需安装项目依赖。

```powershell
node scripts/validate/content-media.mjs
```

预览和构建 Rspress 需要先安装依赖。使用 pnpm 时，在仓库根目录运行以下命令。

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm build` 构建静态站点，默认输出到 `doc_build/`。首次安装需要访问 npm registry。

## 内容与发布

Wiki、产品与项目的落盘方式见 [目录与路由](docs/architecture/content-layout.md)。`schemas/` 中的 JSON Schema 描述字段，GitHub Actions 会执行媒体体积检查和站点构建。分配实际责任人后可在 `.github/CODEOWNERS` 加入账号或组织团队。

现有中文稿留作翻译参考。官网的 Wiki 正文、列表和搜索来自公司 GitHub 的英文稿。社区项目统一在 Discourse 展示，官网保留已有精选教程和下载。[翻译指南](docs/operations/bilingual-content.md)
