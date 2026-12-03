# 内容目录与站点路由

Rspress 以 `content/` 为文档根。文章目录使用稳定的小写英文 slug，`index.md` 对应目录入口。比如 `content/wiki/lidar-quick-start/index.md` 对应 `/wiki/lidar-quick-start/`。在 Markdown 中用相对路径引用同目录素材。

| 内容 | 落盘方式 |
| --- | --- |
| Wiki | `content/wiki/<slug>/index.md` 与同级 `assets/`。仅需嵌入播放器或站点组件时可改为 `index.mdx`。 |
| Projects | `content/projects/<slug>/index.md` 与同级 `assets/`。正文包含目标、所需软硬件、复现步骤和验证。 |
| Products | `content/products/<brand>/<model>/product.yaml` 存放共用数据。中文、英文文案分别写在 `zh-CN.md`、`en.md`，共用 `assets/`。 |

模板、字段定义、分类表和来源索引分别位于 `content/templates/`、`content/schemas/`、`content/taxonomy/` 和 `content/sources/`。这些目录和 `_drafts/` 不参与站点路由。产品示例目录也在 [Rspress 配置](../../apps/web/rspress.config.ts) 的排除列表中，真实内容审核完成后可以移除该条配置。

`package.json` 提供统一命令。`scripts/validate/` 放校验脚本，`scripts/generate/` 与 `generated/` 留作索引生成，`scripts/monitor/` 留作资料监测。站点 UI、MCP、共享包和 Discourse 配置分别进入 `apps/web/`、`apps/knowledge-mcp/`、`packages/` 和 `discourse/`。

[Rspress 路由配置](https://rspress.rs/api/config/config-basic#route) · [Rspress 静态资源](https://rspress.rs/guide/basic/static-assets)
