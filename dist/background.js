const i = {
  globalEnabled: !0,
  domainSettings: {},
  customKeywords: [],
  lastAction: {}
};
function o() {
  return chrome.storage.sync;
}
async function a() {
  return new Promise((t) => {
    o().get(i, (e) => {
      t(e);
    });
  });
}
async function c(t) {
  const e = await a();
  if (!e.globalEnabled) return !1;
  const n = e.domainSettings[t];
  return n !== void 0 ? n.enabled : !0;
}
async function u() {
  return (await a()).customKeywords;
}
async function l(t, e) {
  const n = await a();
  return n.lastAction[t] = {
    domain: t,
    action: e,
    timestamp: Date.now()
  }, new Promise((r) => {
    o().set({ lastAction: n.lastAction }, r);
  });
}
function s(t) {
  try {
    return new URL(t).hostname;
  } catch {
    return null;
  }
}
async function d(t) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId: t },
      files: ["content.js"]
    });
    const e = await u();
    chrome.tabs.sendMessage(t, {
      type: "INIT_COOKIE_GUARD",
      customKeywords: e
    });
  } catch {
  }
}
chrome.tabs.onUpdated.addListener(async (t, e, n) => {
  if (e.status !== "complete" || !n.url) return;
  const r = s(n.url);
  !r || n.url.startsWith("chrome://") || n.url.startsWith("chrome-extension://") || n.url.startsWith("edge://") || n.url.startsWith("about:") || n.url.startsWith("moz-extension://") || !await c(r) || await d(t);
});
chrome.runtime.onMessage.addListener((t, e) => {
  var n;
  if (t.type === "COOKIE_GUARD_ACTION" && ((n = e.tab) != null && n.url)) {
    const r = s(e.tab.url);
    r && t.payload && l(r, t.payload.action);
  }
});
chrome.runtime.onInstalled.addListener((t) => {
  t.reason === "install" && chrome.storage.sync.set({
    globalEnabled: !0,
    domainSettings: {},
    customKeywords: [],
    lastAction: {}
  });
});
