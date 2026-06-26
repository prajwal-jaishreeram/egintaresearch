"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

function SunIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="theme-icon">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.56 1.56M17.51 17.51l1.56 1.56M2 12h2.2M19.8 12H22M4.93 19.07l1.56-1.56M17.51 6.49l1.56-1.56" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="theme-icon">
      <path d="M20.35 14.55A8.4 8.4 0 0 1 9.45 3.65 8.4 8.4 0 1 0 20.35 14.55Z" />
    </svg>
  );
}

export function ThemeController() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const saved = window.localStorage.getItem("eginta-theme") as Theme | null;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial = saved || (prefersDark ? "dark" : "light");
    setTheme(initial);
    document.documentElement.dataset.theme = initial;
  }, []);

  const updateTheme = (nextTheme: Theme) => {
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("eginta-theme", nextTheme);
  };

  return (
    <div className="theme-switch" role="group" aria-label="Theme">
      <button
        className="theme-button"
        type="button"
        aria-label="Use light theme"
        aria-pressed={theme === "light"}
        onClick={() => updateTheme("light")}
      >
        <SunIcon />
      </button>
      <button
        className="theme-button"
        type="button"
        aria-label="Use dark theme"
        aria-pressed={theme === "dark"}
        onClick={() => updateTheme("dark")}
      >
        <MoonIcon />
      </button>
    </div>
  );
}
