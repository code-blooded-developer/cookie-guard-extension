/**
 * Cookie consent handler — the core engine that detects and interacts
 * with cookie consent banners on websites.
 *
 * Supports common frameworks heuristically:
 * - OneTrust (#onetrust-banner-sdk)
 * - Cookiebot (#CybotCookiebotDialog)
 * - TrustArc (.truste_box_overlay, #consent_blackbar)
 * - Generic banners (keyword-based detection)
 */

import { findInteractiveElements, getElementText, safeClick } from "../lib/domUtils";
import {
  matchRejectKeyword,
  rankMatches,
  type MatchResult,
} from "../lib/keywordMatcher";

const isDev = process.env.NODE_ENV !== "production";

function log(...args: unknown[]): void {
  if (isDev) {
    console.log("[CookieGuard]", ...args);
  }
}

/** Known consent banner container selectors (heuristic, not fragile IDs). */
const BANNER_SELECTORS = [
  // OneTrust
  "#onetrust-banner-sdk",
  "#onetrust-consent-sdk",
  // Cookiebot
  "#CybotCookiebotDialog",
  "#CybotCookiebotDialogBody",
  // TrustArc
  ".truste_box_overlay",
  "#consent_blackbar",
  "#truste-consent-track",
  // Generic patterns
  '[class*="cookie-consent"]',
  '[class*="cookie-banner"]',
  '[class*="consent-banner"]',
  '[class*="cookie-notice"]',
  '[class*="gdpr"]',
  '[id*="cookie-consent"]',
  '[id*="cookie-banner"]',
  '[id*="consent-banner"]',
  '[id*="cookie-notice"]',
  '[id*="gdpr"]',
  '[aria-label*="cookie"]',
  '[aria-label*="consent"]',
  '[role="dialog"][class*="cookie"]',
  '[role="dialog"][class*="consent"]',
];

/**
 * Attempts to find a consent banner in the DOM.
 */
function findConsentBanner(): Element | null {
  for (const selector of BANNER_SELECTORS) {
    try {
      const el = document.querySelector(selector);
      if (el) {
        log("Found consent banner:", selector);
        return el;
      }
    } catch {
      // Invalid selector, skip
    }
  }
  return null;
}

/**
 * Scans interactive elements within a root for reject/dismiss buttons.
 */
function findRejectButtons(
  root: Element,
  customKeywords: string[] = []
): MatchResult[] {
  const elements = findInteractiveElements(root);
  const matches: MatchResult[] = [];

  for (const el of elements) {
    const text = getElementText(el);
    if (!text) continue;

    const match = matchRejectKeyword(text, customKeywords);
    if (match) {
      matches.push({
        element: el,
        keyword: match.keyword,
        priority: match.priority,
      });
    }
  }

  return rankMatches(matches);
}

export interface HandleResult {
  success: boolean;
  action: string;
  keyword?: string;
}

/**
 * Main handler: detect banner, find the best reject button, click it.
 * Returns a result describing what happened.
 */
export function handleConsentBanner(
  customKeywords: string[] = []
): HandleResult {
  // 1. Try to find a known consent banner container
  let banner = findConsentBanner();

  // 2. If no known banner, scan the full body
  const searchRoot = banner || document.body;

  // 3. Find reject/dismiss buttons
  const matches = findRejectButtons(searchRoot, customKeywords);

  if (matches.length === 0) {
    // If we found a banner but no buttons, try full body fallback
    if (banner) {
      const bodyMatches = findRejectButtons(document.body, customKeywords);
      if (bodyMatches.length > 0) {
        const best = bodyMatches[0];
        const clicked = safeClick(best.element);
        log(
          clicked ? "Clicked (body fallback):" : "Failed to click:",
          best.keyword,
          best.element
        );
        return {
          success: clicked,
          action: clicked
            ? `Rejected via "${best.keyword}"`
            : "Found button but click failed",
          keyword: best.keyword,
        };
      }
    }

    log("No reject buttons found");
    return { success: false, action: "No consent banner detected" };
  }

  // 4. Click the highest-priority match
  const best = matches[0];
  const clicked = safeClick(best.element);

  log(
    clicked ? "Clicked:" : "Failed to click:",
    best.keyword,
    best.element
  );

  return {
    success: clicked,
    action: clicked
      ? `Rejected via "${best.keyword}"`
      : "Found button but click failed",
    keyword: best.keyword,
  };
}
