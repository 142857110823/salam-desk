import argparse
import json
import os
import re
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor

import requests

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE = os.path.join(ROOT, "content", "catalog-source.json")
MANIFEST = os.path.join(ROOT, "content", "download-manifest.json")
KEY_FILE = os.path.join(ROOT, "_tmp", "anondrop_key.txt")
LOG = os.path.join(ROOT, "_tmp", "anondrop_upload.log")
DUP_GROUPS = os.path.join(ROOT, "_tmp", "duplicate_groups.json")
PDF_ROOT = r"F:\3.网盘"
BASE = "https://anondrop.net"
CHUNK = 8 * 1024 * 1024
LOCK = threading.Lock()


def log(msg):
    line = time.strftime("%Y-%m-%d %H:%M:%S ") + msg
    with LOCK:
        print(line, flush=True)
        with open(LOG, "a", encoding="utf-8") as f:
            f.write(line + "\n")


def load_manifest():
    if os.path.exists(MANIFEST):
        with open(MANIFEST, encoding="utf-8") as f:
            return json.load(f)
    return {"generatedAt": "", "host": "anondrop", "files": {}}


def save_manifest(data):
    data["generatedAt"] = time.strftime("%Y-%m-%dT%H:%M:%S%z")
    tmp = f"{MANIFEST}.{os.getpid()}.{threading.get_ident()}.tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    for attempt in range(6):
        try:
            os.replace(tmp, MANIFEST)
            return
        except PermissionError:
            time.sleep(0.25 * (attempt + 1))
    os.replace(tmp, MANIFEST)


def session_get(url, params, timeout=120):
    last = None
    for attempt in range(4):
        try:
            r = requests.get(url, params=params, timeout=timeout)
            if r.status_code == 429:
                wait = 30 * (attempt + 1)
                log(f"429 {url} wait {wait}s")
                time.sleep(wait)
                continue
            r.raise_for_status()
            return r
        except Exception as exc:  # noqa: BLE001
            last = exc
            time.sleep(5 * (attempt + 1))
    raise RuntimeError(f"GET failed {url}: {last}")


def parse_link(text, name):
    match = re.search(r"href='([^']+)'", text)
    if not match:
        raise RuntimeError(f"no link in response: {text[:200]}")
    page = match.group(1)
    return {"url": f"{page}/{name}?download=true", "page": page}


def direct_upload(key, item, path, name):
    with open(path, "rb") as f:
        r = requests.post(
            f"{BASE}/upload",
            params={"key": key},
            files={"file": (name, f, "application/pdf")},
            timeout=1800,
        )
    if r.status_code == 413:
        raise RuntimeError("direct upload rejected with 413")
    r.raise_for_status()
    return parse_link(r.text, name)


def upload_one(key, item, direct_max):
    book_id = item["id"]
    rel = item["sourcePath"]
    path = os.path.join(PDF_ROOT, rel)
    size = os.path.getsize(path)
    name = f"{book_id}.pdf"

    if size <= direct_max:
        try:
            result = direct_upload(key, item, path, name)
            result.update({"bytes": size, "sourcePath": rel})
            return result
        except Exception as exc:  # noqa: BLE001
            log(f"direct failed {book_id}: {exc}; falling back to chunks")

    init = session_get(f"{BASE}/initiateupload", {"key": key, "filename": name})
    session_hash = init.text.strip()
    if not session_hash:
        raise RuntimeError("no session hash")

    sent = 0
    with open(path, "rb") as f:
        while True:
            block = f.read(CHUNK)
            if not block:
                break
            last = None
            for attempt in range(5):
                try:
                    r = requests.post(
                        f"{BASE}/uploadchunk",
                        params={"session_hash": session_hash},
                        files={"file": ("blob", block, "application/octet-stream")},
                        timeout=600,
                    )
                    if r.status_code == 429:
                        time.sleep(30 * (attempt + 1))
                        continue
                    r.raise_for_status()
                    last = None
                    break
                except Exception as exc:  # noqa: BLE001
                    last = exc
                    time.sleep(3 * (attempt + 1))
            if last is not None:
                raise RuntimeError(f"chunk failed at {sent}: {last}")
            sent += len(block)

    end = session_get(f"{BASE}/endupload", {"session_hash": session_hash}, timeout=600)
    result = parse_link(end.text, name)
    result.update({"bytes": size, "sourcePath": rel})
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--limit", type=int, default=0)
    parser.add_argument("--workers", type=int, default=1)
    parser.add_argument("--only", default="")
    parser.add_argument("--direct-max-mb", type=float, default=8)
    args = parser.parse_args()

    with open(KEY_FILE, encoding="utf-8") as f:
        key = f.read().strip()
    with open(SOURCE, encoding="utf-8") as f:
        source = json.load(f)

    items = [
        x
        for x in source["items"]
        if x.get("status") in ("published", "bundle-member") and x.get("sourcePath")
    ]
    manifest = load_manifest()
    done = manifest["files"]

    group_of = {}
    if os.path.exists(DUP_GROUPS):
        with open(DUP_GROUPS, encoding="utf-8") as f:
            for group in json.load(f):
                for book_id in group:
                    group_of[book_id] = group

    pending = [x for x in items if x["id"] not in done]
    pending.sort(key=lambda x: x.get("sourceSizeMb", 0))
    if args.only:
        pending = [x for x in pending if x["id"] == args.only]
    if args.limit:
        pending = pending[: args.limit]

    log(f"start pending={len(pending)} done={len(done)} workers={args.workers}")
    total_bytes = sum(os.path.getsize(os.path.join(PDF_ROOT, x["sourcePath"])) for x in pending)
    log(f"pending size {total_bytes / 1024 ** 3:.2f} GB")

    started = time.time()
    finished = 0

    def work(item):
        nonlocal finished
        reuse = None
        with LOCK:
            for other in group_of.get(item["id"], []):
                if other != item["id"] and other in done:
                    reuse = other
                    break
        if reuse:
            with LOCK:
                done[item["id"]] = {**done[reuse], "duplicateOf": reuse}
                save_manifest(manifest)
                finished += 1
                elapsed = time.time() - started
                rate = finished / elapsed * 3600 if elapsed else 0
                message = (
                    f"dup {item['id']} -> {reuse} "
                    f"{item.get('sourceSizeMb', 0):.1f}MB {finished}/{len(pending)} {rate:.0f}/h"
                )
            log(message)
            return

        log(f"start {item['id']} {item.get('sourceSizeMb', 0):.1f}MB")
        try:
            result = upload_one(key, item, args.direct_max_mb * 1024 * 1024)
            with LOCK:
                done[item["id"]] = result
                save_manifest(manifest)
                finished += 1
                elapsed = time.time() - started
                rate = finished / elapsed * 3600 if elapsed else 0
                message = f"ok {item['id']} {result['bytes'] / 1024 ** 2:.1f}MB {finished}/{len(pending)} {rate:.0f}/h"
            log(message)
        except Exception as exc:  # noqa: BLE001
            log(f"FAIL {item['id']} {item['sourcePath']}: {exc}")

    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        list(pool.map(work, pending))

    log(f"finished ok={finished} total_done={len(done)} elapsed={(time.time() - started) / 60:.1f}min")


if __name__ == "__main__":
    sys.exit(main())
