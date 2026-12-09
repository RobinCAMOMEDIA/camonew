"use client";

import { useEffect, useState } from "react";
import {
  readConsent,
  writeConsent,
  CONSENT_OPEN_EVENT,
} from "./consent";

// Cookie consent as an orange card that rises from the bottom left, in the
// brand voice. Necessary cookies are always on; analytics (GA4) is opt-in,
// and "allow" and "only necessary" carry the same weight. Hidden once a decision is stored; re-openable
// via the "Cookie-Einstellungen" footer link (CONSENT_OPEN_EVENT).
export function ConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    // Only show on first visit (no stored decision yet).
    if (!readConsent()) setVisible(true);

    const onOpen = () => {
      const current = readConsent();
      setAnalytics(Boolean(current?.analytics));
      setShowSettings(true);
      setVisible(true);
    };
    window.addEventListener(CONSENT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, onOpen);
  }, []);

  function finish() {
    setVisible(false);
    setShowSettings(false);
  }
  function acceptAll() {
    writeConsent({ analytics: true });
    finish();
  }
  function rejectAll() {
    writeConsent({ analytics: false });
    finish();
  }
  function saveSelection() {
    writeConsent({ analytics });
    finish();
  }

  if (!visible) return null;

  return (
    <div
      className="consent"
      role="dialog"
      aria-modal="false"
      aria-labelledby="consent-title"
      data-ground="orange"
    >
      <p className="consent__title x-wide" id="consent-title">
        Kurz zu <span className="x-nowrap">Cookies<span className="x-dot" aria-hidden="true" /></span>
      </p>
      <p className="consent__text">
        Notwendige Cookies halten die Seite am Laufen. Mit deinem Okay messen
        wir zusätzlich mit Google Analytics, was gut ankommt. Du entscheidest,
        und kannst es jederzeit ändern.{" "}
        <a href="/datenschutz" target="_blank" rel="noreferrer">
          Datenschutz
        </a>
      </p>

      {showSettings && (
        <div className="consent__settings">
          <label className="consent__row consent__row--locked">
            <input type="checkbox" checked disabled readOnly />
            <span className="consent__box" aria-hidden="true" />
            <span className="consent__row-title">Notwendig</span>
            <span className="consent__row-desc">Immer aktiv</span>
          </label>
          <label className="consent__row">
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
            />
            <span className="consent__box" aria-hidden="true" />
            <span className="consent__row-title">Statistik</span>
            <span className="consent__row-desc">Google Analytics 4</span>
          </label>
        </div>
      )}

      {/* equal weight for yes and no */}
      <div className="consent__actions">
        <button type="button" className="consent__btn" onClick={acceptAll}>
          Alle erlauben
        </button>
        {showSettings ? (
          <button type="button" className="consent__btn" onClick={saveSelection}>
            Auswahl speichern
          </button>
        ) : (
          <button type="button" className="consent__btn" onClick={rejectAll}>
            Nur notwendige
          </button>
        )}
      </div>
      {!showSettings && (
        <button type="button" className="consent__more" onClick={() => setShowSettings(true)}>
          Einstellungen
        </button>
      )}
    </div>
  );
}
