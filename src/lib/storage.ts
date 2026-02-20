/**
 * Chrome storage abstraction layer using chrome.storage.sync.
 * Provides typed getters/setters for all extension settings.
 */

export interface DomainSettings {
  enabled: boolean;
}

export interface StorageData {
  globalEnabled: boolean;
  domainSettings: Record<string, DomainSettings>;
  customKeywords: string[];
  lastAction: Record<string, LastActionEntry>;
}

export interface LastActionEntry {
  domain: string;
  action: string;
  timestamp: number;
}

const DEFAULTS: StorageData = {
  globalEnabled: true,
  domainSettings: {},
  customKeywords: [],
  lastAction: {},
};

function getStorage(): typeof chrome.storage.sync {
  return chrome.storage.sync;
}

export async function getAll(): Promise<StorageData> {
  return new Promise((resolve) => {
    getStorage().get(DEFAULTS, (result) => {
      resolve(result as StorageData);
    });
  });
}

export async function getGlobalEnabled(): Promise<boolean> {
  const data = await getAll();
  return data.globalEnabled;
}

export async function setGlobalEnabled(enabled: boolean): Promise<void> {
  return new Promise((resolve) => {
    getStorage().set({ globalEnabled: enabled }, resolve);
  });
}

export async function getDomainSettings(
  domain: string
): Promise<DomainSettings | null> {
  const data = await getAll();
  return data.domainSettings[domain] ?? null;
}

export async function setDomainSettings(
  domain: string,
  settings: DomainSettings
): Promise<void> {
  const data = await getAll();
  data.domainSettings[domain] = settings;
  return new Promise((resolve) => {
    getStorage().set({ domainSettings: data.domainSettings }, resolve);
  });
}

export async function isEnabledForDomain(domain: string): Promise<boolean> {
  const data = await getAll();
  if (!data.globalEnabled) return false;
  const domainConfig = data.domainSettings[domain];
  if (domainConfig !== undefined) return domainConfig.enabled;
  return true; // Enabled by default if global is on and no override
}

export async function getCustomKeywords(): Promise<string[]> {
  const data = await getAll();
  return data.customKeywords;
}

export async function setCustomKeywords(keywords: string[]): Promise<void> {
  return new Promise((resolve) => {
    getStorage().set({ customKeywords: keywords }, resolve);
  });
}

export async function setLastAction(
  domain: string,
  action: string
): Promise<void> {
  const data = await getAll();
  data.lastAction[domain] = {
    domain,
    action,
    timestamp: Date.now(),
  };
  return new Promise((resolve) => {
    getStorage().set({ lastAction: data.lastAction }, resolve);
  });
}

export async function getLastAction(
  domain: string
): Promise<LastActionEntry | null> {
  const data = await getAll();
  return data.lastAction[domain] ?? null;
}
