# 内容目录与站点路由

Rspress 以 `content/en/` 为文档根。文章目录使用稳定的小写英文 slug，`index.md` 对应目录入口。比如 `content/en/wiki/lidar-quick-start/index.md` 对应 `/wiki/lidar-quick-start/`。在 Markdown 中用相对路径引用同目录素材。既有中文存档留在文档根之外。

| 内容 | 落盘方式 |
| --- | --- |
| Wiki | `content/en/wiki/<slug>/index.md` 与同级 `assets/`。需要嵌入播放器或站点组件时可改为 `index.mdx`。合规英文稿自动进入列表和搜索。 |
| Projects | 既有站内精选教程在 `content/en/projects/<slug>.mdx`，保留原网址和下载。社区投稿和浏览在 Discourse。 |
| Products | `content/products/<brand>/<model>/product.yaml` 存放共用数据。已发布记录使用 `status: published`，保留现行 SKU、名称、类别、筛选数值和单位。草稿保持 `status: draft`。 |

模板、字段定义、分类表和来源索引分别位于 `content/templates/`、`content/schemas/`、`content/taxonomy/` 和 `content/sources/`。这些目录和 `_drafts/` 不参与站点路由。[网站配置](../../apps/web/rspress.config.ts)通过发布状态选择产品。[网址跳转](../../apps/web/edge/redirects.js)处理旧社区列表和 Wiki 地址。

`package.json` 提供统一命令。`scripts/validate/` 放校验脚本，`scripts/generate/` 与 `generated/` 留作索引生成，`scripts/monitor/` 留作资料监测。站点 UI、MCP、共享包和 Discourse 配置分别进入 `apps/web/`、`apps/knowledge-mcp/`、`packages/` 和 `discourse/`。

[Rspress 路由配置](https://rspress.rs/api/config/config-basic#route) · [Rspress 静态资源](https://rspress.rs/guide/basic/static-assets)
