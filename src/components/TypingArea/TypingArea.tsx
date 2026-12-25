"use client";

import React, { useRef, useState, useEffect, useCallback, useMemo } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import Word from "../Word/Word";
import { useTypingEngine } from "@/hooks/useTypingEngine";
import { RotateCcw, Keyboard as KeyIcon } from "lucide-react";

const WINDOW_SIZE = 100;
const WINDOW_ADVANCE_THRESHOLD = 60;
const WINDOW_ADVANCE_STEP = 40;
const WINDOW_BACK_BUFFER = 20;

interface TypingAreaProps {
  onRestart: () => void;
}

export default function TypingArea({ onRestart }: TypingAreaProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(true);
  const [localTimer, setLocalTimer] = useState(0);
  const [windowStart, setWindowStart] = useState(0);
  const [isRotating, setIsRotating] = useState(false);

  const handleRestartClick = useCallback(() => {
    setIsRotating(true);
    onRestart();
    setTimeout(() => {
      setIsRotating(false);
    }, 450);
  }, [onRestart]);

  // Granular Redux selectors to optimize rendering and prevent unnecessary keystroke re-renders
  const words = useSelector((state: RootState) => state.test.words);
  const typedWords = useSelector((state: RootState) => state.test.typedWords);
  const status = useSelector((state: RootState) => state.test.status);
  const mode = useSelector((state: RootState) => state.test.mode);
  const duration = useSelector((state: RootState) => state.test.duration);
  const wordCount = useSelector((state: RootState) => state.test.wordCount);
  const startTime = useSelector((state: RootState) => state.test.startTime);
  const currentWordIndex = useSelector((state: RootState) => state.test.currentWordIndex);
  const typedInput = useSelector((state: RootState) => state.test.typedInput);
  const wpmHistory = useSelector((state: RootState) => state.test.wpmHistory);
  const totalKeystrokes = useSelector((state: RootState) => state.test.totalKeystrokes);
  const correctKeystrokes = useSelector((state: RootState) => state.test.correctKeystrokes);

  const fontFamily = useSelector((state: RootState) => state.settings.fontFamily);
  const keyboardSize = useSelector((state: RootState) => state.settings.keyboardSize);
  const keyboardEnabled = useSelector((state: RootState) => state.settings.keyboardEnabled);

  // Live Accuracy calculation (memoized)
  const liveAccuracy = useMemo(() => {
    return totalKeystrokes > 0 ? Math.round((correctKeystrokes / totalKeystrokes) * 100) : 100;
  }, [totalKeystrokes, correctKeystrokes]);

  // Bind custom typing engine hook
  const { handleKeyDown, handleInputChange } = useTypingEngine(inputRef);

  // Bind container click to focus hidden input
  const handleContainerClick = useCallback(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  // Keep a chunked sliding window of rendered words (~100 max instead of 800)
  useEffect(() => {
    if (currentWordIndex === 0) {
      setWindowStart((prev) => (prev === 0 ? prev : 0));
      return;
    }

    setWindowStart((prev) => {
      if (currentWordIndex < prev) {
        return Math.max(0, currentWordIndex - WINDOW_BACK_BUFFER);
      }
      if (
        currentWordIndex - prev >= WINDOW_ADVANCE_THRESHOLD &&
        prev + WINDOW_SIZE < words.length
      ) {
        return Math.max(
          0,
          Math.min(
            words.length - WINDOW_SIZE,
            Math.max(prev + WINDOW_ADVANCE_STEP, currentWordIndex - WINDOW_BACK_BUFFER)
          )
        );
      }
      return prev;
    });
  }, [currentWordIndex, words.length]);

  // Reset window when a brand new word list is loaded
  useEffect(() => {
    setWindowStart(0);
  }, [words]);

  const visibleEnd = Math.min(words.length, windowStart + WINDOW_SIZE);
  const visibleWords = useMemo(
    () => words.slice(windowStart, visibleEnd),
    [words, windowStart, visibleEnd]
  );

  // Direct DOM caret updater (zero React re-render per keystroke)
  const updateCaret = useCallback(() => {
    const container = containerRef.current;
    const caret = caretRef.current;
    if (!container || !caret) return;

    const activeEl = container.querySelector("#active-char") as HTMLElement | null;
    const wrapper = container.parentElement; // The `relative p-2` wrapper that positions the caret
    if (!activeEl || !wrapper) return;

    const activeRect = activeEl.getBoundingClientRect();
    const wrapperRect = wrapper.getBoundingClientRect();

    const leftOffset = activeRect.left - wrapperRect.left;
    const topOffset = activeRect.top - wrapperRect.top;
    const elementHeight = activeRect.height || 26;

    caret.style.height = `${elementHeight - 4}px`;
    caret.style.transform = `translate3d(${leftOffset + 2}px, ${topOffset + 1.5}px, 0)`;
  }, []);

  // Register resize and font-ready listeners once on mount
  useEffect(() => {
    let rafId: number | undefined;
    let isCancelled = false;

    const scheduleCaretUpdate = () => {
      if (rafId !== undefined) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateCaret);
    };

    window.addEventListener("resize", scheduleCaretUpdate);

    if (typeof document !== "undefined" && document.fonts) {
      document.fonts.ready.then(() => {
        if (!isCancelled) scheduleCaretUpdate();
      });
    }

    return () => {
      isCancelled = true;
      if (rafId !== undefined) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", scheduleCaretUpdate);
    };
  }, [updateCaret]);

  // Combined scroll + caret positioning: scroll FIRST (instant), then measure caret
  useEffect(() => {
    const container = containerRef.current;

    // ── Step 1: Instant scroll to keep active word visible ──
    if (container) {
      if (currentWordIndex === 0) {
        container.scrollTop = 0;
      } else {
        const localIndex = currentWordIndex - windowStart;
        const activeWordEl =
          localIndex >= 0 && localIndex < container.children.length
            ? (container.children[localIndex] as HTMLElement)
            : null;
        if (activeWordEl) {
          const wordTop = activeWordEl.offsetTop;
          if (wordTop > 90) {
            container.scrollTo({ top: wordTop - 46, behavior: "auto" });
          } else {
            container.scrollTo({ top: 0, behavior: "auto" });
          }
        }
      }
    }

    // ── Step 2: Measure caret position on next frame (after scroll settles) ──
    const animId = requestAnimationFrame(updateCaret);
    return () => cancelAnimationFrame(animId);
  }, [typedInput, currentWordIndex, status, windowStart, fontFamily, keyboardSize, keyboardEnabled, updateCaret]);

  // Re-focus helpers
  const handleFocus = useCallback(() => setIsFocused(true), []);
  const handleBlur = useCallback(() => setIsFocused(false), []);

  // Auto-focus on load or status change
  useEffect(() => {
    if (status === "idle" || status === "running") {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }
  }, [status]);

  // Unified window-level keypress listener to capture focus if user types when blurred
  useEffect(() => {
    const handleWindowKeyDown = (e: KeyboardEvent) => {
      if (isFocused) return;

      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === "input" || activeTag === "textarea" || activeTag === "select" || activeTag === "button") {
        return;
      }
      
      const ignoredKeys = ["Alt", "Control", "Shift", "Meta", "Escape", "Tab", "CapsLock"];
      if (ignoredKeys.includes(e.key)) return;

      if (inputRef.current) {
        inputRef.current.focus();
      }
    };

    window.addEventListener("keydown", handleWindowKeyDown);
    return () => window.removeEventListener("keydown", handleWindowKeyDown);
  }, [isFocused]);

  // Precise local timer ticking for WPM/countdown displays
  useEffect(() => {
    if (status !== "running" || !startTime) {
      setLocalTimer(0);
      return;
    }

    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      setLocalTimer(elapsed);
    }, 200);

    return () => clearInterval(interval);
  }, [status, startTime]);

  // Calculate live numbers
  const displayTimer = useMemo(() => {
    if (mode === "time") {
      if (status === "running") {
        return Math.max(0, duration - localTimer);
      }
      return duration;
    } else {
      if (status === "running") {
        return localTimer;
      }
      return 0;
    }
  }, [mode, status, duration, localTimer]);

  const liveWpm = useMemo(() => {
    if (wpmHistory.length > 0) {
      return wpmHistory[wpmHistory.length - 1].wpm;
    }
    return 0;
  }, [wpmHistory]);

  // Dynamic height configuration based on keyboard size
  const containerHeightClass = useMemo(() => {
    if (!keyboardEnabled) return "max-h-[145px]";
    if (keyboardSize === "large") return "max-h-[75px]";
    if (keyboardSize === "medium") return "max-h-[110px]";
    return "max-h-[145px]";
  }, [keyboardEnabled, keyboardSize]);

  return (
    <div 
      id="typing-area-container" 
      className={`w-full flex flex-col gap-2.5 select-none relative focus:outline-none ${!keyboardEnabled ? "flex-1" : ""}`}
      role="region"
      aria-label="Typing test area"
    >
      {/* Live Stats Dashboard */}
      <div className="flex justify-center gap-12 md:gap-20 items-center w-full max-w-2xl mx-auto pt-5 pb-1 select-none">
        {/* Column 1: WPM */}
        <div className="flex flex-col items-center min-w-[70px]">
          <span className="font-mono text-[9px] md:text-[10px] text-clackr-muted uppercase tracking-widest mb-1 leading-none">
            wpm
          </span>
          <span className="font-mono text-2xl md:text-3xl font-extrabold text-clackr-accent leading-none">
            {status === "idle" ? 0 : liveWpm}
          </span>
        </div>

        {/* Column 2: Accuracy */}
        <div className="flex flex-col items-center min-w-[70px]">
          <span className="font-mono text-[9px] md:text-[10px] text-clackr-muted uppercase tracking-widest mb-1 leading-none">
            accuracy
          </span>
          <span className="font-mono text-2xl md:text-3xl font-extrabold text-clackr-fg leading-none flex items-baseline justify-center">
            {liveAccuracy}
            <span className="text-clackr-muted text-xs md:text-sm font-semibold ml-0.5">%</span>
          </span>
        </div>

        {/* Column 3: Timer */}
        <div className="flex flex-col items-center min-w-[70px]">
          <span className="font-mono text-[9px] md:text-[10px] text-clackr-muted uppercase tracking-widest mb-1 leading-none">
            {mode === "time" ? "time left" : "time"}
          </span>
          <span className="font-mono text-2xl md:text-3xl font-extrabold text-clackr-fg leading-none flex items-baseline justify-center">
            {displayTimer}
            <span className="text-clackr-muted text-xs md:text-sm font-semibold ml-0.5">s</span>
          </span>
        </div>

        {/* Column 4: Progress (Only in words / quote modes) */}
        {(mode === "words" || mode === "quote") && (
          <div className="flex flex-col items-center min-w-[80px]">
            <span className="font-mono text-[9px] md:text-[10px] text-clackr-muted uppercase tracking-widest mb-1 leading-none">
              progress
            </span>
            <span className="font-mono text-2xl md:text-3xl font-extrabold text-clackr-fg leading-none flex items-baseline justify-center">
              {currentWordIndex}
              <span className="text-clackr-muted text-xs md:text-sm font-medium ml-0.5">
                /{mode === "words" ? wordCount : words.length}
              </span>
            </span>
          </div>
        )}
      </div>

      <div className={`relative w-full ${!keyboardEnabled ? "flex-1 flex flex-col justify-start pt-8 md:pt-16" : ""}`}>
        <div
          onClick={handleContainerClick}
          className="relative p-2 cursor-text flex items-center justify-center w-full"
        >
          {/* Input field capturing desktop physical keys and mobile soft keyboard (Gboard / iOS) */}
          <input
            ref={inputRef}
            type="text"
            inputMode="text"
            value={typedInput}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            onBlur={handleBlur}
            aria-label="Typing test input buffer"
            className="absolute inset-0 opacity-0 cursor-text w-full h-full text-base z-20"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck="false"
          />

          {/* Words wrap box */}
          <div
            ref={containerRef}
            className={`w-full max-w-6xl mx-auto flex flex-wrap gap-x-[10px] gap-y-0 ${containerHeightClass} overflow-hidden leading-tight px-1 select-none ${fontFamily} ${!isFocused ? "blur-[3px] select-none pointer-events-none" : ""}`}
          >
            {visibleWords.map((word, offset) => {
              const globalIdx = windowStart + offset;
              const isActive = globalIdx === currentWordIndex;
              const isCompleted = globalIdx < currentWordIndex;
              const typed = isActive
                ? typedInput
                : isCompleted
                ? typedWords[globalIdx] || ""
                : "";

              return (
                <Word
                  key={`word-${globalIdx}`}
                  word={word}
                  isActive={isActive}
                  isCompleted={isCompleted}
                  typed={typed}
                />
              );
            })}
          </div>

          {/* Dynamic Smooth Caret — always mounted so ref pre-positions before keystroke #1 */}
          <div
            ref={caretRef}
            className="absolute w-[2.5px] bg-clackr-accent rounded-full pointer-events-none z-10"
            style={{
              left: 0,
              top: 0,
              height: "22px",
              opacity: isFocused && status === "running" ? 1 : 0,
              transition: "transform 130ms cubic-bezier(0.075, 0.82, 0.165, 1), height 100ms ease, opacity 120ms ease",
            }}
          />
        </div>

        {/* Restart Button Shortcut indicator */}
        <div className="flex justify-center items-center py-1">
          <button
            type="button"
            onClick={handleRestartClick}
            onMouseDown={(e) => e.preventDefault()}
            title="Restart Test (Tab)"
            aria-label="Restart test"
            className="p-2 rounded-xl text-clackr-muted hover:text-clackr-fg hover:bg-clackr-fg/5 transition-all flex items-center justify-center font-mono text-xs"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isRotating ? "animate-spin-once" : ""}`} />
          </button>
        </div>

        {/* Blur Focus Overlay */}
        {!isFocused && (
          <div 
            onClick={handleContainerClick}
            className={`absolute inset-0 z-30 flex flex-col items-center bg-clackr-bg/80 backdrop-blur-[4px] transition-all duration-300 rounded-2xl cursor-pointer ${
              !keyboardEnabled ? "justify-start pt-24 md:pt-32" : "justify-center"
            }`}
          >
            <div className="flex flex-col items-center gap-3 text-center px-4">
              <div className="p-3 rounded-full bg-clackr-accent/10 text-clackr-accent animate-bounce">
                <KeyIcon className="w-6 h-6" />
              </div>
              <p className="font-mono text-sm text-clackr-fg font-semibold">
                Click or press any key to focus typing
              </p>
              <span className="font-mono text-[10px] text-clackr-muted uppercase tracking-wider">
                typing is suspended
              </span>
              
              <div className="flex items-center gap-4 mt-2.5 font-mono text-[11px] select-none">
                <span className="flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 rounded bg-clackr-fg/5 border border-clackr-muted/15 font-sans text-[10px] font-bold text-clackr-accent shadow-sm">tab</kbd>
                  <span className="text-clackr-muted">to refresh</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 rounded bg-clackr-fg/5 border border-clackr-muted/15 font-sans text-[10px] font-bold text-clackr-accent shadow-sm">esc</kbd>
                  <span className="text-clackr-muted">for settings</span>
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
