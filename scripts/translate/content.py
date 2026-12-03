"""Maintain English pages from Chinese Markdown/MDX using the offline Argos model."""

import argparse
from collections import Counter
from hashlib import sha256
from html import escape
import json
import os
from pathlib import Path
import re
import shutil
import sys
import tempfile
from urllib.parse import unquote, urlsplit, urlunsplit
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parents[2]
CONTENT = ROOT / "content"
DEFAULT_MODEL = ROOT / ".import" / "translate-zh_en-1_9.argosmodel"
HAN = re.compile(r"[\u3400-\u9fff]")
NUMBER = re.compile(r"\d+(?:\.\d+)?")
MARKER = re.compile(r"(?m)^translationSourceSha256: ([a-f0-9]{64})$")
FENCE = re.compile(r"^\s*(?:>\s*)?(\x60{3,}|~{3,})")
LINE_PREFIX = re.compile(r"^(\s*(?:>\s*)*(?:(?:#{1,6}|[-+*]|\d+\\?[.)])\s+)?)")
SECTION_NUMBER = re.compile(r"^(\s*)([一二三四五六七八九十]{1,3})、")
SECTION_NAMES = "一 二 三 四 五 六 七 八 九 十 十一 十二 十三 十四 十五 十六 十七 十八 十九".split()
SECTION_NUMBERS = {name: str(index) for index, name in enumerate(SECTION_NAMES, 1)}
INLINE = re.compile(
    r"(?P<code>(?P<ticks>\x60+).+?(?P=ticks))"
    r"|(?P<link>(?P<opener>!?\[)(?P<label>(?:\\.|[^\]\\\n])*)\]"
    r"\((?P<destination>(?:\\.|[^()\n]|\([^()\n]*\))*)\))"
    r"|(?P<tag><(?:/?[A-Za-z][^>\n]*|https?://[^>\n]*)>)"
    r"|(?P<url>https?://[^\s<>\])]+)"
    r"|(?P<format>\*\*|__|~~|(?<!\\)\*)"
)
RELATIVE_IMPORT = re.compile(r"""(\bfrom\s+['"])(\.{1,2}/[^'"]+)(['"])""")
LOCALIZED_ATTRIBUTE = re.compile(r"""(\b(?:alt|aria-label|title)\s*=\s*)(['"])([^'"]*)\2""")
MD_ESCAPE = re.compile(r"([\\\[<>{}|])")
TERMS = {
    "全局快门": "global shutter", "滚动快门": "rolling shutter",
    "主动双目": "active stereo", "被动双目": "passive stereo",
    "双目基线": "stereo baseline", "红外散斑": "infrared speckle pattern",
    "彩色点云": "colored point cloud", "点云": "point cloud", "深度图": "depth map",
    "手眼标定": "hand-eye calibration", "内外参": "intrinsic and extrinsic parameters",
    "外参": "extrinsic parameters", "内参": "intrinsic parameters",
    "深度处理器": "depth processor", "深度数据": "depth data",
    "帧率": "frame rate", "固件": "firmware", "双彩色": "dual color",
    "多机同步": "multi-camera synchronization", "单点测距": "single-point ranging",
    "单点距离": "single-point distance", "去畸变": "undistortion", "近中距离": "near to mid range",
    "解串板": "deserializer board", "板卡": "board", "设备树": "device tree",
    "引脚": "pin", "机身": "housing", "机械臂": "robot arm", "腕部": "wrist",
    "遮挡": "occlusion", "采集": "capture", "视差": "disparity",
    "外部触发": "external trigger", "开流": "start streaming", "停流": "stop streaming",
    "运动畸变": "motion distortion", "视场": "field of view",
    "快门": "shutter", "有源双目": "active stereo", "伪影": "artifacts",
}
LOCK = re.compile(
    "|".join(map(re.escape, sorted(TERMS, key=len, reverse=True)))
    + r"|图\s*\d+"
    + r"|[A-Za-z]+[A-Za-z0-9_.-]*\d[A-Za-z0-9_.-]*"
    + r"|[A-Z]+(?:_[A-Z0-9]+)+"
    + r"|(?:[<>≤≥±≈]\s*)?\d+(?:\.\d+)*(?:\s*[-–~×x/@]\s*\d+(?:\.\d+)*)*"
    + r"(?:\s*(?:m/s²|rad/s|dps|mm|cm|nm|fps|kHz|Hz|MiB|GiB|MB|GB|p|mA|ms|kg|[mAgWsV°%])\b)?"
)
PLACEHOLDER = re.compile(r"\[Q\d{3}\]")
SENTENCE = re.compile(r"(?<=[。！？；])")


def digest(text):
    return sha256(text.encode("utf-8")).hexdigest()


def read_text(path):
    return path.read_text(encoding="utf-8-sig")


def documents():
    for section in ("wiki", "projects", "products"):
        for path in sorted((CONTENT / section).rglob("*")):
            relative = path.relative_to(CONTENT)
            if path.suffix not in (".md", ".mdx") or not path.is_file():
                continue
            if any(part.startswith((".", "_")) or part == "assets" for part in relative.parts):
                continue
            if section == "products" and path.stem == "en":
                continue
            if relative.parts[:3] == ("products", "seeed-studio", "recomputer-j4012"):
                continue
            if HAN.search(read_text(path)):
                yield path


def english_path(source):
    return CONTENT / "en" / source.relative_to(CONTENT)


def relative_reference(value, source, output, candidates):
    parsed = urlsplit(value)
    if not parsed.path.startswith(("./", "../")) or parsed.scheme or parsed.netloc:
        return value
    target = (source.parent / unquote(parsed.path)).resolve()
    if target not in candidates and not target.is_file():
        return value
    english = english_path(target) if target.is_relative_to(CONTENT) else None
    if target in candidates or (english and target.suffix in (".md", ".mdx") and english.is_file()):
        target = english
    relative = os.path.relpath(target, output.parent).replace(os.sep, "/")
    if not relative.startswith("../"):
        relative = "./" + relative
    return urlunsplit(("", "", relative.replace(" ", "%20"), parsed.query, parsed.fragment))


def split_frontmatter(text):
    if text.startswith("---\n"):
        end = text.find("\n---\n", 4)
        if end >= 0:
            return text[4:end].splitlines(), text[end + 5:]
    return [], text


def metadata(fields, fingerprint, translate):
    import yaml

    data = yaml.safe_load("\n".join(fields)) or {}
    if not isinstance(data, dict):
        raise ValueError("Markdown frontmatter must be a mapping.")
    for name in ("title", "description"):
        if isinstance(data.get(name), str):
            data[name] = translate(data[name])
    data.update(lang="en", translationSourceSha256=fingerprint)
    return "---\n" + yaml.safe_dump(data, allow_unicode=True, sort_keys=False) + "---\n"


def prose_span(value, translate):
    if not HAN.search(value):
        return value
    leading = value[:len(value) - len(value.lstrip())]
    trailing = value[len(value.rstrip()):]
    phrase = re.sub(r"\\([.\-+~_<>/%])", r"\1", value.strip())
    phrase = SECTION_NUMBER.sub(
        lambda match: match[1] + SECTION_NUMBERS.get(match[2], match[2]) + ". ", phrase
    )
    translated = translate(phrase)
    return leading + MD_ESCAPE.sub(r"\\\1", translated) + trailing


def inline(text, translate, rewrite):
    result = []
    offset = 0
    for match in INLINE.finditer(text):
        result.append(prose_span(text[offset:match.start()], translate))
        if match["link"]:
            label = inline(match["label"], translate, rewrite)
            result.append(f"{match['opener']}{label}]({rewrite(match['destination'])})")
        elif match["tag"]:
            result.append(LOCALIZED_ATTRIBUTE.sub(
                lambda item: item[1] + item[2] + (
                    escape(translate(item[3]), quote=True) if HAN.search(item[3]) else item[3]
                ) + item[2], match[0],
            ))
        else:
            result.append(match[0])
        offset = match.end()
    result.append(prose_span(text[offset:], translate))
    return "".join(result)


def render(source, output, text, candidates, translate):
    fields, text_body = split_frontmatter(text)

    def rewrite(path):
        return relative_reference(path, source, output, candidates)

    lines = [metadata(fields, digest(text), translate).rstrip()]
    source_link = os.path.relpath(source, output.parent).replace(os.sep, "/").replace(" ", "%20")
    attribution = f"> Machine translation · [Chinese original]({source_link})"
    attribution_added = False
    fenced = None
    for line in text_body.splitlines():
        fence = FENCE.match(line)
        if fence:
            if fenced is None:
                fenced = fence[1]
            elif fence[1][0] == fenced[0] and len(fence[1]) >= len(fenced):
                fenced = None
            lines.append(line)
        elif fenced:
            lines.append(line)
        elif source.suffix == ".mdx" and line.lstrip().startswith(("import ", "export ")):
            lines.append(RELATIVE_IMPORT.sub(lambda match: match[1] + rewrite(match[2]) + match[3], line))
        elif line.lstrip().startswith("|"):
            cells = re.split(r"(?<!\\)\|", line)
            lines.append("|".join(inline(cell, translate, rewrite) for cell in cells))
        else:
            prefix = LINE_PREFIX.match(line)[1]
            lines.append(prefix + inline(line[len(prefix):], translate, rewrite))
            if prefix == "# " and not attribution_added:
                lines.extend(["", attribution])
                attribution_added = True
    if not attribution_added:
        lines[1:1] = ["", attribution, ""]
    return "\n".join(lines).rstrip() + "\n"


def load_translator(model_path):
    try:
        import ctranslate2
        import sentencepiece
    except ModuleNotFoundError as error:
        missing = error.name
        raise RuntimeError(
            f"Missing {missing}. Install scripts/translate/requirements.txt in the translation environment."
        ) from error

    with ZipFile(model_path) as model:
        names = model.namelist()
        metadata_files = [name for name in names if name.endswith("/metadata.json")]
        if len(metadata_files) != 1:
            raise ValueError("Expected one Argos model package.")
        prefix = metadata_files[0].removesuffix("metadata.json")
        model_meta = json.loads(model.read(metadata_files[0]))
        if (model_meta["from_code"], model_meta["to_code"]) != ("zh", "en"):
            raise ValueError("Expected a Chinese-to-English model.")
        digest_id = digest(str(model_path.resolve()) + ":" + str(model_path.stat().st_mtime_ns))[:12]
        cache = model_path.parent / f"argos-zh-en-{digest_id}"
        if not (cache / "model" / "model.bin").is_file():
            with tempfile.TemporaryDirectory(dir=model_path.parent) as temporary:
                extract_to = Path(temporary)
                for name in names:
                    if not name.startswith(prefix) or name.endswith("/"):
                        continue
                    relative = name.removeprefix(prefix)
                    if relative != "sentencepiece.model" and not re.fullmatch(r"model/[A-Za-z0-9_.-]+", relative):
                        continue
                    if relative.endswith(("/..", "/.")):
                        raise ValueError("Unsafe model file name.")
                    path = extract_to / relative
                    path.parent.mkdir(parents=True, exist_ok=True)
                    with model.open(name) as src, path.open("wb") as dest:
                        shutil.copyfileobj(src, dest)
                if not (extract_to / "model" / "model.bin").is_file() or not (extract_to / "sentencepiece.model").is_file():
                    raise ValueError("The Argos model is missing runtime files.")
                extract_to.rename(cache)

    tokenizer = sentencepiece.SentencePieceProcessor(model_file=str(cache / "sentencepiece.model"))
    translator = ctranslate2.Translator(
        str(cache / "model"), device="cpu", compute_type="int8",
        intra_threads=min(os.cpu_count() or 1, 4),
    )

    def translate(texts):
        requests = [tokenizer.encode(text, out_type=str) for text in texts]
        results = translator.translate_batch(
            requests, beam_size=3, max_batch_size=32, max_input_length=0, replace_unknowns=True,
        )
        return [tokenizer.decode(result.hypotheses[0]).replace("▁", " ").replace("♪", "").strip() for result in results]

    return translate


def protected_translation(requested, translate_batch):
    fragments = {}
    sentences = {}
    for text in requested:
        pieces = [part for part in SENTENCE.split(text) if part]
        sentences[text] = pieces
        for part in pieces:
            if part in fragments or not HAN.search(part):
                continue
            preserved = {}

            def protect(match):
                value = match[0]
                replacement = TERMS.get(value, value)
                if replacement.startswith("图"):
                    replacement = "Figure " + replacement[1:].strip()
                key = f"[Q{len(preserved):03d}]"
                preserved[key] = replacement
                return key

            masked = LOCK.sub(protect, part)
            fragments[part] = (masked, preserved)

    replies = translate_batch([masked for masked, _ in fragments.values()])
    translations = {}
    fallbacks = {}
    for (part, (masked, preserved)), reply in zip(fragments.items(), replies, strict=True):
        if Counter(PLACEHOLDER.findall(reply)) == Counter(preserved.keys()) and "⁇" not in reply:
            translations[part] = PLACEHOLDER.sub(lambda match: preserved[match[0]], reply)
        else:
            pieces = re.split(r"(\[Q\d{3}\])", masked)
            fallbacks[part] = (pieces, preserved)
    if fallbacks:
        loose_parts = list(dict.fromkeys(
            piece for pieces, _ in fallbacks.values() for piece in pieces if HAN.search(piece)
        ))
        loose_translations = dict(zip(loose_parts, translate_batch(loose_parts), strict=True))
        for part, (pieces, preserved) in fallbacks.items():
            translations[part] = " ".join(
                preserved.get(piece, loose_translations.get(piece, piece)).strip() for piece in pieces if piece.strip()
            )

    return {
        text: re.sub(r"\s+([,.;!?])", r"\1", " ".join(translations.get(piece, piece) for piece in pieces)).strip()
        for text, pieces in sentences.items()
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--model", type=Path, default=DEFAULT_MODEL, help="Path to the Argos Chinese-to-English model archive")
    parser.add_argument("--check", action="store_true", help="Check for missing or stale translations without loading the model")
    parser.add_argument("--force", action="store_true", help="Regenerate machine-managed pages even when the original has not changed")
    args = parser.parse_args()

    sources = set(documents())
    jobs = []
    for source in sorted(sources):
        output = english_path(source)
        text = read_text(source)
        if output.is_file():
            previous = read_text(output)
            fields, _ = split_frontmatter(previous)
            marker = MARKER.search("\n".join(fields))
            if not marker:
                continue
            if not args.force and marker[1] == digest(text):
                continue
        jobs.append((source, output, text))
    if args.check:
        for source, _, _ in jobs:
            print(f"Translation needed: {source.relative_to(ROOT).as_posix()}")
        return bool(jobs)
    if not jobs:
        print("All machine-managed English pages are up to date.")
        return 0
    if not args.model.is_file():
        parser.error(f"Model archive not found: {args.model}. See the bilingual content guide.")

    requested = {}

    def collect(value):
        if HAN.search(value):
            requested[value] = None
        return value

    for source, output, text in jobs:
        render(source, output, text, sources, collect)
    translate_batch = load_translator(args.model)
    translations = protected_translation(requested, translate_batch)
    numeric_checks = sum(
        bool(Counter(NUMBER.findall(source)) - Counter(NUMBER.findall(target)))
        for source, target in translations.items()
    )

    def translate(value):
        return translations.get(value, value)

    for source, output, text in jobs:
        result = render(source, output, text, sources, translate)
        output.parent.mkdir(parents=True, exist_ok=True)
        temporary = output.with_suffix(output.suffix + ".tmp")
        temporary.write_text(result, encoding="utf-8", newline="\n")
        temporary.replace(output)
        print(f"Translated {source.relative_to(CONTENT).as_posix()} → {output.relative_to(CONTENT).as_posix()}")
    if numeric_checks:
        print(f"Review {numeric_checks} translated spans with missing number tokens before publishing.", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
