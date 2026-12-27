import { useCallback, useEffect, useMemo, useState } from "react";

import { THEME_KEY, ThemeContext } from "./theme-context";

const THEME_COLORS = {
  light: "#f6f2e9",
  dark: "#171512",
};

const readStoredTheme = () => {
  try {
    const stored = localStorage.getItem(THEME_KEY);

    if (stored === "light" || stored === "dark") {
      return stored;
    }
  } catch {
    // Storage can be unavailable in private or restricted contexts.
  }

  // Field Notes v2 is light-first; dark espresso is an explicit choice.
  return "light";
};

const persistTheme = (theme) => {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage failures; the theme still applies for this session.
  }
};

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readStoredTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;

    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", THEME_COLORS[theme]);
  }, [theme]);

  const setTheme = useCallback((nextTheme) => {
    const value = nextTheme === "dark" ? "dark" : "light";
    persistTheme(value);
    setThemeState(value);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((current) => {
      const next = current === "dark" ? "light" : "dark";
      persistTheme(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
