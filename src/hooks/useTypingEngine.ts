"use client";

import { useEffect, useRef, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import {
  startTest,
  typeChar,
  backspace,
  finishTest,
  recordHistoryPoint,
  initTest,
} from "@/store/testSlice";
import { soundManager } from "@/lib/soundManager";
import { calculateWpm, calculateRawWpm, getCharStats } from "@/lib/statsCalculator";
import { generateWords } from "@/lib/wordGenerator";
import { triggerConfetti } from "@/lib/confetti";

export function useTypingEngine(inputRef: React.RefObject<HTMLInputElement | null>) {
  const dispatch = useDispatch();
  
  // Granular Redux selectors to optimize rendering
  const status = useSelector((state: RootState) => state.test.status);
  const mode = useSelector((state: RootState) => state.test.mode);
  const duration = useSelector((state: RootState) => state.test.duration);
  const wordCount = useSelector((state: RootState) => state.test.wordCount);
  const difficulty = useSelector((state: RootState) => state.test.difficulty);
  const punctuation = useSelector((state: RootState) => state.test.punctuation);
  const numbers = useSelector((state: RootState) => state.test.numbers);
  const capitals = useSelector((state: RootState) => state.test.capitals);
  const words = useSelector((state: RootState) => state.test.words);
  const typedWords = useSelector((state: RootState) => state.test.typedWords);
  const currentWordIndex = useSelector((state: RootState) => state.test.currentWordIndex);
  const typedInput = useSelector((state: RootState) => state.test.typedInput);
  const startTime = useSelector((state: RootState) => state.test.startTime);
  const totalKeystrokes = useSelector((state: RootState) => state.test.totalKeystrokes);

  const soundEnabled = useSelector((state: RootState) => state.settings.soundEnabled);
  const soundType = useSelector((state: RootState) => state.settings.soundType);
  const soundVolume = useSelector((state: RootState) => state.settings.soundVolume);
  const errorSoundEnabled = useSelector((state: RootState) => state.settings.errorSoundEnabled);
  const confettiEnabled = useSelector((state: RootState) => state.settings.confettiEnabled);

  // Keep references to avoid stale closures in intervals
  const statusRef = useRef(status);
  const startTimeRef = useRef(startTime);
  const wordsRef = useRef(words);
  const typedWordsRef = useRef(typedWords);
  const typedInputRef = useRef(typedInput);
  const currentWordIndexRef = useRef(currentWordIndex);
  const totalKeystrokesRef = useRef(totalKeystrokes);

  useEffect(() => {
    statusRef.current = status;
    startTimeRef.current = startTime;
    wordsRef.current = words;
    typedWordsRef.current = typedWords;
    typedInputRef.current = typedInput;
    currentWordIndexRef.current = currentWordIndex;
    totalKeystrokesRef.current = totalKeystrokes;
  }, [status, startTime, words, typedWords, typedInput, currentWordIndex, totalKeystrokes]);

  // Audio trigger helper
  const playKeystrokeSound = useCallback(
    (isCorrect: boolean, key: string = "") => {
      if (!soundEnabled) return;
      if (!isCorrect && errorSoundEnabled) {
        soundManager.playSound("error", soundVolume);
      } else {
        soundManager.playSound(soundType, soundVolume, key);
      }
    },
    [soundEnabled, errorSoundEnabled, soundVolume, soundType]
  );

  // Reset/Generate words
  const handleReset = useCallback(() => {
    const newWords = generateWords({
      mode,
      difficulty,
      punctuation,
      numbers,
      capitals,
      wordCount,
    });
    dispatch(initTest(newWords));
    if (inputRef.current) {
      inputRef.current.value = "";
      inputRef.current.focus();
    }
  }, [dispatch, mode, difficulty, punctuation, numbers, capitals, wordCount, inputRef]);

  // Keep word generation controlled from page.tsx so remounts (e.g. Restart) preserve the word list
  // while keeping handleReset exported for callers that explicitly request a fresh pool.

  // Keystroke Handler
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      // Ignore Escape and Tab in typing handler
      if (e.key === "Escape" || e.key === "Tab") {
        return;
      }

      // Ignore modifiers
      if (e.ctrlKey || e.altKey || e.metaKey || e.key === "Shift") {
        return;
      }

      const currentStatus = statusRef.current;
      if (currentStatus === "finished") {
        return;
      }
      
      // Start test on first key press
      const isTypingKey = e.key === " " || e.key === "Backspace" || e.key.length === 1;
      if (currentStatus === "idle" && isTypingKey) {
        dispatch(startTest());
      }

      if (e.key === "Backspace") {
        e.preventDefault();
        dispatch(backspace());
        playKeystrokeSound(true, "Backspace");
        return;
      }

      if (e.key === " ") {
        e.preventDefault();
        
        const activeWord = wordsRef.current[currentWordIndexRef.current] || "";
        const isWordCorrect = typedInputRef.current === activeWord;
        
        dispatch(typeChar(" "));
        playKeystrokeSound(isWordCorrect, " ");
        return;
      }

      // If single character key
      if (e.key.length === 1) {
        e.preventDefault();
        
        const activeWord = wordsRef.current[currentWordIndexRef.current] || "";
        const expectedChar = activeWord[typedInputRef.current.length];
        const isCorrect = e.key === expectedChar;
        
        dispatch(typeChar(e.key));
        playKeystrokeSound(isCorrect, e.key);
      }
    },
    [dispatch, playKeystrokeSound]
  );

  // Input Change Handler for Mobile Soft Keyboards (Gboard / Samsung / iOS Keyboard)
  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (statusRef.current === "finished") {
        return;
      }

      const newValue = e.target.value;
      const prevValue = typedInputRef.current;

      // Start test on first input
      if (statusRef.current === "idle" && newValue.length > 0) {
        dispatch(startTest());
      }

      if (newValue.length > prevValue.length) {
        // New character(s) typed (e.g. Gboard autocomplete, trailing space, or paste)
        const addedChars = newValue.slice(prevValue.length);
        let runningInput = prevValue;
        let runningWordIdx = currentWordIndexRef.current;

        for (const char of addedChars) {
          if (runningWordIdx >= wordsRef.current.length) {
            break;
          }
          const activeWord = wordsRef.current[runningWordIdx] || "";
          if (char === " ") {
            // Ignore leading/consecutive spaces (matches testSlice.ts)
            if (runningInput.length === 0) {
              continue;
            }
            const isWordCorrect = runningInput === activeWord;
            dispatch(typeChar(" "));
            playKeystrokeSound(isWordCorrect, " ");
            runningInput = "";
            runningWordIdx += 1;
          } else {
            const expectedChar = activeWord[runningInput.length];
            const isCorrect = char === expectedChar;
            dispatch(typeChar(char));
            playKeystrokeSound(isCorrect, char);
            runningInput += char;

            // Stop if last word completed (matches testSlice.ts auto-finish)
            if (
              runningWordIdx === wordsRef.current.length - 1 &&
              runningInput === activeWord
            ) {
              break;
            }
          }
        }

        // Keep refs immediately in sync for back-to-back input events in the same frame
        typedInputRef.current = runningInput;
        currentWordIndexRef.current = runningWordIdx;
      } else if (newValue.length < prevValue.length) {
        // Backspace pressed on soft keyboard
        const deleteCount = prevValue.length - newValue.length;
        for (let i = 0; i < deleteCount; i++) {
          dispatch(backspace());
        }
        playKeystrokeSound(true, "Backspace");
        typedInputRef.current = newValue;
      }
    },
    [dispatch, playKeystrokeSound]
  );

  // Drift-free wall-clock Timer & WPM History tracker (synced with TypingArea displayTimer)
  useEffect(() => {
    if (status !== "running" || !startTime) return;

    let lastRecordedSecond = 0;

    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      if (elapsed <= lastRecordedSecond) return;

      lastRecordedSecond = elapsed;
      const recordedTime = mode === "time" ? Math.min(elapsed, duration) : elapsed;

      // Calculate current stats for history point
      const { correct } = getCharStats(
        wordsRef.current,
        typedWordsRef.current,
        typedInputRef.current,
        currentWordIndexRef.current
      );

      const currentWpm = calculateWpm(correct, recordedTime);
      const currentRaw = calculateRawWpm(totalKeystrokesRef.current, recordedTime);

      dispatch(
        recordHistoryPoint({
          time: recordedTime,
          wpm: currentWpm,
          rawWpm: currentRaw,
        })
      );

      // Finish conditions for Time mode
      if (mode === "time" && elapsed >= duration) {
        dispatch(finishTest());
        clearInterval(interval);
      }
    }, 250);

    return () => clearInterval(interval);
  }, [status, startTime, mode, duration, dispatch]);

  // Trigger confetti animation when test finishes
  useEffect(() => {
    if (status === "finished" && confettiEnabled) {
      triggerConfetti();
    }
  }, [status, confettiEnabled]);

  return {
    handleReset,
    handleKeyDown,
    handleInputChange,
  };
}
