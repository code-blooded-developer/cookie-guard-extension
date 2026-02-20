/**
 * DOM utility functions for safe element interaction.
 * Ensures buttons/elements are visible, enabled, and interactable.
 */

export function isElementVisible(el: HTMLElement): boolean {
  if (!el) return false;

  const style = window.getComputedStyle(el);
  if (
    style.display === "none" ||
    style.visibility === "hidden" ||
    style.opacity === "0"
  ) {
    return false;
  }

  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return false;

  return true;
}

export function isElementEnabled(el: HTMLElement): boolean {
  if (el instanceof HTMLButtonElement || el instanceof HTMLInputElement) {
    return !el.disabled;
  }
  return !el.getAttribute("aria-disabled") || el.getAttribute("aria-disabled") === "false";
}

export function isClickable(el: HTMLElement): boolean {
  return isElementVisible(el) && isElementEnabled(el);
}

export function safeClick(el: HTMLElement): boolean {
  if (!isClickable(el)) return false;

  try {
    el.click();
    return true;
  } catch {
    return false;
  }
}

/**
 * Searches within a root element for all interactive elements
 * (buttons, links, and elements with click handlers / roles).
 */
export function findInteractiveElements(
  root: Element = document.body
): HTMLElement[] {
  const selectors = [
    "button",
    "a",
    '[role="button"]',
    'input[type="button"]',
    'input[type="submit"]',
    "[onclick]",
    ".cookie-consent button",
    ".consent-banner button",
    "[data-consent]",
    "[data-cookiefirst-action]",
    "[data-cky-tag]",
  ];

  const elements = root.querySelectorAll<HTMLElement>(selectors.join(", "));
  return Array.from(elements);
}

/**
 * Retrieves the visible text content of an element,
 * normalized to lowercase and trimmed.
 */
export function getElementText(el: HTMLElement): string {
  const text =
    el.innerText ||
    el.textContent ||
    el.getAttribute("aria-label") ||
    el.getAttribute("title") ||
    el.getAttribute("value") ||
    "";
  return text.trim().toLowerCase();
}
