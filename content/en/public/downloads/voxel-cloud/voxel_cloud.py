#!/usr/bin/env python3
# SPDX-License-Identifier: 0BSD
"""Replace the points in each occupied 3D voxel with their centroid."""
import argparse
import csv
from decimal import Decimal, InvalidOperation, ROUND_FLOOR
import json
from pathlib import Path


def read_points(path):
    with path.open(newline="", encoding="utf-8-sig") as source:
        reader = csv.reader(source)
        if next(reader, None) != ["x_m", "y_m", "z_m"]:
            raise ValueError("expected the header x_m,y_m,z_m")
        points = [tuple(Decimal(value) for value in row) for row in reader]
    if not points or any(len(p) != 3 or not all(v.is_finite() for v in p) for p in points):
        raise ValueError("expected one or more finite XYZ points in metres")
    return points


def centroids(points, leaf):
    groups = {}
    for point in points:
        key = tuple(int((axis / leaf).to_integral_value(rounding=ROUND_FLOOR)) for axis in point)
        groups.setdefault(key, []).append(point)
    return [
        tuple(sum(axis) / len(groups[key]) for axis in zip(*groups[key]))
        for key in sorted(groups)
    ]


def write_ply(path, points):
    header = [
        "ply", "format ascii 1.0", f"element vertex {len(points)}",
        "property float x", "property float y", "property float z", "end_header",
    ]
    rows = [" ".join(f"{axis:.6f}" for axis in point) for point in points]
    path.write_text("\n".join(header + rows) + "\n", encoding="utf-8")


def write_preview(path, source, result):
    min_x, max_x = min(p[0] for p in source), max(p[0] for p in source)
    min_y, max_y = min(p[1] for p in source), max(p[1] for p in source)
    scale = 186 / float(max(max_x - min_x, max_y - min_y) or 1)
    svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="612" height="312" viewBox="0 0 612 312">',
        '<title>Top-down synthetic point cloud before and after voxel sampling</title>',
        '<rect width="612" height="312" fill="#101b27"/>',
        '<g font-family="sans-serif" fill="#ffffff">',
        '<text x="24" y="30" font-size="21">Voxel grid downsampling</text>',
    ]
    for left, label, points, radius, color in (
        (24, "Input points", source, 2.6, "#79a9ed"),
        (318, "Voxel centroids", result, 5.2, "#53dfae"),
    ):
        svg.append(f'<text x="{left}" y="61" font-size="16">{label}: {len(points)}</text>')
        svg.append(f'<rect x="{left}" y="74" width="270" height="205" fill="#1b2c3d"/>')
        for x, y, _ in points:
            px = left + 40 + float(x - min_x) * scale
            py = 268 - float(y - min_y) * scale
            svg.append(f'<circle cx="{px:.2f}" cy="{py:.2f}" r="{radius}" fill="{color}"/>')
    svg.extend([
        '<text x="24" y="300" font-size="14">Top-down view · X right, Y up · same scale in both panels</text>',
        '</g></svg>',
    ])
    path.write_text("\n".join(svg) + "\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("--voxel-m", type=Decimal, default=Decimal("0.08"))
    parser.add_argument("--out-dir", type=Path, default=Path("voxel-cloud-output"))
    args = parser.parse_args()
    if not args.voxel_m.is_finite() or args.voxel_m <= 0:
        parser.error("voxel-m must be finite and positive")
    try:
        points = read_points(args.input)
    except (InvalidOperation, ValueError) as error:
        parser.error(f"invalid CSV: {error}")
    result = centroids(points, args.voxel_m)
    report = {"input_points": len(points), "output_points": len(result), "voxel_m": str(args.voxel_m)}
    args.out_dir.mkdir(parents=True, exist_ok=True)
    write_ply(args.out_dir / "downsampled.ply", result)
    write_preview(args.out_dir / "voxel-cloud.svg", points, result)
    (args.out_dir / "report.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report))


if __name__ == "__main__":
    main()
