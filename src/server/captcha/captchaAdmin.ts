import { isIP } from "node:net";
import { useMongo } from "@/lib/database/useMongo";

type CaptchaSettings = {
  _id: "settings";
  enabled: boolean;
  updatedAt?: Date;
  updatedBy?: string;
};

type CaptchaIpRecord = {
  _id: string;
  ip: string;
  requests: number;
  deniedRequests: number;
  blocked: boolean;
  blockedAt?: Date;
  blockedBy?: string;
  firstRequestedAt: Date;
  lastRequestedAt: Date;
};

type CaptchaDocument = {
  _id: string;
  enabled?: boolean;
  updatedAt?: Date;
  updatedBy?: string;
  ip?: string;
  requests?: number;
  deniedRequests?: number;
  blocked?: boolean;
  blockedAt?: Date;
  blockedBy?: string;
  firstRequestedAt?: Date;
  lastRequestedAt?: Date;
  solved?: number;
  lastSolvedAt?: Date;
};

type PendingCaptchaIpRecord = {
  ip: string;
  requests: number;
  deniedRequests: number;
  firstRequestedAt: Date;
  lastRequestedAt: Date;
};

const CAPTCHA_CACHE_TTL_MS = 5 * 60 * 1000;

const globalForCaptcha = globalThis as unknown as {
  captchaSettingsCache?: { value: CaptchaSettings; expiresAt: number };
  captchaIpCache?: Map<string, CaptchaIpRecord | null>;
  captchaIpLookupCache?: Map<string, Promise<CaptchaIpRecord | null>>;
  captchaPendingIps?: Map<string, PendingCaptchaIpRecord>;
  captchaFlushTimer?: ReturnType<typeof setInterval>;
};

globalForCaptcha.captchaSettingsCache ??= undefined;
globalForCaptcha.captchaIpCache ??= new Map();
globalForCaptcha.captchaIpLookupCache ??= new Map();
globalForCaptcha.captchaPendingIps ??= new Map();

async function getCollection() {
  return (await useMongo()).db("college_db").collection<CaptchaDocument>("captcha");
}

async function getSettings() {
  const settingsCache = globalForCaptcha.captchaSettingsCache;
  if (settingsCache && settingsCache.expiresAt > Date.now()) {
    return settingsCache.value;
  }

  const collection = await getCollection();
  await collection.updateOne(
    { _id: "settings" },
    { $setOnInsert: { enabled: true } },
    { upsert: true },
  );
  const settings = await collection.findOne({ _id: "settings" });
  const value = { _id: "settings", enabled: settings?.enabled !== false } as CaptchaSettings;
  globalForCaptcha.captchaSettingsCache = {
    value,
    expiresAt: Date.now() + CAPTCHA_CACHE_TTL_MS,
  };
  return value;
}

async function getCachedIpRecord(ip: string): Promise<CaptchaIpRecord | null> {
  if (globalForCaptcha.captchaIpCache?.has(ip)) {
    return globalForCaptcha.captchaIpCache.get(ip) ?? null;
  }

  let lookup = globalForCaptcha.captchaIpLookupCache?.get(ip);
  if (!lookup) {
    lookup = (async () => {
      const collection = await getCollection();
      const record = await collection.findOne({ _id: ip });
      if (!record) {
        globalForCaptcha.captchaIpCache?.set(ip, null);
        return null;
      }
      const ipRecord = {
        _id: record._id,
        ip: record.ip ?? ip,
        requests: record.requests ?? 0,
        deniedRequests: record.deniedRequests ?? 0,
        blocked: record.blocked ?? false,
        blockedAt: record.blockedAt,
        blockedBy: record.blockedBy,
        firstRequestedAt: record.firstRequestedAt ?? record.lastRequestedAt ?? new Date(0),
        lastRequestedAt: record.lastRequestedAt ?? record.firstRequestedAt ?? new Date(0),
      } as CaptchaIpRecord;
      globalForCaptcha.captchaIpCache?.set(ip, ipRecord);
      return ipRecord;
    })();
    globalForCaptcha.captchaIpLookupCache?.set(ip, lookup);
  }

  const record = await lookup;
  globalForCaptcha.captchaIpLookupCache?.delete(ip);
  return record;
}

function startCaptchaFlushTimer() {
  if (globalForCaptcha.captchaFlushTimer) return;
  globalForCaptcha.captchaFlushTimer = setInterval(() => {
    void flushCaptchaStats();
  }, CAPTCHA_CACHE_TTL_MS);
  globalForCaptcha.captchaFlushTimer.unref?.();
}

export async function flushCaptchaStats() {
  const pending = globalForCaptcha.captchaPendingIps;
  if (!pending || pending.size === 0) return;

  const snapshot = new Map(pending);
  pending.clear();

  try {
    const collection = await getCollection();
    await collection.bulkWrite(
      Array.from(snapshot.values()).map((record) => ({
        updateOne: {
          filter: { _id: record.ip },
          update: {
            $inc: {
              requests: record.requests,
              deniedRequests: record.deniedRequests,
            },
            $set: {
              ip: record.ip,
              lastRequestedAt: record.lastRequestedAt,
            },
            $setOnInsert: {
              firstRequestedAt: record.firstRequestedAt,
              blocked: false,
            },
          },
          upsert: true,
        },
      })),
    );
  } catch (error) {
    console.error("[Captcha Stats] Bulk update failed:", error);
    for (const [ip, record] of snapshot) {
      const existing = pending.get(ip);
      pending.set(ip, existing ? {
        ...existing,
        requests: existing.requests + record.requests,
        deniedRequests: existing.deniedRequests + record.deniedRequests,
        firstRequestedAt: existing.firstRequestedAt < record.firstRequestedAt
          ? existing.firstRequestedAt
          : record.firstRequestedAt,
        lastRequestedAt: existing.lastRequestedAt > record.lastRequestedAt
          ? existing.lastRequestedAt
          : record.lastRequestedAt,
      } : record);
    }
  }
}

export function getCaptchaClientIp(request: Request): string {
  const realIp = request.headers.get("x-real-ip")?.trim();
  const forwardedIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const candidate = realIp || forwardedIp || "";
  return isIP(candidate) ? candidate : "unknown";
}

export async function recordCaptchaRequest(ip: string) {
  const [settings, existing] = await Promise.all([
    getSettings(),
    getCachedIpRecord(ip),
  ]);
  const denied = !settings.enabled || Boolean(existing?.blocked);
  const now = new Date();

  const pending = globalForCaptcha.captchaPendingIps!;
  const current = pending.get(ip);
  pending.set(ip, current ? {
    ...current,
    requests: current.requests + 1,
    deniedRequests: current.deniedRequests + (denied ? 1 : 0),
    lastRequestedAt: now,
  } : {
    ip,
    requests: 1,
    deniedRequests: denied ? 1 : 0,
    firstRequestedAt: now,
    lastRequestedAt: now,
  });
  startCaptchaFlushTimer();

  return { enabled: settings.enabled, blocked: Boolean(existing?.blocked) };
}

export async function getCaptchaAdminData() {
  await flushCaptchaStats();
  const collection = await getCollection();
  const settings = await getSettings();
  const self = await collection.findOne({ _id: "self" });
  const [summary] = await collection
    .aggregate<{ requests: number; deniedRequests: number; uniqueIps: number }>([
      { $match: { _id: { $nin: ["settings", "self"] }, requests: { $gt: 0 } } },
      {
        $group: {
          _id: null,
          requests: { $sum: "$requests" },
          deniedRequests: { $sum: "$deniedRequests" },
          uniqueIps: { $sum: 1 },
        },
      },
    ])
    .toArray();
  const ips = (await collection
    .find({ _id: { $nin: ["settings", "self"] } })
    .sort({ lastRequestedAt: -1 })
    .limit(200)
    .toArray()) as CaptchaDocument[] as CaptchaIpRecord[];
  return {
    enabled: settings.enabled,
    requests: summary?.requests ?? 0,
    deniedRequests: summary?.deniedRequests ?? 0,
    uniqueIps: summary?.uniqueIps ?? 0,
    selfSolved: self?.solved ?? 0,
    ips: ips.map(({ _id, ...record }) => ({
      ip: record.ip ?? _id,
      requests: record.requests ?? 0,
      deniedRequests: record.deniedRequests ?? 0,
      blocked: record.blocked ?? false,
      blockedAt: record.blockedAt,
      blockedBy: record.blockedBy,
      firstRequestedAt: record.firstRequestedAt ?? record.lastRequestedAt ?? new Date(0),
      lastRequestedAt: record.lastRequestedAt ?? record.firstRequestedAt ?? new Date(0),
    })),
  };
}

export async function recordCaptchaSelfSolve() {
  try {
    const collection = await getCollection();
    await collection.updateOne(
      { _id: "self" },
      { $inc: { solved: 1 }, $set: { lastSolvedAt: new Date() } },
      { upsert: true },
    );
  } catch {
    console.error("Captcha self-stat update failed.");
  }
}

export async function resetCaptchaApiStats() {
  await flushCaptchaStats();
  globalForCaptcha.captchaPendingIps?.clear();
  const collection = await getCollection();
  await collection.deleteMany(
    { _id: { $nin: ["settings", "self"] } },
  );
  globalForCaptcha.captchaIpCache?.clear();
}

export async function resetCaptchaSelfStats() {
  const collection = await getCollection();
  await collection.updateOne({ _id: "self" }, { $set: { solved: 0 } }, { upsert: true });
}

export async function setCaptchaEnabled(enabled: boolean, admin: string) {
  const collection = await getCollection();
  const now = new Date();
  await collection.updateOne(
    { _id: "settings" },
    { $set: { enabled, updatedAt: now, updatedBy: admin } },
    { upsert: true },
  );
  globalForCaptcha.captchaSettingsCache = {
    value: { _id: "settings", enabled },
    expiresAt: Date.now() + CAPTCHA_CACHE_TTL_MS,
  };
  return { enabled };
}

export async function setCaptchaIpBlocked(ip: string, blocked: boolean, admin: string) {
  if (!isIP(ip)) return false;
  const collection = await getCollection();
  const now = new Date();
  await collection.updateOne(
    { _id: ip },
    {
      $set: blocked
        ? { ip, blocked: true, blockedAt: now, blockedBy: admin }
        : { ip, blocked: false },
      $setOnInsert: { requests: 0, deniedRequests: 0, firstRequestedAt: now, lastRequestedAt: now },
      ...(blocked ? {} : { $unset: { blockedAt: "", blockedBy: "" } }),
    },
    { upsert: true },
  );
  const cached = globalForCaptcha.captchaIpCache?.get(ip);
  globalForCaptcha.captchaIpCache?.set(ip, {
    _id: ip,
    ip,
    requests: cached?.requests ?? 0,
    deniedRequests: cached?.deniedRequests ?? 0,
    blocked,
    blockedAt: blocked ? now : undefined,
    blockedBy: blocked ? admin : undefined,
    firstRequestedAt: cached?.firstRequestedAt ?? now,
    lastRequestedAt: cached?.lastRequestedAt ?? now,
  });
  return true;
}
