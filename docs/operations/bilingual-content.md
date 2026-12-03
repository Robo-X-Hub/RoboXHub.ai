# 双语内容维护

中文是默认语言，原有 URL 继续使用 `/wiki/`、`/projects/` 和 `/products/`。英文路由带 `/en/` 前缀。两种语言均有对应页面时，站点顶部的语言菜单会切换到当前页面的另一版本。 [Rspress 国际化](https://rspress.rs/guide/basic/i18n)

## 日常维护

在 `content/wiki/`、`content/projects/` 或 `content/products/` 下编辑或新增中文 Markdown 或 MDX。英文版使用 `content/en/` 下的同名路径，两版共用中文目录的图片和视频。

```powershell
pnpm translate:content
pnpm translate:content --check
pnpm build
```

翻译命令按源稿哈希识别新增或改动的文档。它会保留代码、外部链接、媒体引用和 Markdown 结构，并保护常见设备术语、数字及其单位。生成后请对照中文核对技术表述，尤其是电气参数、接口和版本条件。英文稿顶部可直达中文源稿。

英文首页和栏目入口由编辑维护。英文页面没有 `translationSourceSha256` 字段时，脚本视为人工维护页。已有生成稿可用 `--force` 重新生成。需要长期保留人工修订时，可以移除该字段。

## 首次配置离线翻译

安装 Python 3.13，并在仓库根目录执行以下命令。`.import/` 用于放置本地依赖和模型。

```powershell
python -m venv .import/translation-venv
& ./.import/translation-venv/Scripts/python.exe -m pip install -r scripts/translate/requirements.txt
curl.exe --fail --location "https://argos-net.com/v1/translate-zh_en-1_9.argosmodel" --output ".import/translate-zh_en-1_9.argosmodel"
```

模型准备好后，翻译用本机 CPU 运行，无需 API 密钥。译文随仓库提交，网站构建直接读取译文。其他系统可在同一路径创建标准 Python 虚拟环境，并把模型保存到上述位置。 [Argos 模型索引](https://raw.githubusercontent.com/argosopentech/argospm-index/main/index.json) · [CTranslate2](https://github.com/OpenNMT/CTranslate2)
