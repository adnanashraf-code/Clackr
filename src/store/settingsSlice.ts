import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface SettingsState {
  theme: "carbon" | "serika" | "nord" | "sakura" | "midnight" | "monokai";
  soundEnabled: boolean;
  soundType: "clack" | "mechanical" | "bubble";
  soundVolume: number;
  errorSoundEnabled: boolean;
  keyboardEnabled: boolean;
  keyboardSize: "small" | "medium" | "large";
  realtimeWpm: boolean;
  fontFamily: "font-mono" | "font-sans";
  confettiEnabled: boolean;
}

const initialState: SettingsState = {
  theme: "midnight",
  soundEnabled: true,
  soundType: "mechanical",
  soundVolume: 0.5,
  errorSoundEnabled: true,
  keyboardEnabled: true,
  keyboardSize: "medium",
  realtimeWpm: true,
  fontFamily: "font-mono",
  confettiEnabled: true,
};

const VALID_THEMES = new Set<SettingsState["theme"]>([
  "carbon",
  "serika",
  "nord",
  "sakura",
  "midnight",
  "monokai",
]);
const VALID_SOUND_TYPES = new Set<SettingsState["soundType"]>([
  "clack",
  "mechanical",
  "bubble",
]);
const VALID_KEYBOARD_SIZES = new Set<SettingsState["keyboardSize"]>([
  "small",
  "medium",
  "large",
]);
const VALID_FONT_FAMILIES = new Set<SettingsState["fontFamily"]>([
  "font-mono",
  "font-sans",
]);

function saveSettings(state: SettingsState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("clackr-settings", JSON.stringify(state));
  } catch (e) {
    console.error("Failed to save settings:", e);
  }
}

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    setTheme(state, action: PayloadAction<SettingsState["theme"]>) {
      if (!VALID_THEMES.has(action.payload)) return;
      state.theme = action.payload;
      if (typeof window !== "undefined") {
        document.documentElement.setAttribute("data-theme", action.payload);
      }
      saveSettings(state);
    },
    toggleSound(state) {
      state.soundEnabled = !state.soundEnabled;
      saveSettings(state);
    },
    setSoundType(state, action: PayloadAction<SettingsState["soundType"]>) {
      if (!VALID_SOUND_TYPES.has(action.payload)) return;
      state.soundType = action.payload;
      saveSettings(state);
    },
    setSoundVolume(state, action: PayloadAction<number>) {
      if (!Number.isFinite(action.payload)) return;
      state.soundVolume = Math.max(0, Math.min(1, action.payload));
      saveSettings(state);
    },
    toggleErrorSound(state) {
      state.errorSoundEnabled = !state.errorSoundEnabled;
      saveSettings(state);
    },
    toggleKeyboard(state) {
      state.keyboardEnabled = !state.keyboardEnabled;
      saveSettings(state);
    },
    setKeyboardSize(state, action: PayloadAction<SettingsState["keyboardSize"]>) {
      if (!VALID_KEYBOARD_SIZES.has(action.payload)) return;
      state.keyboardSize = action.payload;
      saveSettings(state);
    },
    toggleRealtimeWpm(state) {
      state.realtimeWpm = !state.realtimeWpm;
      saveSettings(state);
    },
    setFontFamily(state, action: PayloadAction<SettingsState["fontFamily"]>) {
      if (!VALID_FONT_FAMILIES.has(action.payload)) return;
      state.fontFamily = action.payload;
      saveSettings(state);
    },
    toggleConfetti(state) {
      state.confettiEnabled = !state.confettiEnabled;
      saveSettings(state);
    },
    loadSettings(state) {
      if (typeof window !== "undefined") {
        try {
          const saved = localStorage.getItem("clackr-settings");
          if (saved) {
            const parsed = JSON.parse(saved) as Partial<SettingsState>;
            if (parsed && typeof parsed === "object") {
              if (parsed.theme && VALID_THEMES.has(parsed.theme)) {
                state.theme = parsed.theme;
              }
              if (typeof parsed.soundEnabled === "boolean") {
                state.soundEnabled = parsed.soundEnabled;
              }
              if (parsed.soundType && VALID_SOUND_TYPES.has(parsed.soundType)) {
                state.soundType = parsed.soundType;
              }
              if (
                typeof parsed.soundVolume === "number" &&
                Number.isFinite(parsed.soundVolume)
              ) {
                state.soundVolume = Math.max(0, Math.min(1, parsed.soundVolume));
              }
              if (typeof parsed.errorSoundEnabled === "boolean") {
                state.errorSoundEnabled = parsed.errorSoundEnabled;
              }
              if (typeof parsed.keyboardEnabled === "boolean") {
                state.keyboardEnabled = parsed.keyboardEnabled;
              }
              if (
                parsed.keyboardSize &&
                VALID_KEYBOARD_SIZES.has(parsed.keyboardSize)
              ) {
                state.keyboardSize = parsed.keyboardSize;
              }
              if (typeof parsed.realtimeWpm === "boolean") {
                state.realtimeWpm = parsed.realtimeWpm;
              }
              if (
                parsed.fontFamily &&
                VALID_FONT_FAMILIES.has(parsed.fontFamily)
              ) {
                state.fontFamily = parsed.fontFamily;
              }
              if (typeof parsed.confettiEnabled === "boolean") {
                state.confettiEnabled = parsed.confettiEnabled;
              }
            }

            document.documentElement.setAttribute("data-theme", state.theme);
          }
        } catch (e) {
          console.error("Failed to load settings:", e);
        }
      }
    },
  },
});

export const {
  setTheme,
  toggleSound,
  setSoundType,
  setSoundVolume,
  toggleErrorSound,
  toggleKeyboard,
  setKeyboardSize,
  toggleRealtimeWpm,
  setFontFamily,
  toggleConfetti,
  loadSettings,
} = settingsSlice.actions;

export default settingsSlice.reducer;
