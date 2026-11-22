// Tests of how the download page recognises a release's files
// (src/lib/releases-kinds.mjs): `node --test scripts/releases.test.mjs`,
// also run by `npm run check`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { APP_KINDS, CLI_KINDS, SERVER_KINDS, classify } from "../src/lib/releases-kinds.mjs";

// The asset names of v0.9.0-beta.4 as the product's release workflow wrote them.
const V = "0.9.0-beta.4";
const NAMES = [
  `Verso-Beta-${V}-macos-arm64.zip`,
  `Verso-Beta-${V}-macos-x64.zip`,
  `Verso-Beta-${V}-windows-x64-setup.exe`,
  `Verso-Beta-${V}-linux-x86_64.AppImage`,
  `Verso-Beta-${V}-linux-aarch64.AppImage`,
  `Verso-Beta-${V}-linux-amd64.deb`,
  `Verso-Beta-${V}-linux-arm64.deb`,
  `Verso-Beta-${V}-linux-x86_64.rpm`,
  `Verso-Beta-${V}-linux-aarch64.rpm`,
  `Verso-Beta-${V}-android-arm64.apk`,
  `Verso-Beta-${V}-ios.ipa`,
  `verso-cli-${V}-linux-aarch64.tar.gz`,
  `verso-cli-${V}-linux-x86_64.tar.gz`,
  `verso-cli-${V}-macos-arm64.tar.gz`,
  `verso-cli-${V}-macos-x64.tar.gz`,
  `verso-cli-${V}-windows-x64.zip`,
  `universo-${V}-aarch64.rpm`,
  `universo-${V}-aarch64.tar.gz`,
  `universo-${V}-amd64.deb`,
  `universo-${V}-arm64.deb`,
  `universo-${V}-x86_64.rpm`,
  `universo-${V}-x86_64.tar.gz`,
];
const EXPECTED = {
  mac: NAMES[0],
  macIntel: NAMES[1],
  windows: NAMES[2],
  appImage: NAMES[3],
  appImageArm: NAMES[4],
  deb: NAMES[5],
  debArm: NAMES[6],
  rpm: NAMES[7],
  rpmArm: NAMES[8],
  android: NAMES[9],
  ios: NAMES[10],
  cliLinuxArm: NAMES[11],
  cliLinux: NAMES[12],
  cliMac: NAMES[13],
  cliMacIntel: NAMES[14],
  cliWindows: NAMES[15],
  serverRpmArm: NAMES[16],
  serverTarArm: NAMES[17],
  serverDebX64: NAMES[18],
  serverDebArm: NAMES[19],
  serverRpmX64: NAMES[20],
  serverTarX64: NAMES[21],
};

const asset = (name) => ({ name, size: 1, url: `https://example.invalid/${name}` });
const release = (names) => ({ assets: names.map(asset) });

test("every file of beta.4 is a named download, none left in 'other'", () => {
  const c = classify(release(NAMES));
  assert.deepEqual(c.other, []);
  for (const [kind, name] of Object.entries(EXPECTED)) assert.equal(c.files[kind]?.name, name, kind);
  assert.equal(Object.keys(c.files).length, NAMES.length);
});

test("every kind the page lists has a pattern, and the other way round", () => {
  const c = classify(release(NAMES));
  const kinds = [...APP_KINDS, ...CLI_KINDS, ...SERVER_KINDS];
  assert.deepEqual(new Set(kinds), new Set(Object.keys(EXPECTED)));
  for (const kind of kinds) assert.ok(c.files[kind], kind);
});

test("a production release (no -Beta) is recognised the same way", () => {
  const names = NAMES.map((n) => n.replace("Verso-Beta-", "Verso-").replaceAll(V, "0.9.0"));
  const c = classify(release(names));
  assert.deepEqual(c.other, []);
  assert.equal(c.files.macIntel?.name, "Verso-0.9.0-macos-x64.zip");
  assert.equal(c.files.appImageArm?.name, "Verso-0.9.0-linux-aarch64.AppImage");
  assert.equal(c.files.debArm?.name, "Verso-0.9.0-linux-arm64.deb");
  assert.equal(c.files.rpmArm?.name, "Verso-0.9.0-linux-aarch64.rpm");
});

test("the two processors never swap files", () => {
  const c = classify(release(NAMES));
  assert.match(c.files.mac.name, /macos-arm64/);
  assert.match(c.files.macIntel.name, /macos-x64/);
  assert.match(c.files.appImage.name, /x86_64/);
  assert.match(c.files.appImageArm.name, /aarch64/);
  assert.match(c.files.cliLinuxArm.name, /linux-aarch64/);
  assert.match(c.files.cliMacIntel.name, /macos-x64/);
});

test("checksums, signatures and unknown files are kept apart, never dropped", () => {
  const extra = [`verso-${V}-SHA256SUMS`, `verso-${V}-SHA256SUMS.sig`, `Verso-Beta-${V}-macos-x64.zip.sig`, `Verso-Beta-${V}-freebsd-x64.tar.gz`];
  const c = classify(release([...NAMES, ...extra]));
  assert.equal(c.sums?.name, extra[0]);
  assert.equal(c.sumsSig?.name, extra[1]);
  assert.deepEqual(c.sigs.map((a) => a.name), [extra[2]]);
  assert.deepEqual(c.other.map((a) => a.name), [extra[3]]);
});

test("the committed fallback copy classifies with nothing in 'other'", async () => {
  const { readFile } = await import("node:fs/promises");
  const data = JSON.parse(await readFile(new URL("../src/data/releases.json", import.meta.url), "utf8"));
  for (const r of [data.stable, data.test].filter(Boolean)) {
    assert.deepEqual(classify(r).other, [], r.tag);
  }
});
