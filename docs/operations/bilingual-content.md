# 双语内容维护

官网只构建英文页面，公开网址沿用 `/wiki/`、`/projects/` 和 `/products/`。既有中文稿供团队翻译和核对，页面不提供中文入口。仓库本身仍可公开读取，未获授权的中文原稿留在受控位置。

## 日常维护

用已获准的中文稿核对内容，英文稿写入 `content/en/` 对应目录。网页使用经审核可公开的媒体，放在英文文章旁的 `assets/`。更新保留文章目录名和现有链接。

```powershell
pnpm translate:content
pnpm translate:content --check
pnpm build
```

翻译命令按源稿哈希识别新增或改动的文档。它会保留代码、外部链接、媒体引用和 Markdown 结构。生成后请核对电气参数、接口和版本条件，去掉通往内部原稿的链接，并检查图片和视频里的文字是否适合英文官网。

英文首页和栏目入口由编辑维护。英文页面没有 `translationSourceSha256` 字段时，脚本视为人工维护页。已有生成稿可用 `--force` 重新生成。需要长期保留人工修订时，可以移除该字段。

## 首次配置离线翻译

安装 Python 3.13，并在仓库根目录执行以下命令。`.import/` 用于放置本地依赖和模型。

```powershell
python -m venv .import/translation-venv
& ./.import/translation-venv/Scripts/python.exe -m pip install -r scripts/translate/requirements.txt
curl.exe --fail --location "https://argos-net.com/v1/translate-zh_en-1_9.argosmodel" --output ".import/translate-zh_en-1_9.argosmodel"
```

模型准备好后，翻译用本机 CPU 运行，无需 API 密钥。译文随仓库提交，网站构建直接读取译文。其他系统可在同一路径创建标准 Python 虚拟环境，并把模型保存到上述位置。 [Argos 模型索引](https://raw.githubusercontent.com/argosopentech/argospm-index/main/index.json) · [CTranslate2](https://github.com/OpenNMT/CTranslate2)
