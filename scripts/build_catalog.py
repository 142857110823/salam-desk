#!/usr/bin/env python3
"""Build the public storefront catalog and middle-page previews.

The script never copies or moves the source PDFs. It writes only covers and
three middle-page preview images, plus a public catalog JSON with no local
paths. Which books may be published is controlled by
`content/catalog-curation.json`, so the same PDF folder can be re-scanned
without leaking excluded titles into the public bundle.

Usage:
  python scripts/build_catalog.py --root "F:\\3.网盘"
  python scripts/build_catalog.py --root "F:\\3.网盘" --only "各科药方" --force
  python scripts/build_catalog.py --root "F:\\3.网盘" --fresh
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path

import fitz  # PyMuPDF
from PIL import Image

DEFAULT_ROOT = Path(r"F:\3.网盘")
DEFAULT_CURATION = Path("content/catalog-curation.json")
PUBLIC_CATALOG = Path("app/src/data/catalog.json")
PUBLIC_PREVIEW_DIR = Path("app/public/catalog")
SOURCE_MANIFEST = Path("content/catalog-source.json")

SKIP_DIRS = {"BaiduNetdisk", "node_modules", ".git"}
CLEAN_PATTERNS = [
    r"^\s*\d+\s*[、.\-]\s*",
    r"\(1\)$",
    r"（1）$",
    r"无水印$",
    r"\s+",
]


def clean_title(filename: str) -> str:
    title = Path(filename).stem
    title = re.sub(r"\.(pdf|PDF)$", "", title)
    for pattern in CLEAN_PATTERNS:
        title = re.sub(pattern, " ", title)
    title = re.sub(r"^[\s_\-]+|[\s_\-]+$", "", title)
    return title or Path(filename).stem


def stable_id(rel_path: str) -> str:
    return hashlib.sha1(rel_path.encode("utf-8")).hexdigest()[:12]


def middle_pages(page_count: int) -> list[int]:
    """1-based middle three pages.

    89 -> 44,45,46; 88 -> 44,45,46; 87 -> 43,44,45.
    """
    if page_count <= 0:
        return []
    start = max(1, min(page_count - 2, page_count // 2))
    return [page for page in range(start, start + 3) if page <= page_count]


def render_webp(doc: fitz.Document, page_number: int, out_path: Path, width: int, quality: int) -> None:
    page = doc[page_number - 1]
    zoom = max(1.0, width / max(page.rect.width, 1))
    pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), alpha=False)
    image = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    if image.width > width:
        ratio = width / image.width
        image = image.resize((width, max(1, int(image.height * ratio))), Image.LANCZOS)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    image.save(out_path, "WEBP", quality=quality, method=4)


def load_json(path: Path) -> dict:
    if not path.exists():
        return {}
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return {}


def match_any(text: str, needles: list[str]) -> bool:
    return any(needle and needle in text for needle in needles)


def apply_override(item: dict, override: dict) -> None:
    if "titleZh" in override:
        item["title"]["zh"] = override["titleZh"]
    if "titleAr" in override:
        item["title"]["ar"] = override["titleAr"]
    if "titleEn" in override:
        item["title"]["en"] = override["titleEn"]
    if "descAr" in override:
        item["desc"]["ar"] = override["descAr"]
    if "descEn" in override:
        item["desc"]["en"] = override["descEn"]
    if "contentFlags" in override:
        item["contentFlags"].update(override["contentFlags"])
    for key in ("priceSar", "categoryKey"):
        if key in override:
            item[key] = override[key]


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, default=DEFAULT_ROOT)
    parser.add_argument("--curation", type=Path, default=DEFAULT_CURATION)
    parser.add_argument("--only", type=str, default=None)
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--fresh", action="store_true", help="rebuild instead of merging existing catalog")
    parser.add_argument("--width", type=int, default=720)
    parser.add_argument("--quality", type=int, default=62)
    args = parser.parse_args()

    root = args.root.resolve()
    if not root.exists():
        print(f"root not found: {root}", file=sys.stderr)
        return 2

    curation = load_json(args.curation)
    default_price = float(curation.get("defaultPriceSar", 4.9))
    currency = curation.get("currency", "SAR")
    categories = curation.get("categories", {})
    item_overrides: dict[str, dict] = curation.get("items", {})
    excludes: list[dict] = curation.get("exclude", [])
    bundles: list[dict] = curation.get("bundles", [])
    checkout_urls: dict[str, str] = curation.get("checkoutUrls", {})
    fallback_category = curation.get("fallbackCategory", "classics")
    category_by_top_dir: dict[str, str] = curation.get("categoryByTopDir", {})
    category_copy: dict[str, dict] = curation.get("categoryCopy", {})
    content_flags_by_category: dict[str, dict] = curation.get("contentFlagsByCategory", {})

    PUBLIC_PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_CATALOG.parent.mkdir(parents=True, exist_ok=True)
    SOURCE_MANIFEST.parent.mkdir(parents=True, exist_ok=True)

    existing: dict[str, dict] = {}
    if PUBLIC_CATALOG.exists() and not args.fresh:
        existing = {item["id"]: item for item in load_json(PUBLIC_CATALOG).get("items", [])}

    pdfs: list[Path] = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [name for name in dirnames if name not in SKIP_DIRS]
        for filename in filenames:
            if filename.lower().endswith(".pdf"):
                pdfs.append(Path(dirpath) / filename)
    pdfs.sort(key=lambda item: str(item).lower())

    if args.only:
        pdfs = [path for path in pdfs if args.only.lower() in str(path).lower()]

    items: dict[str, dict] = {}
    source_records: list[dict] = []
    errors: list[dict] = []

    for index, pdf_path in enumerate(pdfs, start=1):
        rel_path = str(pdf_path.relative_to(root))
        top_dir = rel_path.split(os.sep)[0]
        initial_category = category_by_top_dir.get(top_dir, fallback_category)
        initial_flags = content_flags_by_category.get(
            initial_category,
            {
                "religiousClear": True,
                "politicalClear": True,
                "alcoholPorkClear": True,
                "sexualClear": True,
            },
        )
        item_id = stable_id(rel_path)
        title_zh = clean_title(pdf_path.name)
        item = {
            "id": item_id,
            "kind": "book",
            "status": "published",
            "title": {"zh": title_zh, "ar": "", "en": ""},
            "desc": {"ar": "", "en": ""},
            "categoryKey": initial_category,
            "pageCount": 0,
            "previewPages": [],
            "cover": "",
            "previews": [],
            "priceSar": round(default_price, 2),
            "currency": currency,
            "language": "zh",
            "format": "PDF",
            "memberIds": [],
            "bundleId": None,
            "checkoutUrl": "",
            "contentFlags": dict(initial_flags),
        }

        for override_key, override in item_overrides.items():
            if override_key in title_zh or override_key in rel_path:
                apply_override(item, override)
                break

        category_copy_for_item = category_copy.get(item["categoryKey"], {})
        if not item["desc"]["ar"] and category_copy_for_item.get("descAr"):
            item["desc"]["ar"] = category_copy_for_item["descAr"]
        if not item["desc"]["en"] and category_copy_for_item.get("descEn"):
            item["desc"]["en"] = category_copy_for_item["descEn"]

        for checkout_key, checkout_url in checkout_urls.items():
            if (checkout_key in title_zh or checkout_key in rel_path) and checkout_url:
                item["checkoutUrl"] = checkout_url
                break

        excluded = None
        for rule in excludes:
            if match_any(rel_path, rule.get("match", [])):
                excluded = rule
                break
        if excluded:
            item["status"] = "excluded"
            item["excludeReason"] = excluded.get("reason", "")
            stale_dir = PUBLIC_PREVIEW_DIR / item_id
            if stale_dir.exists():
                shutil.rmtree(stale_dir)

        if item["status"] != "excluded":
            try:
                doc = fitz.open(pdf_path)
                page_count = doc.page_count
                pages = middle_pages(page_count)
                preview_dir = PUBLIC_PREVIEW_DIR / item_id
                preview_files: list[str] = []
                if args.force and preview_dir.exists():
                    keep = {f"page-{page}.webp" for page in pages}
                    for stale in preview_dir.glob("page-*.webp"):
                        if stale.name not in keep:
                            stale.unlink()
                for page_number in pages:
                    out_path = preview_dir / f"page-{page_number}.webp"
                    if args.force or not out_path.exists():
                        render_webp(doc, page_number, out_path, args.width, args.quality)
                    preview_files.append(f"catalog/{item_id}/page-{page_number}.webp")
                cover_path = preview_dir / "cover.webp"
                if args.force or not cover_path.exists():
                    render_webp(doc, 1, cover_path, max(360, args.width // 2), 75)
                doc.close()
                item["pageCount"] = page_count
                item["previewPages"] = pages
                item["previews"] = preview_files
                item["cover"] = f"catalog/{item_id}/cover.webp"
                print(f"[{index}/{len(pdfs)}] {page_count}p -> {pages} | {rel_path}")
            except Exception as exc:  # encrypted or damaged PDFs
                item["status"] = "error"
                item["excludeReason"] = str(exc)
                stale_dir = PUBLIC_PREVIEW_DIR / item_id
                if stale_dir.exists():
                    shutil.rmtree(stale_dir)
                errors.append({"path": rel_path, "error": str(exc)})
                print(f"[{index}/{len(pdfs)}] ERROR {rel_path}: {exc}", file=sys.stderr)

        items[item_id] = item
        source_records.append(
            {
                "id": item_id,
                "sourcePath": rel_path,
                "sourceSizeMb": round(pdf_path.stat().st_size / 1024 / 1024, 2),
                "status": item["status"],
                "excludeReason": item.get("excludeReason", ""),
            }
        )

    bundle_items: list[dict] = []
    for bundle in bundles:
        member_ids: list[str] = []
        for member_key in bundle.get("members", []):
            for item in items.values():
                if member_key and member_key in item["title"]["zh"]:
                    if item["status"] in {"published", "bundle-member"} and item["id"] not in member_ids:
                        member_ids.append(item["id"])
        if not member_ids:
            print(f"bundle skipped (no members): {bundle.get('titleZh', '')}", file=sys.stderr)
            continue
        for member_id in member_ids:
            items[member_id]["status"] = "bundle-member"
            items[member_id]["bundleId"] = bundle["id"]
        first = items[member_ids[0]]
        bundle_category = bundle.get("categoryKey", fallback_category)
        bundle_flags = content_flags_by_category.get(
            bundle_category,
            {
                "religiousClear": True,
                "politicalClear": True,
                "alcoholPorkClear": True,
                "sexualClear": True,
            },
        )
        bundle_items.append(
            {
                "id": bundle["id"],
                "kind": "bundle",
                "status": "published",
                "title": {
                    "zh": bundle.get("titleZh", ""),
                    "ar": bundle.get("titleAr", ""),
                    "en": bundle.get("titleEn", ""),
                },
                "desc": {"ar": bundle.get("descAr", ""), "en": bundle.get("descEn", "")},
                "categoryKey": bundle_category,
                "pageCount": sum(items[member_id]["pageCount"] for member_id in member_ids),
                "previewPages": first["previewPages"],
                "cover": first["cover"],
                "previews": first["previews"],
                "priceSar": round(float(bundle.get("priceSar", default_price)), 2),
                "currency": currency,
                "language": "zh",
                "format": "PDF",
                "memberIds": member_ids,
                "bundleId": None,
                "checkoutUrl": bundle.get("checkoutUrl", ""),
                "contentFlags": dict(bundle_flags),
            }
        )

    public_items = [
        *[item for item in items.values() if item["status"] == "bundle-member"],
        *[item for item in items.values() if item["status"] == "published"],
        *bundle_items,
    ]
    for item in public_items:
        category_key = item.get("categoryKey", fallback_category)
        category = categories.get(category_key, {})
        item["category"] = {
            "key": category_key,
            "zh": category.get("zh", category_key),
            "ar": category.get("ar", category_key),
            "en": category.get("en", category_key),
        }

    merged: dict[str, dict] = {}
    if not args.fresh:
        merged.update(existing)
    for item in items.values():
        if item["status"] not in {"published", "bundle-member"}:
            merged.pop(item["id"], None)
    merged.update({item["id"]: item for item in public_items})
    ordered = sorted(
        merged.values(),
        key=lambda item: (item.get("category", {}).get("key", ""), item.get("title", {}).get("zh", "")),
    )
    public = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "currency": currency,
        "defaultPriceSar": round(default_price, 2),
        "total": len(ordered),
        "items": ordered,
    }
    PUBLIC_CATALOG.write_text(json.dumps(public, ensure_ascii=False, indent=2), encoding="utf-8")

    existing_sources = {}
    if SOURCE_MANIFEST.exists() and not args.fresh:
        existing_sources = {
            item["id"]: item for item in load_json(SOURCE_MANIFEST).get("items", [])
        }
    merged_sources = {**existing_sources, **{item["id"]: item for item in source_records}}
    SOURCE_MANIFEST.write_text(
        json.dumps(
            {
                "generatedAt": datetime.now(timezone.utc).isoformat(),
                "errors": errors,
                "items": sorted(merged_sources.values(), key=lambda item: item["sourcePath"]),
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    published = sum(1 for item in ordered if item["status"] == "published")
    print(f"done: {len(pdfs)} scanned, {published} published, {len(errors)} errors")
    print(f"catalog: {PUBLIC_CATALOG}")
    print(f"previews: {PUBLIC_PREVIEW_DIR}")
    print(f"source manifest: {SOURCE_MANIFEST}")
    return 0 if not errors else 1


if __name__ == "__main__":
    raise SystemExit(main())
