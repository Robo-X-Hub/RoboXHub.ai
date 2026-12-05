#!/usr/bin/env python3
# SPDX-License-Identifier: 0BSD
"""Keep the largest 4-connected component in a band of a depth matrix."""
import argparse
import csv
import json
from pathlib import Path
from statistics import median


def read_depth(path):
    with path.open(newline="", encoding="utf-8-sig") as source:
        depth = [[int(cell) for cell in row] for row in csv.reader(source)]
    if not depth or not depth[0] or any(len(row) != len(depth[0]) for row in depth):
        raise ValueError("expected a nonempty rectangular CSV without a header")
    if any(value < 0 for row in depth for value in row):
        raise ValueError("depth must be a nonnegative integer in millimetres")
    return depth


def largest_component(pixels):
    pending = set(pixels)
    largest = set()
    for start in sorted(pixels):
        if start not in pending:
            continue
        pending.remove(start)
        component = {start}
        stack = [start]
        while stack:
            y, x = stack.pop()
            for neighbor in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if neighbor in pending:
                    pending.remove(neighbor)
                    component.add(neighbor)
                    stack.append(neighbor)
        if len(component) > len(largest):
            largest = component
    return largest


def write_preview(path, depth, candidates, foreground):
    height, width = len(depth), len(depth[0])
    panel_width = 270
    scale = min(panel_width / width, 200 / height)
    cell_size = scale - min(0.3, scale / 5)
    svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="612" height="320" viewBox="0 0 612 320">',
        '<title>Synthetic depth grid and cleaned foreground mask</title>',
        '<rect width="612" height="320" fill="#101b27"/>',
        '<g font-family="sans-serif" fill="#ffffff">',
        '<text x="24" y="30" font-size="21">Depth-band segmentation</text>',
    ]
    for left, caption, is_mask in ((24, "Input depth (mm)", False), (318, "Largest component", True)):
        svg.append(f'<text x="{left}" y="61" font-size="16">{caption}</text>')
        for y, row in enumerate(depth):
            for x, value in enumerate(row):
                if (y, x) in (foreground if is_mask else candidates):
                    color = "#53dfae"
                elif value == 0 and not is_mask:
                    color = "#ffae66"
                else:
                    color = "#38526a"
                svg.append(f'<rect x="{left + x * scale:.2f}" y="{74 + y * scale:.2f}" '
                           f'width="{cell_size:.2f}" height="{cell_size:.2f}" fill="{color}"/>')
    svg.extend([
        '<text x="24" y="300" font-size="14">Green: selected depth or mask · Orange: invalid depth</text>',
        '</g></svg>',
    ])
    path.write_text("\n".join(svg) + "\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("--out-dir", type=Path, default=Path("depth-mask-output"))
    parser.add_argument("--min-mm", type=int, default=900)
    parser.add_argument("--max-mm", type=int, default=1100)
    args = parser.parse_args()
    if not 0 < args.min_mm <= args.max_mm:
        parser.error("require 0 < min-mm <= max-mm")
    try:
        depth = read_depth(args.input)
    except ValueError as error:
        parser.error(str(error))
    candidates = {
        (y, x) for y, row in enumerate(depth) for x, value in enumerate(row)
        if args.min_mm <= value <= args.max_mm
    }
    foreground = largest_component(candidates)
    height, width = len(depth), len(depth[0])
    xs = [x for _, x in foreground]
    ys = [y for y, _ in foreground]
    bounds = [min(xs), min(ys), max(xs), max(ys)] if foreground else None
    report = {
        "width": width, "height": height,
        "invalid_pixels": sum(value == 0 for row in depth for value in row),
        "candidate_pixels": len(candidates), "foreground_pixels": len(foreground),
        "median_foreground_mm": median(depth[y][x] for y, x in foreground) if foreground else None,
        "bounds_xyxy_inclusive": bounds,
    }
    args.out_dir.mkdir(parents=True, exist_ok=True)
    with (args.out_dir / "mask.csv").open("w", newline="", encoding="utf-8") as output:
        writer = csv.writer(output, lineterminator="\n")
        for y in range(height):
            writer.writerow(int((y, x) in foreground) for x in range(width))
    write_preview(args.out_dir / "depth-mask.svg", depth, candidates, foreground)
    (args.out_dir / "report.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report))


if __name__ == "__main__":
    main()
