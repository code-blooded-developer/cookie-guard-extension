/**
 * Keyword matching engine for detecting consent banner buttons.
 * Uses case-insensitive partial matching against configurable keyword lists.
 */

/** Keywords indicating a "reject" or "necessary only" action. */
const DEFAULT_REJECT_KEYWORDS: string[] = [
  "reject",
  "reject all",
  "decline",
  "decline all",
  "only necessary",
  "essential only",
  "necessary only",
  "necessary cookies only",
  "deny",
  "deny all",
  "refuse",
  "refuse all",
  "manage preferences",
  "manage cookies",
  "cookie settings",
  "customize",
  "more options",
];

/** Keywords indicating an "accept all" action — we AVOID clicking these. */
const ACCEPT_KEYWORDS: string[] = [
  "accept all",
  "accept cookies",
  "allow all",
  "agree to all",
  "i agree",
  "got it",
  "ok",
  "accept and continue",
  "consent to all",
];

/** Priority tiers: higher priority = more likely to be the right button. */
const HIGH_PRIORITY_KEYWORDS: string[] = [
  "reject all",
  "decline all",
  "deny all",
  "refuse all",
  "only necessary",
  "essential only",
  "necessary only",
];

const MEDIUM_PRIORITY_KEYWORDS: string[] = [
  "reject",
  "decline",
  "deny",
  "refuse",
  "necessary cookies only",
];

const LOW_PRIORITY_KEYWORDS: string[] = [
  "manage preferences",
  "manage cookies",
  "cookie settings",
  "customize",
  "more options",
];

export interface MatchResult {
  element: HTMLElement;
  keyword: string;
  priority: "high" | "medium" | "low";
}

/**
 * Check if text contains any accept-all keywords.
 * These elements should NOT be clicked.
 */
export function isAcceptAllText(text: string): boolean {
  const normalized = text.toLowerCase().trim();
  return ACCEPT_KEYWORDS.some(
    (kw) => normalized.includes(kw) || normalized === kw
  );
}

/**
 * Match an element's text against reject keywords and return a scored result.
 */
export function matchRejectKeyword(
  text: string,
  customKeywords: string[] = []
): { keyword: string; priority: "high" | "medium" | "low" } | null {
  const normalized = text.toLowerCase().trim();

  // Never match accept-all buttons
  if (isAcceptAllText(normalized)) return null;

  const allKeywords = [...DEFAULT_REJECT_KEYWORDS, ...customKeywords];

  // High priority first
  for (const kw of HIGH_PRIORITY_KEYWORDS) {
    if (normalized.includes(kw)) {
      return { keyword: kw, priority: "high" };
    }
  }

  // Custom keywords get medium priority
  for (const kw of customKeywords) {
    if (normalized.includes(kw.toLowerCase())) {
      return { keyword: kw, priority: "medium" };
    }
  }

  // Medium priority
  for (const kw of MEDIUM_PRIORITY_KEYWORDS) {
    if (normalized.includes(kw)) {
      return { keyword: kw, priority: "medium" };
    }
  }

  // Low priority (settings/manage links)
  for (const kw of LOW_PRIORITY_KEYWORDS) {
    if (normalized.includes(kw)) {
      return { keyword: kw, priority: "low" };
    }
  }

  // Final fallback: check all keywords
  for (const kw of allKeywords) {
    if (normalized.includes(kw.toLowerCase())) {
      return { keyword: kw, priority: "low" };
    }
  }

  return null;
}

/**
 * Score and rank a list of matched elements.
 * Returns them sorted by priority (high > medium > low).
 */
export function rankMatches(matches: MatchResult[]): MatchResult[] {
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  return [...matches].sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]
  );
}
