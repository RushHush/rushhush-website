#!/usr/bin/env python3
"""Scan public/plugins/packages/, releases.json, and keys/ to generate public/plugins/index.json."""
from __future__ import annotations

import argparse
import hashlib
import re
import sys
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _spec_lib as sl

_RELEASE_SEGMENT_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._+-]*\Z")
_SHA256_RE = re.compile(r"^[0-9a-f]{64}\Z")
_IMMUTABLE_FIELDS = (
    "apiVersion",
    "downloadUrl",
    "keyId",
    "kind",
    "platforms",
    "sha256",
    "size",
    "targets",
)


def validate_download_url(url: str, *, entry_id: str, entry_version: str) -> str:
    """Validate that downloadUrl is an official GitHub Release asset or matching local package path.

    Returns "external" or "local".
    """
    if not isinstance(url, str) or not url:
        raise sl.SpecError("downloadUrl must be a non-empty string")
    if any(ch.isspace() for ch in url) or "\\" in url or "?" in url or "#" in url or "%" in url:
        raise sl.SpecError(f"downloadUrl contains forbidden characters: {url!r}")

    if url.startswith(sl.OFFICIAL_RELEASE_URL_PREFIX):
        tail = url[len(sl.OFFICIAL_RELEASE_URL_PREFIX) :]
        parts = tail.split("/")
        if len(parts) != 2:
            raise sl.SpecError(
                f"external release downloadUrl must be "
                f"{sl.OFFICIAL_RELEASE_URL_PREFIX}<tag>/<asset>.rhplugin, got {url!r}"
            )
        tag, asset = parts
        if not _RELEASE_SEGMENT_RE.search(tag) or ".." in tag:
            raise sl.SpecError(f"external release downloadUrl has invalid tag segment: {tag!r}")
        if not _RELEASE_SEGMENT_RE.search(asset) or ".." in asset or not asset.endswith(".rhplugin"):
            raise sl.SpecError(f"external release downloadUrl has invalid asset filename: {asset!r}")
        return "external"

    expected_local = f"packages/{entry_id}/{entry_version}/{entry_id}-{entry_version}.rhplugin"
    if url == expected_local and ".." not in entry_id and ".." not in entry_version:
        return "local"

    raise sl.SpecError(
        f"downloadUrl must start with {sl.OFFICIAL_RELEASE_URL_PREFIX!r} "
        f"or equal {expected_local!r}, got {url!r}"
    )


def _normalize_entry(entry: dict[str, Any]) -> dict[str, Any]:
    out = dict(entry)
    out["platforms"] = list(entry["platforms"])
    if "targets" in entry:
        out["targets"] = sorted(entry["targets"])
    if "permissions" in entry:
        out["permissions"] = sorted(entry["permissions"])
    return out


def validate_plugin_entry(
    entry: Any,
    schemas: dict[str, dict[str, Any]],
    *,
    trusted_keys: dict[str, bytes],
    revoked_keys: frozenset[str],
    label: str = "entry",
) -> dict[str, Any]:
    """Validate a registry pluginEntry against schema, URL allowlist, key trust, and semantics."""
    if not isinstance(entry, dict):
        raise sl.SpecError(f"{label}: must be a JSON object")

    root_schema = schemas["registry-index"]
    entry_schema = root_schema["$defs"]["pluginEntry"]
    errs = sl.validate(entry, entry_schema, root_schema, label)
    if errs:
        raise sl.SpecError(f"{label}: schema invalid: {'; '.join(errs[:5])}")

    if type(entry["apiVersion"]) is not int or entry["apiVersion"] not in (1, 2):
        raise sl.SpecError(f"{label}: apiVersion must be integer 1 or 2")
    if type(entry["size"]) is not int or not (1 <= entry["size"] <= sl.MAX_PACKAGE_BYTES):
        raise sl.SpecError(f"{label}: size must be an integer in [1, {sl.MAX_PACKAGE_BYTES}]")
    if not _SHA256_RE.search(entry["sha256"]):
        raise sl.SpecError(f"{label}: sha256 must be 64 lowercase hex characters")

    try:
        sl.parse_semver(entry["version"])
        for opt_ver in ("minDesktopVersion", "minServerVersion"):
            if opt_ver in entry:
                sl.parse_semver(entry[opt_ver])
    except ValueError as exc:
        raise sl.SpecError(f"{label}: {exc}") from exc

    kid = entry["keyId"]
    if kid == sl.SPEC_TEST_KEY_ID:
        raise sl.SpecError(f"{label}: spec fixture test key {kid} is forbidden")
    if kid in revoked_keys:
        raise sl.SpecError(f"{label}: keyId {kid} is revoked")
    if kid not in trusted_keys:
        raise sl.SpecError(f"{label}: keyId {kid} is not in active official keys")

    if entry["kind"] == "web-extension" and entry["platforms"] != ["desktop"]:
        raise sl.SpecError(f"{label}: web-extension must target desktop only")
    if entry["kind"] == "sidecar" and not entry.get("targets"):
        raise sl.SpecError(f"{label}: sidecar entries must list targets")
    if entry["kind"] != "sidecar" and "targets" in entry:
        raise sl.SpecError(f"{label}: targets only valid for sidecar")

    validate_download_url(entry["downloadUrl"], entry_id=entry["id"], entry_version=entry["version"])
    return _normalize_entry(entry)


def _check_unique_versions(entries: list[dict[str, Any]], label: str) -> None:
    seen: set[tuple[str, str]] = set()
    for i, entry in enumerate(entries):
        key = (entry["id"], entry["version"])
        if key in seen:
            raise sl.SpecError(f"{label}[{i}]: duplicate (id, version) {key}")
        seen.add(key)


def _canonical_immutable_value(entry: dict[str, Any], field: str) -> Any:
    val = entry.get(field)
    if field in ("platforms", "targets") and isinstance(val, list):
        return sorted(val)
    return val


def check_immutability(
    existing_plugins: list[dict[str, Any]],
    new_plugins: list[dict[str, Any]],
) -> None:
    """Reject mutations to immutable fields of any already-published (id, version)."""
    new_by_key = {(p["id"], p["version"]): p for p in new_plugins}
    for old in existing_plugins:
        key = (old["id"], old["version"])
        if key not in new_by_key:
            continue
        cur = new_by_key[key]
        for field in _IMMUTABLE_FIELDS:
            if _canonical_immutable_value(old, field) != _canonical_immutable_value(cur, field):
                raise sl.SpecError(
                    f"immutability violation for {key[0]}@{key[1]}: field {field!r} cannot change "
                    f"(publish a new SemVer patch and mark the old version yanked: true)"
                )


def load_releases_file(
    releases_path: Path,
    schemas: dict[str, dict[str, Any]],
    *,
    trusted_keys: dict[str, bytes],
    revoked_keys: frozenset[str],
    packages_dir: Path | None = None,
    required: bool = True,
) -> list[dict[str, Any]]:
    """Load and strictly validate public/plugins/releases.json."""
    if not releases_path.is_file():
        if required:
            raise sl.SpecError(f"missing {releases_path}")
        return []

    doc = sl.load_json(releases_path)
    if not isinstance(doc, dict):
        raise sl.SpecError("releases.json must be a JSON object")
    extra_keys = sorted(set(doc.keys()) - {"schemaVersion", "releases"})
    if extra_keys:
        raise sl.SpecError(f"releases.json contains unsupported top-level keys: {extra_keys}")
    if type(doc.get("schemaVersion")) is not int or doc.get("schemaVersion") != 1:
        raise sl.SpecError("releases.json must have schemaVersion: 1")
    raw_releases = doc.get("releases")
    if not isinstance(raw_releases, list):
        raise sl.SpecError("releases.json must contain a 'releases' array")
    if len(raw_releases) > sl.MAX_ENTRIES:
        raise sl.SpecError(f"releases.json exceeds maximum entry count ({sl.MAX_ENTRIES})")

    entries: list[dict[str, Any]] = []
    for idx, raw_entry in enumerate(raw_releases):
        label = f"releases[{idx}]"
        entry = validate_plugin_entry(
            raw_entry,
            schemas,
            trusted_keys=trusted_keys,
            revoked_keys=revoked_keys,
            label=label,
        )
        kind = validate_download_url(
            entry["downloadUrl"],
            entry_id=entry["id"],
            entry_version=entry["version"],
        )
        if kind == "local" and packages_dir is not None:
            rel_under_packages = entry["downloadUrl"][len("packages/") :]
            pkg_path = packages_dir / rel_under_packages
            if not pkg_path.is_file():
                raise sl.SpecError(f"{label}: local package file does not exist: {entry['downloadUrl']!r}")
            raw_bytes = pkg_path.read_bytes()
            actual_size = len(raw_bytes)
            actual_sha = hashlib.sha256(raw_bytes).hexdigest()
            if actual_size != entry["size"] or actual_sha != entry["sha256"]:
                raise sl.SpecError(
                    f"{label}: local package digest mismatch for {entry['downloadUrl']!r} "
                    f"(expected size={entry['size']} sha256={entry['sha256']}, "
                    f"got size={actual_size} sha256={actual_sha})"
                )
        entries.append(entry)

    _check_unique_versions(entries, "releases")
    return entries


def scan_packages(
    packages_dir: Path,
    schemas: dict[str, dict[str, Any]],
    trusted_keys: dict[str, bytes],
    revoked_keys: frozenset[str],
) -> list[dict[str, Any]]:
    entries: list[dict[str, Any]] = []
    if not packages_dir.is_dir():
        return entries

    for pkg_path in sorted(packages_dir.rglob("*.rhplugin")):
        rel = pkg_path.relative_to(packages_dir)
        parts = rel.parts
        if len(parts) != 3:
            raise sl.SpecError(
                f"package path must be public/plugins/packages/<id>/<version>/<id>-<version>.rhplugin, "
                f"got {rel.as_posix()}"
            )
        dir_id, dir_ver, filename = parts
        expected_name = f"{dir_id}-{dir_ver}.rhplugin"
        if filename != expected_name:
            raise sl.SpecError(f"package filename mismatch: expected {expected_name!r}, got {filename!r}")
        sl.parse_semver(dir_ver)

        res = sl.verify_package(
            pkg_path.read_bytes(),
            schemas,
            trusted_keys=trusted_keys,
            revoked_keys=revoked_keys,
            dev_mode=False,
        )
        raw = res["rawManifest"]
        nm = res["manifest"]
        if nm["id"] != dir_id or nm["version"] != dir_ver:
            raise sl.SpecError(
                f"package {rel.as_posix()} path does not match manifest ({nm['id']}, {nm['version']})"
            )

        entry: dict[str, Any] = {
            "apiVersion": res["apiVersion"],
            "downloadUrl": f"packages/{rel.as_posix()}",
            "id": nm["id"],
            "keyId": res["keyId"],
            "kind": nm["kind"],
            "name": nm["name"],
            "platforms": list(nm["platforms"]),
            "sha256": res["sha256"],
            "size": res["size"],
            "version": nm["version"],
        }
        if nm["kind"] == "sidecar":
            entry["targets"] = sorted(nm["entrypoints"].keys())
        if res["signedAt"]:
            entry["publishedAt"] = res["signedAt"]
        for opt_key in ("description", "license", "homepage", "minDesktopVersion", "minServerVersion"):
            if raw.get(opt_key):
                entry[opt_key] = raw[opt_key]
        if raw.get("permissions"):
            entry["permissions"] = sorted(raw["permissions"])
        author = raw.get("author")
        if isinstance(author, dict) and author.get("name"):
            entry["author"] = author["name"]
        elif isinstance(author, str) and author:
            entry["author"] = author

        entries.append(
            validate_plugin_entry(
                entry,
                schemas,
                trusted_keys=trusted_keys,
                revoked_keys=revoked_keys,
                label=f"packages/{rel.as_posix()}",
            )
        )

    entries.sort(key=lambda e: (e["id"], sl.parse_semver(e["version"])))
    return entries


def build_index_obj(
    *,
    updated_at: str | None = None,
    existing_index: dict[str, Any] | None = None,
    packages_dir: Path = sl.PACKAGES_DIR,
    keys_dir: Path = sl.KEYS_DIR,
    releases_path: Path | None = sl.RELEASES_PATH,
    schema_dir: Path = sl.SCHEMA_DIR,
    require_releases: bool = True,
) -> dict[str, Any]:
    schemas = sl.load_schemas(schema_dir)
    trusted, revoked, signing_keys = sl.load_key_files(keys_dir)
    local_plugins = scan_packages(packages_dir, schemas, trusted, revoked)
    release_plugins: list[dict[str, Any]] = []
    if releases_path is not None:
        release_plugins = load_releases_file(
            releases_path,
            schemas,
            trusted_keys=trusted,
            revoked_keys=revoked,
            packages_dir=packages_dir,
            required=require_releases,
        )

    plugins = local_plugins + release_plugins
    _check_unique_versions(plugins, "plugins")
    plugins.sort(key=lambda e: (e["id"], sl.parse_semver(e["version"])))

    if existing_index is not None and isinstance(existing_index.get("plugins"), list):
        check_immutability(existing_index["plugins"], plugins)

    chosen_updated_at = updated_at
    if chosen_updated_at is None:
        if (
            existing_index is not None
            and existing_index.get("signingKeys", []) == signing_keys
            and existing_index.get("plugins", []) == plugins
            and isinstance(existing_index.get("updatedAt"), str)
        ):
            chosen_updated_at = existing_index["updatedAt"]
        else:
            chosen_updated_at = sl.utc_now_rfc3339()

    index_obj: dict[str, Any] = {
        "homepage": sl.REGISTRY_HOMEPAGE,
        "plugins": plugins,
        "registryName": sl.REGISTRY_NAME,
        "schemaVersion": 1,
        "signingKeys": signing_keys,
        "updatedAt": chosen_updated_at,
    }
    errs = sl.validate(index_obj, schemas["registry-index"], schemas["registry-index"])
    if errs:
        raise sl.SpecError(f"generated index.json failed schema validation: {'; '.join(errs[:5])}")
    return index_obj


def main() -> int:
    parser = argparse.ArgumentParser(description="Build public/plugins/index.json for rushhush.github.io.")
    parser.add_argument("--output", type=Path, default=sl.INDEX_PATH, help="Output index.json path.")
    parser.add_argument("--releases", type=Path, default=sl.RELEASES_PATH, help="Path to releases.json manifest.")
    parser.add_argument("--updated-at", help="Explicit UTC timestamp YYYY-MM-DDTHH:MM:SSZ.")
    parser.add_argument("--check", action="store_true", help="Verify existing index.json matches generated output.")
    args = parser.parse_args()

    existing: dict[str, Any] | None = None
    if args.output.is_file():
        existing = sl.load_json(args.output)

    try:
        index_obj = build_index_obj(
            updated_at=args.updated_at,
            existing_index=existing,
            releases_path=args.releases,
        )
        rendered = sl.dump_json(index_obj)
    except Exception as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 1

    if args.check:
        if not args.output.is_file():
            print(f"error: {args.output} does not exist", file=sys.stderr)
            return 1
        current = args.output.read_bytes().decode("utf-8")
        if current != rendered:
            print(
                f"error: {args.output} is out of date; run `python scripts/registry/build_index.py`",
                file=sys.stderr,
            )
            return 1
        print(f"index.json is up to date ({len(index_obj['plugins'])} plugins, {len(index_obj['signingKeys'])} keys)")
        return 0

    args.output.write_bytes(rendered.encode("utf-8"))
    print(f"wrote {args.output} ({len(index_obj['plugins'])} plugins, {len(index_obj['signingKeys'])} keys)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
