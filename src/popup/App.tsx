import { useState, useEffect, useCallback } from "react";
import {
  getGlobalEnabled,
  setGlobalEnabled,
  getDomainSettings,
  setDomainSettings,
  getLastAction,
  type LastActionEntry,
} from "../lib/storage";
import "./Popup.css";

/**
 * Main Popup App component.
 * Displays toggle controls and status for the current domain.
 */
export default function App() {
  const [loading, setLoading] = useState(true);
  const [globalOn, setGlobalOn] = useState(true);
  const [siteOn, setSiteOn] = useState(true);
  const [domain, setDomain] = useState<string>("");
  const [lastAction, setLastActionState] = useState<LastActionEntry | null>(
    null
  );

  /**
   * Get the current tab's domain.
   */
  const getCurrentDomain = useCallback(async (): Promise<string> => {
    return new Promise((resolve) => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const tab = tabs[0];
        if (tab?.url) {
          try {
            const url = new URL(tab.url);
            resolve(url.hostname);
            return;
          } catch {
            // fall through
          }
        }
        resolve("");
      });
    });
  }, []);

  /**
   * Load initial state from storage.
   */
  useEffect(() => {
    async function loadState() {
      try {
        const currentDomain = await getCurrentDomain();
        setDomain(currentDomain);

        const enabled = await getGlobalEnabled();
        setGlobalOn(enabled);

        if (currentDomain) {
          const domainConfig = await getDomainSettings(currentDomain);
          setSiteOn(domainConfig?.enabled ?? true);

          const action = await getLastAction(currentDomain);
          setLastActionState(action);
        }
      } catch (error) {
        console.error("[CookieGuard] Failed to load state:", error);
      } finally {
        setLoading(false);
      }
    }

    loadState();
  }, [getCurrentDomain]);

  /**
   * Toggle global enabled state.
   */
  const handleGlobalToggle = async () => {
    const newValue = !globalOn;
    setGlobalOn(newValue);
    await setGlobalEnabled(newValue);
  };

  /**
   * Toggle per-site enabled state.
   */
  const handleSiteToggle = async () => {
    if (!domain) return;
    const newValue = !siteOn;
    setSiteOn(newValue);
    await setDomainSettings(domain, { enabled: newValue });
  };

  /**
   * Compute the status display.
   */
  const getStatus = (): {
    type: "success" | "idle" | "warning" | "disabled";
    title: string;
    detail: string;
  } => {
    if (!globalOn) {
      return {
        type: "disabled",
        title: "Extension Disabled",
        detail: "Cookie Guard is turned off globally.",
      };
    }

    if (!siteOn) {
      return {
        type: "warning",
        title: "Disabled on This Site",
        detail: `Cookie Guard is paused for ${domain || "this site"}.`,
      };
    }

    if (lastAction?.action) {
      const time = lastAction.timestamp
        ? new Date(lastAction.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
        : "";
      return {
        type: "success",
        title: "Cookies Handled",
        detail: `${lastAction.action}${time ? ` at ${time}` : ""}`,
      };
    }

    return {
      type: "idle",
      title: "Watching",
      detail: "Waiting for cookie banners on this page.",
    };
  };

  if (loading) {
    return (
      <div className="loading" role="status" aria-label="Loading">
        <div className="spinner" aria-hidden="true" />
        Loading...
      </div>
    );
  }

  const status = getStatus();

  return (
    <div>
      {/* Header */}
      <header className="header">
        <div className="header-icon" aria-hidden="true">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </div>
        <div className="header-text">
          <h1>Cookie Guard</h1>
          {domain && (
            <div className="domain" title={domain}>
              {domain}
            </div>
          )}
        </div>
      </header>

      {/* Controls */}
      <main className="content" role="main">
        {/* Global toggle */}
        <div className="toggle-row">
          <div className="toggle-label">
            <span>Enable Globally</span>
            <span>Reject cookies on all sites</span>
          </div>
          <label className="toggle-switch" aria-label="Enable globally">
            <input
              type="checkbox"
              checked={globalOn}
              onChange={handleGlobalToggle}
              role="switch"
              aria-checked={globalOn}
            />
            <span className="toggle-slider" />
          </label>
        </div>

        {/* Per-site toggle */}
        <div className="toggle-row">
          <div className="toggle-label">
            <span>This Site</span>
            <span>{domain || "No active site"}</span>
          </div>
          <label className="toggle-switch" aria-label="Enable for this site">
            <input
              type="checkbox"
              checked={siteOn}
              onChange={handleSiteToggle}
              disabled={!domain || !globalOn}
              role="switch"
              aria-checked={siteOn}
            />
            <span className="toggle-slider" />
          </label>
        </div>

        {/* Status */}
        <div
          className={`status-card ${status.type}`}
          role="status"
          aria-live="polite"
        >
          <StatusIcon type={status.type} />
          <div className="status-text">
            <strong>{status.title}</strong>
            <span>{status.detail}</span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <span className="footer-text">Minimal Cookie Guard v1.0.0</span>
      </footer>
    </div>
  );
}

/**
 * Status icon component.
 */
function StatusIcon({ type }: { type: string }) {
  const icons: Record<string, JSX.Element> = {
    success: (
      <svg
        className="status-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
    idle: (
      <svg
        className="status-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
    warning: (
      <svg
        className="status-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
    disabled: (
      <svg
        className="status-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
      </svg>
    ),
  };

  return icons[type] || icons.idle;
}
