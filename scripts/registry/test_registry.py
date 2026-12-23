#!/usr/bin/env python3
"""Pure-stdlib unit tests for scripts/registry/."""
from __future__ import annotations

import base64
import hashlib
import io
import json
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _spec_lib as sl
import build_index
import verify_registry


def _encode_point(pt: tuple[int, int, int, int]) -> bytes:
    zi = pow(pt[2], sl._P - 2, sl._P)
    x = (pt[0] * zi) % sl._P
    y = (pt[1] * zi) % sl._P
    out = bytearray(y.to_bytes(32, "little"))
    out[31] |= (x & 1) << 7
    return bytes(out)


def _ephemeral_ed25519_keypair(seed_byte: int) -> tuple[bytes, bytes, str, str]:
    """Generate a deterministic test-only Ed25519 keypair in memory (never a real release key)."""
    seed = bytes([seed_byte]) * 32
    h = hashlib.sha512(seed).digest()
    a = int.from_bytes(h[:32], "little")
    a &= (1 << 254) - 8
    a |= 1 << 254
    pub = _encode_point(sl._mul(a, sl._G))
    kid = sl.compute_key_id(pub)
    pub_b64 = base64.b64encode(pub).decode("ascii")
    return seed, pub, kid, pub_b64


def _ed25519_sign(seed: bytes, pub: bytes, msg: bytes) -> bytes:
    h = hashlib.sha512(seed).digest()
    a = int.from_bytes(h[:32], "little")
    a &= (1 << 254) - 8
    a |= 1 << 254
    prefix = h[32:]
    r = sl._sha512_modq(prefix + msg)
    r_bytes = _encode_point(sl._mul(r, sl._G))
    k = sl._sha512_modq(r_bytes + pub + msg)
    s = (r + k * a) % sl._Q
    return r_bytes + s.to_bytes(32, "little")


def _build_signed_rhplugin(
    *,
    plugin_id: str,
    version: str,
    seed: bytes,
    pub: bytes,
    kid: str,
    pub_b64: str,
    signed_at: str = "2026-12-23T20:00:00Z",
) -> bytes:
    manifest: dict[str, Any] = {
        "apiVersion": 2,
        "entrypoint": "plugin.wasm",
        "id": plugin_id,
        "kind": "wasm",
        "name": f"Test {plugin_id}",
        "permissions": ["voice.state", "channel.read"],
        "platforms": ["server", "desktop"],
        "version": version,
    }
    manifest_bytes = sl.dump_json(manifest).encode("utf-8")
    wasm_bytes = b"\x00asm\x01\x00\x00\x00"
    hashes: dict[str, Any] = {
        "algorithm": "sha256",
        "files": {
            "manifest.json": {
                "sha256": hashlib.sha256(manifest_bytes).hexdigest(),
                "size": len(manifest_bytes),
            },
            "plugin.wasm": {
                "sha256": hashlib.sha256(wasm_bytes).hexdigest(),
                "size": len(wasm_bytes),
            },
        },
        "schemaVersion": 1,
    }
    hashes_bytes = sl.dump_json(hashes).encode("utf-8")
    msg = sl.signing_message(manifest, hashes, kid, signed_at)
    sig_raw = _ed25519_sign(seed, pub, msg)
    sig_doc = {
        "algorithm": "ed25519",
        "keyId": kid,
        "publicKey": pub_b64,
        "schemaVersion": 1,
        "signature": base64.b64encode(sig_raw).decode("ascii"),
        "signedAt": signed_at,
    }
    sig_bytes = sl.dump_json(sig_doc).encode("utf-8")

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_STORED) as zf:
        for name, data in sorted(
            [
                ("hashes.json", hashes_bytes),
                ("manifest.json", manifest_bytes),
                ("plugin.wasm", wasm_bytes),
                ("signature.json", sig_bytes),
            ]
        ):
            zi = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
            zi.create_system = 3
            zi.external_attr = 0o100644 << 16
            zf.writestr(zi, data)
    return buf.getvalue()


class RegistryExternalReleasesTest(unittest.TestCase):
    def setUp(self) -> None:
        self.schemas = sl.load_schemas()
        self.seed, self.pub, self.kid, self.pub_b64 = _ephemeral_ed25519_keypair(0x42)
        _, self.revoked_pub, self.revoked_kid, self.revoked_pub_b64 = _ephemeral_ed25519_keypair(0x99)
        self.trusted = {self.kid: self.pub}
        self.revoked = frozenset({self.revoked_kid})

    def _base_entry(self, **overrides: Any) -> dict[str, Any]:
        entry: dict[str, Any] = {
            "apiVersion": 2,
            "downloadUrl": (
                "https://github.com/RushHush/rushhush-plugins/releases/download/"
                "v0.1.0/rushhush.screenshare-0.1.0.rhplugin"
            ),
            "id": "rushhush.screenshare",
            "keyId": self.kid,
            "kind": "sidecar",
            "name": "Screen Share",
            "platforms": ["desktop"],
            "sha256": "a" * 64,
            "size": 12345,
            "targets": ["windows-x86_64", "linux-x86_64"],
            "version": "0.1.0",
        }
        entry.update(overrides)
        return entry

    def _write_temp_registry(
        self,
        root: Path,
        *,
        releases: dict[str, Any] | str,
        official_keys: list[dict[str, Any]] | None = None,
        revoked_keys: list[Any] | None = None,
    ) -> tuple[Path, Path, Path]:
        keys_dir = root / "keys"
        packages_dir = root / "packages"
        releases_path = root / "releases.json"
        keys_dir.mkdir(parents=True, exist_ok=True)
        packages_dir.mkdir(parents=True, exist_ok=True)

        if official_keys is None:
            official_keys = [
                {
                    "keyId": self.kid,
                    "name": "Test Official Key",
                    "publicKey": self.pub_b64,
                    "status": "active",
                }
            ]
        (keys_dir / "official.json").write_text(
            json.dumps({"schemaVersion": 1, "keys": official_keys}),
            encoding="utf-8",
        )
        (keys_dir / "revoked.json").write_text(
            json.dumps({"schemaVersion": 1, "revoked": revoked_keys or []}),
            encoding="utf-8",
        )
        if isinstance(releases, str):
            releases_path.write_text(releases, encoding="utf-8")
        else:
            releases_path.write_text(json.dumps(releases), encoding="utf-8")
        return keys_dir, packages_dir, releases_path

    def test_valid_empty_releases(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            keys_dir, packages_dir, releases_path = self._write_temp_registry(
                Path(tmp),
                releases={"schemaVersion": 1, "releases": []},
            )
            idx = build_index.build_index_obj(
                updated_at="2026-12-23T20:00:00Z",
                packages_dir=packages_dir,
                keys_dir=keys_dir,
                releases_path=releases_path,
            )
            self.assertEqual(idx["plugins"], [])
            self.assertEqual(len(idx["signingKeys"]), 1)

    def test_valid_external_releases_and_deterministic_build(self) -> None:
        sidecar = self._base_entry(
            targets=["windows-x86_64", "linux-x86_64"],
            permissions=["voice.state", "channel.read"],
            publishedAt="2026-12-23T20:00:00Z",
        )
        wasm_v2 = {
            "apiVersion": 2,
            "downloadUrl": (
                "https://github.com/RushHush/rushhush-plugins/releases/download/"
                "v1.0.0/rushhush.demo-1.0.0.rhplugin"
            ),
            "id": "rushhush.demo",
            "keyId": self.kid,
            "kind": "wasm",
            "name": "Demo Wasm",
            "platforms": ["server", "desktop"],
            "sha256": "b" * 64,
            "size": 4096,
            "version": "1.0.0",
        }
        wasm_pre = dict(
            wasm_v2,
            version="1.0.0-alpha.1",
            downloadUrl=(
                "https://github.com/RushHush/rushhush-plugins/releases/download/"
                "v1.0.0-alpha.1/rushhush.demo-1.0.0-alpha.1.rhplugin"
            ),
        )
        web_ext = {
            "apiVersion": 2,
            "downloadUrl": (
                "https://github.com/RushHush/rushhush-plugins/releases/download/"
                "rushhush.ui-v0.2.0/rushhush.ui-0.2.0.rhplugin"
            ),
            "id": "rushhush.ui",
            "keyId": self.kid,
            "kind": "web-extension",
            "name": "Demo UI",
            "platforms": ["desktop"],
            "sha256": "c" * 64,
            "size": 2048,
            "version": "0.2.0",
        }

        with tempfile.TemporaryDirectory() as tmp:
            keys_dir, packages_dir, releases_path = self._write_temp_registry(
                Path(tmp),
                releases={"schemaVersion": 1, "releases": [wasm_v2, sidecar, web_ext, wasm_pre]},
            )
            idx1 = build_index.build_index_obj(
                updated_at="2026-12-23T20:00:00Z",
                packages_dir=packages_dir,
                keys_dir=keys_dir,
                releases_path=releases_path,
            )
            idx2 = build_index.build_index_obj(
                existing_index=idx1,
                packages_dir=packages_dir,
                keys_dir=keys_dir,
                releases_path=releases_path,
            )
            self.assertEqual(sl.dump_json(idx1), sl.dump_json(idx2))
            self.assertEqual(idx2["updatedAt"], "2026-12-23T20:00:00Z")
            self.assertEqual(
                [(p["id"], p["version"]) for p in idx1["plugins"]],
                [
                    ("rushhush.demo", "1.0.0-alpha.1"),
                    ("rushhush.demo", "1.0.0"),
                    ("rushhush.screenshare", "0.1.0"),
                    ("rushhush.ui", "0.2.0"),
                ],
            )
            ss = idx1["plugins"][2]
            self.assertEqual(ss["targets"], ["linux-x86_64", "windows-x86_64"])
            self.assertEqual(ss["permissions"], ["channel.read", "voice.state"])
            errs = verify_registry.check_index_semantics(
                idx1, trusted_keys=self.trusted, revoked_keys=self.revoked
            )
            self.assertEqual(errs, [])

    def test_merge_local_package_and_external_release(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            ext = self._base_entry()
            keys_dir, packages_dir, releases_path = self._write_temp_registry(
                Path(tmp),
                releases={"schemaVersion": 1, "releases": [ext]},
            )
            pkg_bytes = _build_signed_rhplugin(
                plugin_id="rushhush.local",
                version="0.3.0",
                seed=self.seed,
                pub=self.pub,
                kid=self.kid,
                pub_b64=self.pub_b64,
            )
            pkg_dir = packages_dir / "rushhush.local" / "0.3.0"
            pkg_dir.mkdir(parents=True)
            (pkg_dir / "rushhush.local-0.3.0.rhplugin").write_bytes(pkg_bytes)

            idx = build_index.build_index_obj(
                updated_at="2026-12-23T20:00:00Z",
                packages_dir=packages_dir,
                keys_dir=keys_dir,
                releases_path=releases_path,
            )
            self.assertEqual(
                [(p["id"], p["version"]) for p in idx["plugins"]],
                [("rushhush.local", "0.3.0"), ("rushhush.screenshare", "0.1.0")],
            )
            self.assertEqual(
                idx["plugins"][0]["downloadUrl"],
                "packages/rushhush.local/0.3.0/rushhush.local-0.3.0.rhplugin",
            )
            self.assertEqual(idx["plugins"][0]["sha256"], hashlib.sha256(pkg_bytes).hexdigest())
            self.assertEqual(idx["plugins"][1]["downloadUrl"], ext["downloadUrl"])

    def test_invalid_download_urls(self) -> None:
        bad_urls = [
            "http://github.com/RushHush/rushhush-plugins/releases/download/v0.1.0/a-0.1.0.rhplugin",
            "https://github.com/OtherOrg/rushhush-plugins/releases/download/v0.1.0/a-0.1.0.rhplugin",
            "https://github.com/RushHush/other-repo/releases/download/v0.1.0/a-0.1.0.rhplugin",
            "https://github.com/RushHush/rushhush-plugins/releases/download/v0.1.0/../evil/a.rhplugin",
            "https://github.com/RushHush/rushhush-plugins/releases/download/v0.1.0/a-0.1.0.zip",
            "https://github.com/RushHush/rushhush-plugins/releases/download/v0.1.0/a-0.1.0.rhplugin?x=1",
            "https://github.com/RushHush/rushhush-plugins/releases/download/v0.1.0/a-0.1.0.rhplugin#frag",
            "https://github.com/RushHush/rushhush-plugins/releases/download/v0.1.0/a%2f..%2fb.rhplugin",
            "https://github.com/RushHush/rushhush-plugins/releases/download/v0.1.0/sub/a.rhplugin",
            "javascript:alert(1)",
            "file:///etc/passwd",
            "//evil.example/a.rhplugin",
            "packages/wrong.id/0.1.0/wrong.id-0.1.0.rhplugin",
        ]
        for bad in bad_urls:
            with self.subTest(url=bad):
                with self.assertRaises(sl.SpecError):
                    build_index.validate_download_url(
                        bad, entry_id="rushhush.screenshare", entry_version="0.1.0"
                    )

    def test_local_url_in_releases_requires_matching_file_and_digest(self) -> None:
        local_url = "packages/rushhush.local/0.1.0/rushhush.local-0.1.0.rhplugin"
        entry = self._base_entry(
            id="rushhush.local",
            kind="wasm",
            downloadUrl=local_url,
        )
        del entry["targets"]
        with tempfile.TemporaryDirectory() as tmp:
            keys_dir, packages_dir, releases_path = self._write_temp_registry(
                Path(tmp),
                releases={"schemaVersion": 1, "releases": [entry]},
            )
            with self.assertRaisesRegex(sl.SpecError, "does not exist"):
                build_index.load_releases_file(
                    releases_path,
                    self.schemas,
                    trusted_keys=self.trusted,
                    revoked_keys=self.revoked,
                    packages_dir=packages_dir,
                )

            target = packages_dir / "rushhush.local" / "0.1.0" / "rushhush.local-0.1.0.rhplugin"
            target.parent.mkdir(parents=True)
            target.write_bytes(b"different-content")
            with self.assertRaisesRegex(sl.SpecError, "digest mismatch"):
                build_index.load_releases_file(
                    releases_path,
                    self.schemas,
                    trusted_keys=self.trusted,
                    revoked_keys=self.revoked,
                    packages_dir=packages_dir,
                )

    def test_invalid_keys_rejected(self) -> None:
        _, _, unknown_kid, _ = _ephemeral_ed25519_keypair(0x55)
        for label, bad_kid, pattern in [
            ("spec_test_key", sl.SPEC_TEST_KEY_ID, "forbidden"),
            ("revoked_key", self.revoked_kid, "revoked"),
            ("unknown_key", unknown_kid, "active official keys"),
        ]:
            with self.subTest(case=label):
                entry = self._base_entry(keyId=bad_kid)
                with self.assertRaisesRegex(sl.SpecError, pattern):
                    build_index.validate_plugin_entry(
                        entry,
                        self.schemas,
                        trusted_keys=self.trusted,
                        revoked_keys=self.revoked,
                    )

    def test_invalid_fields_and_semantics(self) -> None:
        cases: list[tuple[str, dict[str, Any]]] = [
            ("uppercase_sha256", self._base_entry(sha256="A" * 64)),
            ("short_sha256", self._base_entry(sha256="a" * 63)),
            ("zero_size", self._base_entry(size=0)),
            ("bool_size", self._base_entry(size=True)),
            ("oversized", self._base_entry(size=sl.MAX_PACKAGE_BYTES + 1)),
            ("bad_semver_prefix", self._base_entry(version="v0.1.0")),
            ("bad_semver_leading_zero", self._base_entry(version="01.0.0")),
            ("extra_property", self._base_entry(extraField="nope")),
            ("sidecar_missing_targets", {k: v for k, v in self._base_entry().items() if k != "targets"}),
            ("wasm_with_targets", self._base_entry(kind="wasm")),
            (
                "web_ext_wrong_platform",
                {
                    k: v
                    for k, v in self._base_entry(kind="web-extension", platforms=["server"]).items()
                    if k != "targets"
                },
            ),
            (
                "web_ext_multi_platform",
                {
                    k: v
                    for k, v in self._base_entry(
                        kind="web-extension", platforms=["desktop", "server"]
                    ).items()
                    if k != "targets"
                },
            ),
        ]
        for label, entry in cases:
            with self.subTest(case=label):
                with self.assertRaises(sl.SpecError):
                    build_index.validate_plugin_entry(
                        entry,
                        self.schemas,
                        trusted_keys=self.trusted,
                        revoked_keys=self.revoked,
                    )

    def test_invalid_top_level_releases_json(self) -> None:
        bad_docs: list[dict[str, Any] | str] = [
            {"schemaVersion": 2, "releases": []},
            {"schemaVersion": True, "releases": []},
            {"releases": []},
            {"schemaVersion": 1, "releases": [], "extra": 1},
            {"schemaVersion": 1, "releases": {}},
            '{"schemaVersion": 1, "releases": [], "releases": []}',
            '{"schemaVersion": 1.0, "releases": []}',
            '\ufeff{"schemaVersion": 1, "releases": []}',
        ]
        for doc in bad_docs:
            with self.subTest(doc=doc):
                with tempfile.TemporaryDirectory() as tmp:
                    keys_dir, packages_dir, releases_path = self._write_temp_registry(
                        Path(tmp),
                        releases=doc,
                    )
                    with self.assertRaises(sl.SpecError):
                        build_index.load_releases_file(
                            releases_path,
                            self.schemas,
                            trusted_keys=self.trusted,
                            revoked_keys=self.revoked,
                            packages_dir=packages_dir,
                        )

    def test_duplicate_id_version_rejected(self) -> None:
        e1 = self._base_entry()
        e2 = self._base_entry(sha256="d" * 64)
        with tempfile.TemporaryDirectory() as tmp:
            keys_dir, packages_dir, releases_path = self._write_temp_registry(
                Path(tmp),
                releases={"schemaVersion": 1, "releases": [e1, e2]},
            )
            with self.assertRaisesRegex(sl.SpecError, "duplicate"):
                build_index.load_releases_file(
                    releases_path,
                    self.schemas,
                    trusted_keys=self.trusted,
                    revoked_keys=self.revoked,
                    packages_dir=packages_dir,
                )

    def test_duplicate_between_local_package_and_releases_rejected(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            ext = self._base_entry(id="rushhush.dup", version="0.3.0", kind="wasm")
            del ext["targets"]
            keys_dir, packages_dir, releases_path = self._write_temp_registry(
                Path(tmp),
                releases={"schemaVersion": 1, "releases": [ext]},
            )
            pkg_bytes = _build_signed_rhplugin(
                plugin_id="rushhush.dup",
                version="0.3.0",
                seed=self.seed,
                pub=self.pub,
                kid=self.kid,
                pub_b64=self.pub_b64,
            )
            pkg_dir = packages_dir / "rushhush.dup" / "0.3.0"
            pkg_dir.mkdir(parents=True)
            (pkg_dir / "rushhush.dup-0.3.0.rhplugin").write_bytes(pkg_bytes)
            with self.assertRaisesRegex(sl.SpecError, "duplicate"):
                build_index.build_index_obj(
                    updated_at="2026-12-23T20:00:00Z",
                    packages_dir=packages_dir,
                    keys_dir=keys_dir,
                    releases_path=releases_path,
                )

    def test_immutability_enforced_and_yanked_allowed(self) -> None:
        published = self._base_entry()
        yanked = self._base_entry(yanked=True)
        build_index.check_immutability([published], [yanked])

        for field, value in [
            ("sha256", "e" * 64),
            ("size", 99999),
            (
                "downloadUrl",
                "https://github.com/RushHush/rushhush-plugins/releases/download/"
                "v0.1.0/other-0.1.0.rhplugin",
            ),
            ("targets", ["windows-x86_64"]),
        ]:
            with self.subTest(field=field):
                mutated = self._base_entry(**{field: value})
                with self.assertRaisesRegex(sl.SpecError, "immutability violation"):
                    build_index.check_immutability([published], [mutated])

    def test_live_repo_registry_passes_verify(self) -> None:
        self.assertEqual(verify_registry.main(), 0)


if __name__ == "__main__":
    unittest.main()
