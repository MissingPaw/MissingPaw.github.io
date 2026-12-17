'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users } from 'lucide-react';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { useMessages } from '@/lib/i18n/useMessages';

interface VisitorCounterProps {
  siteUrl?: string;
}

interface VisitorStats {
  siteUv: number;
  sitePv: number;
}

const VERCOUNT_ENDPOINTS = [
  'https://events.vercount.one/api/v2/log',
  'https://cn.vercount.one/api/v2/log',
] as const;

const CACHE_KEY = 'visitorCountData';
const UV_COOKIE_PREFIX = 'vercount_uv_';
const UV_STORAGE_PREFIX = 'vercount_uv_seen_';
const REQUEST_TIMEOUT_MS = 5000;

let cachedSessionStats: VisitorStats | null = null;
let inFlightRequest: Promise<VisitorStats | null> | null = null;

function sanitizeHost(host: string): string {
  return (host || 'unknown-host').replace(/[^a-zA-Z0-9_-]/g, '_');
}

function getCookie(name: string): string | null {
  try {
    const match = document.cookie
      .split('; ')
      .find((entry) => entry.startsWith(`${name}=`));
    return match ? match.substring(name.length + 1) : null;
  } catch {
    return null;
  }
}

function hasVisitedBefore(host: string): boolean {
  const sanitized = sanitizeHost(host);
  if (getCookie(`${UV_COOKIE_PREFIX}${sanitized}`) === '1') {
    return true;
  }
  try {
    return localStorage.getItem(`${UV_STORAGE_PREFIX}${sanitized}`) === '1';
  } catch {
    return false;
  }
}

function markVisited(host: string): void {
  const sanitized = sanitizeHost(host);
  try {
    document.cookie = `${UV_COOKIE_PREFIX}${sanitized}=1; path=/; max-age=31536000; samesite=lax`;
  } catch {
    // Ignore cookie write failures in restricted environments
  }
  try {
    localStorage.setItem(`${UV_STORAGE_PREFIX}${sanitized}`, '1');
  } catch {
    // Ignore localStorage write failures
  }
}

function parseVercountResponse(payload: unknown): VisitorStats | null {
  if (!payload || typeof payload !== 'object') {
    return null;
  }

  const root = payload as Record<string, unknown>;
  const container =
    root.data && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root;

  const rawUv = container.site_uv;
  const rawPv = container.site_pv;

  if (rawUv === undefined || rawUv === null) {
    return null;
  }

  const siteUv = Number(rawUv);
  const sitePv = rawPv !== undefined && rawPv !== null ? Number(rawPv) : 0;

  if (!Number.isFinite(siteUv) || siteUv < 0) {
    return null;
  }

  return {
    siteUv: Math.floor(siteUv),
    sitePv: Number.isFinite(sitePv) && sitePv >= 0 ? Math.floor(sitePv) : 0,
  };
}

function readCachedStats(): VisitorStats | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    return parseVercountResponse(JSON.parse(raw));
  } catch {
    return null;
  }
}

function writeCachedStats(stats: VisitorStats): void {
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        site_uv: stats.siteUv,
        site_pv: stats.sitePv,
      })
    );
  } catch {
    // Ignore localStorage write failures
  }
}

function isLocalHostname(hostname: string): boolean {
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '[::1]' ||
    hostname.endsWith('.local')
  );
}

function normalizeUrl(url: string): string {
  try {
    return new URL(url).toString();
  } catch {
    return url;
  }
}

async function fetchFromEndpoint(
  endpoint: string,
  targetUrl: string,
  readOnly: boolean,
  isNewUv: boolean
): Promise<VisitorStats | null> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = readOnly
      ? await fetch(`${endpoint}?url=${encodeURIComponent(targetUrl)}`, {
          method: 'GET',
          signal: controller.signal,
        })
      : await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            url: targetUrl,
            isNewUv,
          }),
          signal: controller.signal,
        });

    if (!response.ok) {
      return null;
    }

    const json: unknown = await response.json();
    return parseVercountResponse(json);
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

async function loadVisitorStats(siteUrl?: string): Promise<VisitorStats | null> {
  if (cachedSessionStats) {
    return cachedSessionStats;
  }

  if (inFlightRequest) {
    return inFlightRequest;
  }

  inFlightRequest = (async () => {
    const { href, host, hostname } = window.location;
    const isLocal = isLocalHostname(hostname);

    if (isLocal && !siteUrl) {
      return readCachedStats();
    }

    const targetUrl = isLocal && siteUrl ? normalizeUrl(siteUrl) : href;
    if (!targetUrl.startsWith('http')) {
      return readCachedStats();
    }

    const isNewUv = isLocal ? false : !hasVisitedBefore(host);

    for (const endpoint of VERCOUNT_ENDPOINTS) {
      const stats = await fetchFromEndpoint(endpoint, targetUrl, isLocal, isNewUv);
      if (stats) {
        if (!isLocal && isNewUv) {
          markVisited(host);
        }
        writeCachedStats(stats);
        cachedSessionStats = stats;
        return stats;
      }
    }

    return readCachedStats();
  })();

  try {
    return await inFlightRequest;
  } finally {
    inFlightRequest = null;
  }
}

export default function VisitorCounter({ siteUrl }: VisitorCounterProps) {
  const [stats, setStats] = useState<VisitorStats | null>(cachedSessionStats);
  const locale = useLocaleStore((state) => state.locale);
  const messages = useMessages();

  useEffect(() => {
    // The local reference counter must never record a new visit.
    if (process.env.NODE_ENV === 'development' && !isLocalHostname(window.location.hostname)) return;
    let active = true;

    loadVisitorStats(siteUrl).then((result) => {
      if (active && result) {
        setStats(result);
      }
    });

    return () => {
      active = false;
    };
  }, [siteUrl]);

  if (!stats) {
    return null;
  }

  const numberLocale = locale === 'zh' ? 'zh-CN' : 'en-US';
  const formattedUv = stats.siteUv.toLocaleString(numberLocale);
  const formattedPv = stats.sitePv.toLocaleString(numberLocale);
  const visitorLabel =
    stats.siteUv === 1
      ? messages.visitorCounter.visitor
      : messages.visitorCounter.visitors;

  const tooltip =
    stats.sitePv > 0
      ? `${messages.visitorCounter.ariaLabel}: ${formattedUv} · ${formattedPv} ${messages.visitorCounter.views}`
      : `${messages.visitorCounter.ariaLabel}: ${formattedUv}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="fixed bottom-4 left-4 sm:bottom-5 sm:left-6 z-40 print:hidden"
    >
      <div
        role="status"
        aria-live="polite"
        aria-label={`${messages.visitorCounter.ariaLabel}: ${formattedUv}`}
        title={tooltip}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-background/85 dark:bg-neutral-900/85 backdrop-blur-md border border-neutral-200/70 dark:border-neutral-700/60 shadow-sm text-xs text-neutral-500 dark:text-neutral-400 select-none hover:border-accent/40 transition-colors duration-200"
      >
        <Users className="h-3.5 w-3.5 text-accent shrink-0" aria-hidden="true" />
        <span className="font-medium text-primary tabular-nums">{formattedUv}</span>
        <span>{visitorLabel}</span>
      </div>
    </motion.div>
  );
}
