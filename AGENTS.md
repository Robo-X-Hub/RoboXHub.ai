# RoboXHub 仓库协作

- 官网英文稿放 `content/en/`。Wiki 正文放 `content/en/wiki/<slug>/index.md` 或 `index.mdx`，产品数据放 `content/products/<brand>/<model>/product.yaml`。保持目录名与现有 URL 稳定。
- 已有中文 Wiki 原稿留作翻译和审阅参考，排除在官网构建之外。本仓库仍可公开读取，未获公开授权的原稿留在受控工作区。
- 导入文章时保留原意、设备型号和已核验的版本。参照 `content/templates/wiki.md` 整理字段，并核对图片、代码块和视频引用。
- Wiki 投稿流程见 `content/templates/wiki-upload-example/README.md`。构建会自动收录合规的英文新稿，更新沿用原文章目录，按分支和 PR 提交审核。
- 媒体体积与交付方式见 `docs/operations/wiki-import-and-media.md`。可以使用 `node scripts/validate/content-media.mjs` 检查文件体积。
- `apps/web/` 管理 Rspress 配置和 UI，`docs/` 管理内部文档。对 GitHub 和线上站点的操作以当前任务授权为准。
