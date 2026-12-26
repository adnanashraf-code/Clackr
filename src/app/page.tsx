"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { initTest, resetTest } from "@/store/testSlice";
import { toggleKeyboard } from "@/store/settingsSlice";
import { generateWords } from "@/lib/wordGenerator";
import { soundManager } from "@/lib/soundManager";

import Layout from "@/components/Layout/Layout";
import TypingArea from "@/components/TypingArea/TypingArea";
import VirtualKeyboard from "@/components/VirtualKeyboard/VirtualKeyboard";

const ResultsPanel = dynamic(() => import("@/components/ResultsPanel/ResultsPanel"), {
  ssr: false,
  loading: () => (
    <div className="flex-1 flex items-center justify-center font-mono text-xs text-clackr-muted animate-pulse">
      Loading performance report...
    </div>
  ),
});
const SettingsModal = dynamic(() => import("@/components/SettingsModal/SettingsModal"), {
  ssr: false,
});
const HistoryModal = dynamic(() => import("@/components/HistoryModal/HistoryModal"), {
  ssr: false,
});
const CustomTestModal = dynamic(() => import("@/components/CustomTestModal/CustomTestModal"), {
  ssr: false,
});

export default function Home() {
  const dispatch = useDispatch();
  const { status, mode, difficulty, punctuation, numbers, capitals, wordCount, words } = useSelector(
    (state: RootState) => state.test
  );
  const { keyboardEnabled } = useSelector((state: RootState) => state.settings);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isCustomOpen, setIsCustomOpen] = useState(false);

  // Keep ref of modal states for global hotkey handling without listener thrashing
  const modalsOpenRef = useRef(false);
  modalsOpenRef.current = isSettingsOpen || isHistoryOpen || isCustomOpen;

  // Handler to retry the exact same word list
  const handleRestart = useCallback(() => {
    dispatch(resetTest());
  }, [dispatch]);

  // Handler to generate a brand new word list
  const handleNextTest = useCallback(() => {
    const newWords = generateWords({
      mode,
      difficulty,
      punctuation,
      numbers,
      capitals,
      wordCount,
    });
    dispatch(initTest(newWords));
  }, [mode, difficulty, punctuation, numbers, capitals, wordCount, dispatch]);

  const configKey = `${mode}|${difficulty}|${punctuation}|${numbers}|${capitals}|${wordCount}`;
  const hasInitializedRef = useRef(false);
  const prevConfigRef = useRef(configKey);
  const prevWordsRef = useRef(words);

  // Single source of truth for initial & config-change word generation.
  // Preserves the exact same word list on Restart and avoids overwriting CustomTestModal words.
  useEffect(() => {
    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true;
      prevConfigRef.current = configKey;
      prevWordsRef.current = words;
      handleNextTest();
      return;
    }

    if (words.length === 0) {
      prevConfigRef.current = configKey;
      handleNextTest();
      return;
    }

    const configChanged = configKey !== prevConfigRef.current;
    const wordsAlreadyReplaced = words !== prevWordsRef.current;

    prevWordsRef.current = words;

    if (configChanged) {
      prevConfigRef.current = configKey;
      if (!wordsAlreadyReplaced) {
        handleNextTest();
      }
    }
  }, [configKey, words, handleNextTest]);

  // Global hotkeys (Esc for settings, K for keyboard toggles, Tab to restart)
  useEffect(() => {
    const handleGlobalKeys = (e: KeyboardEvent) => {
      // Toggle settings modal with Escape
      if (e.key === "Escape") {
        if (status === "running") return;
        e.preventDefault();
        soundManager.playSound(undefined, undefined, "Escape");
        setIsSettingsOpen((prev) => !prev);
        setIsHistoryOpen(false);
        setIsCustomOpen(false);
        return;
      }

      // Tab key quick restart (works in all test states)
      if (e.key === "Tab") {
        if (modalsOpenRef.current) return;
        e.preventDefault();
        soundManager.playSound(undefined, undefined, "Tab");
        if (status === "finished") {
          handleRestart();
        } else {
          handleNextTest();
        }
        return;
      }

      // If typing test is actively running, don't allow hotkeys
      if (status === "running") return;

      // Check if user is typing in settings/inputs
      const active = document.activeElement;
      if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA")) {
        return;
      }

      // K toggle virtual keyboard view
      if (e.key === "k" || e.key === "K") {
        e.preventDefault();
        dispatch(toggleKeyboard());
      }
    };

    window.addEventListener("keydown", handleGlobalKeys);
    return () => window.removeEventListener("keydown", handleGlobalKeys);
  }, [status, handleRestart, handleNextTest, dispatch]);

  return (
    <Layout
      onOpenSettings={() => setIsSettingsOpen(true)}
      onOpenHistory={() => setIsHistoryOpen(true)}
      onOpenCustomTest={() => setIsCustomOpen(true)}
      onClickLogo={handleNextTest}
      scrollable={status === "finished"}
    >
      <h1 className="sr-only">clackr — Minimal Distraction-Free Typing Speed Test</h1>
      {status === "finished" ? (
        <ResultsPanel
          onRestart={handleRestart}
          onNextTest={handleNextTest}
        />
      ) : (
        <div className={`flex flex-col items-center w-full h-full pb-2 overflow-hidden ${
          keyboardEnabled ? "justify-center gap-12 lg:gap-8" : "flex-1"
        }`}>
          {/* Core typing speed test box */}
          <TypingArea onRestart={handleNextTest} />

          {/* Interactive Mechanical Keyboard */}
          <VirtualKeyboard />
        </div>
      )}

      {/* Subtle crawlable links (fade out completely while actively typing) */}
      <nav
        aria-label="Site resources"
        className={`flex items-center justify-center gap-3 pt-1 font-mono text-[10px] text-clackr-muted/60 transition-opacity duration-300 select-none ${
          status === "running" ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <Link href="/guide" className="hover:text-clackr-fg transition-colors">
          Guide &amp; FAQ
        </Link>
        <span aria-hidden="true" className="opacity-40">
          ·
        </span>
        <Link href="/privacy" className="hover:text-clackr-fg transition-colors">
          Privacy
        </Link>
      </nav>

      {/* Application Modals (mounted conditionally so chunks load only on open) */}
      {isSettingsOpen && (
        <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      )}
      {isHistoryOpen && (
        <HistoryModal isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)} />
      )}
      {isCustomOpen && (
        <CustomTestModal isOpen={isCustomOpen} onClose={() => setIsCustomOpen(false)} />
      )}
    </Layout>
  );
}
