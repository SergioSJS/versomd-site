// The download page's data, read once per build: the releases from the
// GitHub API, or, when that fails (offline, rate limit, GitHub down), the
// committed copy in src/data/releases.json — the build never fails because
// GitHub is unreachable. `npm run releases:refresh` updates the copy.
//
// Environment, all optional:
//   GITHUB_TOKEN             sent with the request (the anonymous limit is
//                            60 an hour per address; build machines share theirs)
//   VERSO_RELEASES_OFFLINE=1 skip the fetch, use the copy
//   VERSO_RELEASES_URL       another address to fetch (a test of the fallback)
import fallback from "../data/releases.json";
import { API_URL, fetchReleases, type Asset, type Release, type Releases } from "./releases-data.mjs";

export type { Asset, Release, Releases };

// The build runs on Node; the site has no @types/node, so this is the one
// piece of it used here.
declare const process: { env: Record<string, string | undefined> };

export interface LoadedReleases {
  data: Releases;
  /** Where the data came from in this build. */
  source: "github" | "fallback";
}

let loading: Promise<LoadedReleases> | undefined;

export function loadReleases(): Promise<LoadedReleases> {
  loading ??= (async () => {
    const env = process.env;
    if (env.VERSO_RELEASES_OFFLINE === "1") {
      console.log("[releases] VERSO_RELEASES_OFFLINE=1: using src/data/releases.json");
      return { data: fallback as unknown as Releases, source: "fallback" };
    }
    try {
      const data = await fetchReleases({ url: env.VERSO_RELEASES_URL || API_URL, token: env.GITHUB_TOKEN });
      console.log(`[releases] from the GitHub API: production ${data.stable?.tag ?? "none"}, test ${data.test?.tag ?? "none"}`);
      return { data, source: "github" };
    } catch (err) {
      const why = err instanceof Error ? err.message : String(err);
      console.warn(`[releases] GitHub API unreachable (${why}); using src/data/releases.json (checked ${fallback.checkedAt})`);
      return { data: fallback as unknown as Releases, source: "fallback" };
    }
  })();
  return loading;
}

export { APP_KINDS, CLI_KINDS, SERVER_KINDS, classify } from "./releases-kinds.mjs";
export type { AppKind, CliKind, ServerKind, FileKind, Classified } from "./releases-kinds.mjs";

/** A file's size as GitHub shows it (1 MB = 1024 × 1024 bytes). */
export function formatSize(bytes: number, locale: string): string {
  const units = ["B", "KB", "MB", "GB"];
  let n = bytes;
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  const digits = i >= 2 && n < 100 ? 1 : 0;
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n)} ${units[i]}`;
}

export function formatDate(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso));
}
