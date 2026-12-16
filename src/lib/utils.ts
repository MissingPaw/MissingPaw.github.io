import { type ClassValue, clsx } from "clsx";
import type { Publication } from "@/types/publication";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatPublicationCitation(
  pub: Pick<Publication, 'journal' | 'conference' | 'year' | 'volume' | 'issue' | 'pages'>
): string {
  const venue = pub.journal || pub.conference;
  const parts: string[] = [];

  if (venue) {
    parts.push(venue);
  }
  if (pub.year > 0) {
    parts.push(String(pub.year));
  }
  if (pub.volume) {
    parts.push(pub.issue ? `Vol. ${pub.volume}(${pub.issue})` : `Vol. ${pub.volume}`);
  }
  if (pub.pages) {
    parts.push(pub.pages.replace(/--/g, '–'));
  }

  return parts.join(', ');
}

export function getDoiHref(doi?: string): string | undefined {
  if (!doi) return undefined;
  const trimmed = doi.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const normalized = trimmed.replace(/^doi:\s*/i, '').trim();
  return normalized ? `https://doi.org/${normalized}` : undefined;
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(new Date(date));
}

export function formatYear(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric'
  }).format(new Date(date));
}

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}