# RoboXHub 内容仓库

集中维护 RoboXHub 的 Wiki、Projects 和 Products。内容放在 `content/`，Rspress 工程放在 `apps/web/`。本仓库包含导航骨架、Wiki 模板和附件图中的产品目录示例。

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
│  ├─ wiki/
│  ├─ projects/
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

## 导入首批 Wiki

每篇文章使用 `content/wiki/<slug>/index.md`，文章图片放在同目录的 `assets/`。用 [Wiki 模板](content/templates/wiki.md) 补齐文档信息，按 [飞书导入与媒体处理](docs/operations/wiki-import-and-media.md) 处理附件。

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

Wiki、产品与项目的落盘方式见 [目录与路由](docs/architecture/content-layout.md)。`schemas/` 中的 JSON Schema 描述字段，当前 GitHub Actions 任务执行媒体体积检查。分配实际责任人后可在 `.github/CODEOWNERS` 加入账号或组织团队。

站点顶部可以切换简体中文和 English。中文稿放在现有目录，英文版放在 `content/en/` 的对应路径。新增或修改中文文档后，用 `pnpm translate:content` 生成英文版。首次使用时安装本地模型和依赖。[双语内容维护指南](docs/operations/bilingual-content.md)
