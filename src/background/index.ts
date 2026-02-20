/**
 * Background service worker for Minimal Cookie Guard.
 *
 * Responsibilities:
 * - Listen for tab updates and inject content scripts when enabled.
 * - Maintain per-domain settings via chrome.storage.sync.
 * - Relay action results to storage for popup display.
 */

import {
  isEnabledForDomain,
  setLastAction,
  getCustomKeywords,
} from "../lib/storage";

/**
 * Extract domain from a URL string.
 */
function extractDomain(url: string): string | null {
  try {
    const parsed = new URL(url);
    return parsed.hostname;
  } catch {
    return null;
  }
}

/**
 * Inject the content script into the given tab.
 */
async function injectContentScript(tabId: number): Promise<void> {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["content.js"],
    });

    // Send custom keywords to the content script
    const customKeywords = await getCustomKeywords();
    chrome.tabs.sendMessage(tabId, {
      type: "INIT_COOKIE_GUARD",
      customKeywords,
    });
  } catch (error) {
    // Tab might not be scriptable (chrome://, edge://, etc.)
    // This is expected and not an error condition
  }
}

/**
 * Handle tab navigation — inject content script if enabled.
 */
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  // Only act when the page finishes loading
  if (changeInfo.status !== "complete") return;
  if (!tab.url) return;

  const domain = extractDomain(tab.url);
  if (!domain) return;

  // Skip browser internal pages
  if (
    tab.url.startsWith("chrome://") ||
    tab.url.startsWith("chrome-extension://") ||
    tab.url.startsWith("edge://") ||
    tab.url.startsWith("about:") ||
    tab.url.startsWith("moz-extension://")
  ) {
    return;
  }

  const enabled = await isEnabledForDomain(domain);
  if (!enabled) return;

  await injectContentScript(tabId);
});

/**
 * Handle messages from content scripts.
 */
chrome.runtime.onMessage.addListener((message, sender) => {
  if (message.type === "COOKIE_GUARD_ACTION" && sender.tab?.url) {
    const domain = extractDomain(sender.tab.url);
    if (domain && message.payload) {
      setLastAction(domain, message.payload.action);
    }
  }
});

/**
 * Handle extension install/update.
 */
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    // Set default values on first install
    chrome.storage.sync.set({
      globalEnabled: true,
      domainSettings: {},
      customKeywords: [],
      lastAction: {},
    });
  }
});
