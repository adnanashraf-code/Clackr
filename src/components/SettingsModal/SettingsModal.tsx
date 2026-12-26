"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { flushSync } from "react-dom";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import {
  setTheme,
  setSoundType,
  toggleErrorSound,
  toggleKeyboard,
  setKeyboardSize,
  setFontFamily,
  toggleConfetti,
} from "@/store/settingsSlice";
import { clearHistory } from "@/store/resultsSlice";
import { X, Volume2, Eye, Trash2, Check, ShieldCheck } from "lucide-react";
import { useToast } from "@/components/Toast/ToastContext";
import { useModalFocusTrap } from "@/hooks/useModalFocusTrap";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const THEMES = [
  { id: "midnight" as const, name: "Midnight", bg: "#0A0D14", accent: "#A277FF", text: "#D1D6E0", dark: true },
  { id: "carbon" as const, name: "Carbon", bg: "#211F1C", accent: "#E15A1D", text: "#F0E9DC", dark: true },
  { id: "serika" as const, name: "Serika", bg: "#F2EBDB", accent: "#E2B714", text: "#323437", dark: false },
  { id: "nord" as const, name: "Nord", bg: "#2E3440", accent: "#88C0D0", text: "#D8DEE9", dark: true },
  { id: "sakura" as const, name: "Sakura", bg: "#F8F0F0", accent: "#D16075", text: "#442F2F", dark: false },
  { id: "monokai" as const, name: "Monokai", bg: "#272822", accent: "#A6E22E", text: "#F8F8F2", dark: true },
];

const SOUND_TYPES = ["clack", "mechanical", "bubble"] as const;
const KEYBOARD_SIZES = ["small", "medium", "large"] as const;

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const dispatch = useDispatch();
  const toast = useToast();
  const settings = useSelector((state: RootState) => state.settings);
  const modalRef = useRef<HTMLDivElement>(null);
  
  const history = useSelector((state: RootState) => state.results.history);
  const localRuns = history ? history.length : 0;

  const [visitorCount, setVisitorCount] = useState<number | null>(null);

  // Use reusable focus trap and keyboard shortcut (Escape) hook
  useModalFocusTrap(isOpen, onClose, modalRef);

  // Fetch/Increment global visits count from public Abacus API on open
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;

    const fetchVisits = async () => {
      try {
        const hasVisited = sessionStorage.getItem("clackr-session-visited");
        let url = "https://abacus.jasoncameron.dev/get/clackr-typing-master/global-visits";
        
        if (!hasVisited) {
          url = "https://abacus.jasoncameron.dev/hit/clackr-typing-master/global-visits";
          sessionStorage.setItem("clackr-session-visited", "true");
        }

        let res = await fetch(url);
        
        // If GET returned 404, the counter hasn't been initialized on the server yet.
        if (res.status === 404 && url.includes("/get/")) {
          url = "https://abacus.jasoncameron.dev/hit/clackr-typing-master/global-visits";
          sessionStorage.setItem("clackr-session-visited", "true");
          res = await fetch(url);
        }

        if (res.ok) {
          const data = await res.json();
          if (data && typeof data.value === "number" && isMounted) {
            setVisitorCount(data.value);
            localStorage.setItem("clackr-cached-visits", String(data.value));
            return;
          }
        }
        throw new Error("Invalid response status: " + res.status);
      } catch (err) {
        if (!isMounted) return;
        // Silent fallback: use last cached count or local runs count
        const cached = localStorage.getItem("clackr-cached-visits");
        if (cached) {
          setVisitorCount(parseInt(cached, 10) || 1);
        } else {
          setVisitorCount(localRuns + 1);
        }
      }
    };

    fetchVisits();

    return () => {
      isMounted = false;
    };
  }, [isOpen, localRuns]);

  const handleWipeHistory = useCallback(() => {
    toast.confirm({
      title: "Wipe Personal Best & History",
      message: "Are you sure you want to clear all high scores and typing history? This action cannot be undone.",
      confirmText: "Yes, Clear History",
      onConfirm: () => {
        dispatch(clearHistory());
        toast.success("History cleared successfully.");
      },
    });
  }, [dispatch, toast]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-all duration-300"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div 
        ref={modalRef}
        className="bg-clackr-bg border border-clackr-muted/20 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-scaleIn text-clackr-fg font-sans"
      >
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-clackr-muted/10">
          <div className="flex flex-col">
            <h2 id="settings-modal-title" className="font-mono text-lg font-bold text-clackr-fg">
              clackr settings
            </h2>
            <div className="flex items-center gap-1.5 mt-0.5 select-none font-mono">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
              <span className="text-[8.5px] text-clackr-muted uppercase tracking-wider font-semibold">
                {visitorCount !== null ? `${visitorCount.toLocaleString()} global visits` : "connecting..."}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings modal"
            className="p-1.5 rounded-lg hover:bg-clackr-muted/10 text-clackr-muted hover:text-clackr-fg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto flex flex-col gap-6 font-sans">
          
          {/* Section: Themes */}
          <div className="flex flex-col gap-2">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-clackr-accent flex items-center gap-1.5">
              <span>●</span> Presets & Visual Theme
            </h3>
            <div className="grid grid-cols-2 gap-3 mt-1" role="toolbar" aria-label="Visual themes selection">
              {THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  aria-pressed={settings.theme === theme.id}
                  onClick={(event) => {
                    const x = event.clientX;
                    const y = event.clientY;
                    if (typeof document !== "undefined") {
                      document.documentElement.style.setProperty("--click-x", `${x}px`);
                      document.documentElement.style.setProperty("--click-y", `${y}px`);
                    }
                    if (typeof document !== "undefined" && (document as any).startViewTransition) {
                      (document as any).startViewTransition(() => {
                        flushSync(() => {
                          dispatch(setTheme(theme.id));
                        });
                      });
                    } else {
                      dispatch(setTheme(theme.id));
                    }
                  }}
                  className={`relative p-3 rounded-xl flex items-center justify-between border-2 transition-all ${
                    settings.theme === theme.id
                      ? "border-clackr-accent scale-[1.02] shadow-md shadow-clackr-accent/5"
                      : "border-clackr-muted/15 hover:border-clackr-muted/40"
                  }`}
                  style={{ backgroundColor: theme.bg, color: theme.text }}
                >
                  <span className="font-mono text-sm font-semibold">{theme.name}</span>
                  <div className="flex items-center gap-1.5">
                    {/* Theme colors dots */}
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: theme.accent }} />
                    {settings.theme === theme.id && (
                      <Check className="w-3.5 h-3.5" style={{ color: theme.accent }} />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Section: Sound Settings */}
          <div className="flex flex-col gap-4 border-t border-clackr-muted/10 pt-5">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-clackr-accent flex items-center gap-1.5">
              <Volume2 className="w-4.5 h-4.5" /> Keyboard Click Sounds
            </h3>
            
            <div className="flex flex-col gap-3 font-mono text-xs text-clackr-muted">
              {/* Sound Type Selection */}
              <div className="flex items-center justify-between">
                <span>Switch Sound Style</span>
                <div className="flex gap-1" role="toolbar" aria-label="Switch sound style">
                  {SOUND_TYPES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={settings.soundType === t}
                      onClick={() => dispatch(setSoundType(t))}
                      className={`px-2 py-1 rounded text-[10px] transition-all border ${
                        settings.soundType === t
                          ? "text-clackr-fg border-clackr-accent/30 bg-clackr-accent/5 font-semibold"
                          : "text-clackr-muted border-clackr-muted/20"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Error beep toggle */}
              <div className="flex items-center justify-between">
                <span>Play Beep on Error</span>
                <button
                  type="button"
                  aria-pressed={settings.errorSoundEnabled}
                  onClick={() => dispatch(toggleErrorSound())}
                  className={`px-3 py-1 rounded transition-all border ${
                    settings.errorSoundEnabled
                      ? "text-clackr-fg border-clackr-accent/30 bg-clackr-accent/5 font-semibold"
                      : "text-clackr-muted border-clackr-muted/20"
                  }`}
                >
                  {settings.errorSoundEnabled ? "On" : "Off"}
                </button>
              </div>
            </div>
          </div>

          {/* Section: Typography and UI controls */}
          <div className="flex flex-col gap-4 border-t border-clackr-muted/10 pt-5">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-clackr-accent flex items-center gap-1.5">
              <Eye className="w-4.5 h-4.5" /> Layout & Typography
            </h3>

            <div className="flex flex-col gap-3 font-mono text-xs text-clackr-muted">
              {/* Virtual Keyboard display */}
              <div className="flex items-center justify-between">
                <span>On-screen Virtual Keyboard</span>
                <button
                  type="button"
                  aria-pressed={settings.keyboardEnabled}
                  onClick={() => dispatch(toggleKeyboard())}
                  className={`px-3 py-1 rounded transition-all border ${
                    settings.keyboardEnabled
                      ? "text-clackr-fg border-clackr-accent/30 bg-clackr-accent/5 font-semibold"
                      : "text-clackr-muted border-clackr-muted/20"
                  }`}
                >
                  {settings.keyboardEnabled ? "Visible" : "Hidden"}
                </button>
              </div>

              {/* Keyboard Size selection */}
              {settings.keyboardEnabled && (
                <div className="flex items-center justify-between">
                  <span>Keyboard Size</span>
                  <div className="flex gap-1" role="toolbar" aria-label="Keyboard size selection">
                    {KEYBOARD_SIZES.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        aria-pressed={(settings.keyboardSize || "medium") === sz}
                        onClick={() => dispatch(setKeyboardSize(sz))}
                        className={`px-2 py-1 rounded text-[10px] transition-all border capitalize ${
                          (settings.keyboardSize || "medium") === sz
                            ? "text-clackr-fg border-clackr-accent/30 bg-clackr-accent/5 font-semibold"
                            : "text-clackr-muted border-clackr-muted/20"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Font Family selection */}
              <div className="flex items-center justify-between">
                <span>Typing Font</span>
                <div className="flex gap-1" role="toolbar" aria-label="Typing font family">
                  <button
                    type="button"
                    aria-pressed={settings.fontFamily === "font-mono"}
                    onClick={() => dispatch(setFontFamily("font-mono"))}
                    className={`px-2 py-1 rounded text-[10px] transition-all border ${
                      settings.fontFamily === "font-mono"
                        ? "text-clackr-fg border-clackr-accent/30 bg-clackr-accent/5 font-semibold"
                        : "text-clackr-muted border-clackr-muted/20"
                    }`}
                  >
                    Mono (JetBrains)
                  </button>
                  <button
                    type="button"
                    aria-pressed={settings.fontFamily === "font-sans"}
                    onClick={() => dispatch(setFontFamily("font-sans"))}
                    className={`px-2 py-1 rounded text-[10px] transition-all border ${
                      settings.fontFamily === "font-sans"
                        ? "text-clackr-fg border-clackr-accent/30 bg-clackr-accent/5 font-semibold"
                        : "text-clackr-muted border-clackr-muted/20"
                    }`}
                  >
                    Sans (Inter)
                  </button>
                </div>
              </div>

              {/* Confetti Effect */}
              <div className="flex items-center justify-between">
                <span>Confetti on Completion</span>
                <button
                  type="button"
                  aria-pressed={settings.confettiEnabled}
                  onClick={() => dispatch(toggleConfetti())}
                  className={`px-3 py-1 rounded transition-all border ${
                    settings.confettiEnabled
                      ? "text-clackr-fg border-clackr-accent/30 bg-clackr-accent/5 font-semibold"
                      : "text-clackr-muted border-clackr-muted/20"
                  }`}
                >
                  {settings.confettiEnabled ? "Enabled" : "Disabled"}
                </button>
              </div>
            </div>
          </div>

          {/* Section: Privacy & Analytics Notice */}
          <div className="flex flex-col gap-2 border-t border-clackr-muted/10 pt-5">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-clackr-accent flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Privacy & Analytics
            </h3>
            <p className="font-sans text-[11px] text-clackr-muted leading-relaxed">
              Your typing results, practice words, and settings stay locally in your browser.
              Aggregate, cookieless traffic stats (page views and approximate country/region) are
              measured via Vercel Web Analytics — no cookies, no personal tracking, and no GPS or
              precise location access. Opening Settings also reads the anonymous global visit
              counter.
            </p>
          </div>

          {/* Section: Reset History */}
          <div className="flex flex-col gap-3 border-t border-clackr-muted/10 pt-5">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-clackr-error flex items-center gap-1.5">
              <Trash2 className="w-4.5 h-4.5" /> Danger Zone
            </h3>
            <div className="flex items-center justify-between text-xs font-mono text-clackr-muted">
              <span>Wipe Personal Best & History</span>
              <button
                type="button"
                onClick={handleWipeHistory}
                className="px-3 py-1.5 rounded bg-clackr-error/10 hover:bg-clackr-error text-clackr-error hover:text-white border border-clackr-error/20 transition-all font-semibold flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear History</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
