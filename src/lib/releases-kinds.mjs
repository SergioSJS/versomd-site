// What a release's file is for, by its name as the product's release
// workflow writes it (scripts/release-page.mjs `releaseFiles` there):
// `Verso-<v>-…` or, for a test release, `Verso-Beta-<v>-…`; the command line
// as `verso-cli-<v>-…`; UniVerso as `universo-<v>-…`.
//
// Plain JavaScript with JSDoc, like releases-data.mjs, so the node test
// (scripts/releases.test.mjs) runs it with no build step. The page reads it
// through src/lib/releases.ts.

/** The app, a Mac or a Linux machine of either processor kind: the file name says which. */
export const APP_KINDS = /** @type {const} */ ([
  "mac",
  "macIntel",
  "windows",
  "appImage",
  "appImageArm",
  "deb",
  "debArm",
  "rpm",
  "rpmArm",
  "android",
  "ios",
]);
export const CLI_KINDS = /** @type {const} */ (["cliMac", "cliMacIntel", "cliWindows", "cliLinux", "cliLinuxArm"]);
export const SERVER_KINDS = /** @type {const} */ (["serverDebX64", "serverDebArm", "serverRpmX64", "serverRpmArm", "serverTarX64", "serverTarArm"]);

/** @typedef {(typeof APP_KINDS)[number]} AppKind */
/** @typedef {(typeof CLI_KINDS)[number]} CliKind */
/** @typedef {(typeof SERVER_KINDS)[number]} ServerKind */
/** @typedef {AppKind | CliKind | ServerKind} FileKind */

/** @type {[FileKind, RegExp][]} */
export const PATTERNS = [
  ["mac", /^Verso(-Beta)?-.+-macos-arm64\.zip$/],
  ["macIntel", /^Verso(-Beta)?-.+-macos-x64\.zip$/],
  ["windows", /^Verso(-Beta)?-.+-windows-x64-setup\.exe$/],
  ["appImage", /^Verso(-Beta)?-.+-linux-x86_64\.AppImage$/],
  ["appImageArm", /^Verso(-Beta)?-.+-linux-aarch64\.AppImage$/],
  ["deb", /^Verso(-Beta)?-.+-linux-amd64\.deb$/],
  ["debArm", /^Verso(-Beta)?-.+-linux-arm64\.deb$/],
  ["rpm", /^Verso(-Beta)?-.+-linux-x86_64\.rpm$/],
  ["rpmArm", /^Verso(-Beta)?-.+-linux-aarch64\.rpm$/],
  ["android", /^Verso(-Beta)?-.+-android-arm64\.apk$/],
  ["ios", /^Verso(-Beta)?-.+-ios\.ipa$/],
  ["cliMac", /^verso-cli-.+-macos-arm64\.tar\.gz$/],
  ["cliMacIntel", /^verso-cli-.+-macos-x64\.tar\.gz$/],
  ["cliWindows", /^verso-cli-.+-windows-x64\.zip$/],
  ["cliLinux", /^verso-cli-.+-linux-x86_64\.tar\.gz$/],
  ["cliLinuxArm", /^verso-cli-.+-linux-aarch64\.tar\.gz$/],
  ["serverDebX64", /^universo-.+-amd64\.deb$/],
  ["serverDebArm", /^universo-.+-arm64\.deb$/],
  ["serverRpmX64", /^universo-.+-x86_64\.rpm$/],
  ["serverRpmArm", /^universo-.+-aarch64\.rpm$/],
  ["serverTarX64", /^universo-.+-x86_64\.tar\.gz$/],
  ["serverTarArm", /^universo-.+-aarch64\.tar\.gz$/],
];

/**
 * @typedef {{ name: string; size: number; url: string }} Asset
 * @typedef {{
 *   files: Partial<Record<FileKind, Asset>>;
 *   sums?: Asset;
 *   sumsSig?: Asset;
 *   sigs: Asset[];
 *   other: Asset[];
 * }} Classified
 */

/**
 * Sorts a release's files: each one a pattern names, the signed checksums
 * list (`verso-<v>-SHA256SUMS`) and its signature, each file's own `.sig`
 * (releases up to the bridge carry them), and, in `other`, anything the
 * patterns do not name: listed, never dropped.
 * @param {{ assets: Asset[] }} release
 * @returns {Classified}
 */
export function classify(release) {
  /** @type {Classified} */
  const out = { files: {}, sigs: [], other: [] };
  for (const a of release.assets) {
    if (/-SHA256SUMS$/.test(a.name)) out.sums = a;
    else if (/-SHA256SUMS\.sig$/.test(a.name)) out.sumsSig = a;
    else if (/\.sig$/.test(a.name)) out.sigs.push(a);
    else {
      const kind = PATTERNS.find(([, re]) => re.test(a.name))?.[0];
      if (kind && !out.files[kind]) out.files[kind] = a;
      else out.other.push(a);
    }
  }
  return out;
}
