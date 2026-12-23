#!/usr/bin/env python3
"""Validate RushHush official plugin registry under public/plugins/."""
from __future__ import annotations

import sys
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _spec_lib as sl
import build_index


def check_index_semantics(
    index: dict[str, Any],
    *,
    trusted_keys: dict[str, bytes] | None = None,
    revoked_keys: frozenset[str] | None = None,
) -> list[str]:
    errs: list[str] = []
    seen: set[tuple[str, str]] = set()
    for i, p in enumerate(index["plugins"]):
        key = (p["id"], p["version"])
        if key in seen:
            errs.append(f"plugins[{i}]: duplicate (id, version) {key}")
        seen.add(key)
        if p["kind"] == "web-extension" and p["platforms"] != ["desktop"]:
            errs.append(f"plugins[{i}]: web-extension must target desktop only")
        if p["kind"] == "sidecar" and "targets" not in p:
            errs.append(f"plugins[{i}]: sidecar entries must list targets")
        if p["kind"] != "sidecar" and "targets" in p:
            errs.append(f"plugins[{i}]: targets only valid for sidecar")
        try:
            build_index.validate_download_url(p["downloadUrl"], entry_id=p["id"], entry_version=p["version"])
        except sl.SpecError as exc:
            errs.append(f"plugins[{i}]: {exc}")
        kid = p.get("keyId")
        if kid == sl.SPEC_TEST_KEY_ID:
            errs.append(f"plugins[{i}]: spec fixture test key {kid} is forbidden")
        if revoked_keys is not None and kid in revoked_keys:
            errs.append(f"plugins[{i}]: keyId {kid} is revoked")
        if trusted_keys is not None and kid not in trusted_keys:
            errs.append(f"plugins[{i}]: keyId {kid} is not in active official keys")
    return errs


def main() -> int:
    try:
        schemas = sl.load_schemas()
        trusted, revoked, signing_keys = sl.load_key_files(sl.KEYS_DIR)

        releases = build_index.load_releases_file(
            sl.RELEASES_PATH,
            schemas,
            trusted_keys=trusted,
            revoked_keys=revoked,
            packages_dir=sl.PACKAGES_DIR,
            required=True,
        )

        if not sl.INDEX_PATH.is_file():
            raise sl.SpecError("missing public/plugins/index.json; run `python scripts/registry/build_index.py`")
        existing = sl.load_json(sl.INDEX_PATH)
        schema_errs = sl.validate(existing, schemas["registry-index"], schemas["registry-index"])
        if schema_errs:
            raise sl.SpecError(f"index.json schema invalid: {'; '.join(schema_errs[:5])}")
        sem_errs = check_index_semantics(existing, trusted_keys=trusted, revoked_keys=revoked)
        if sem_errs:
            raise sl.SpecError(f"index.json semantic invalid: {'; '.join(sem_errs[:5])}")

        regenerated = build_index.build_index_obj(existing_index=existing)
        expected_bytes = sl.dump_json(regenerated).encode("utf-8")
        actual_bytes = sl.INDEX_PATH.read_bytes()
        if actual_bytes != expected_bytes:
            raise sl.SpecError(
                "public/plugins/index.json does not match build_index.py output; "
                "run `python scripts/registry/build_index.py`"
            )

        print(
            "OK: "
            f"schemas={len(schemas)}, "
            f"active_keys={len(trusted)}, "
            f"revoked_keys={len(revoked)}, "
            f"signing_keys={len(signing_keys)}, "
            f"external_releases={len(releases)}, "
            f"published_plugins={len(regenerated['plugins'])}"
        )
        return 0
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
