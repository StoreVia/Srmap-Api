import { iosReleasesApiUrl } from "@/config/apps";

interface ReleaseAsset {
  name: string;
  state: string;
  browser_download_url: string;
}

interface Release {
  draft: boolean;
  prerelease: boolean;
  published_at: string;
  assets: ReleaseAsset[];
}

const CACHE_TIME = 5 * 60 * 1000;
let latestIpaUrl: string | null = null;
let checkedAt = 0;
let pending: Promise<void> | null = null;

async function refreshLatestIpaUrl(): Promise<void> {
  try {
    const res = await fetch(iosReleasesApiUrl, { headers: { Accept: "application/vnd.github+json" }, cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!res.ok) return;
    const releases: Release[] = await res.json();
    const ipas = releases
      .filter((release) => !release.draft && !release.prerelease)
      .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))
      .flatMap((release) => release.assets)
      .filter((asset) => asset.state === "uploaded" && asset.name.toLowerCase().endsWith(".ipa"));
    latestIpaUrl = ipas[0]?.browser_download_url ?? null;
    checkedAt = Date.now();
  } catch {}
}

export async function getLatestIpaUrl(): Promise<string | null> {
  if (Date.now() - checkedAt >= CACHE_TIME) {
    pending ??= refreshLatestIpaUrl().finally(() => { pending = null; });
    await pending;
  }
  return latestIpaUrl;
}