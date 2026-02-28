import React, { createContext, useState, useContext } from 'react';

export const themes = {
  default: { name: 'Red', color: '#f87171', bg: 'bg-red-400' },
  blue: { name: 'Ocean', color: '#3b82f6', bg: 'bg-blue-500' },
  green: { name: 'Forest', color: '#10b981', bg: 'bg-emerald-500' },
  purple: { name: 'Grape', color: '#8b5cf6', bg: 'bg-violet-500' },
  orange: { name: 'Sunset', color: '#f97316', bg: 'bg-orange-500' },
};

type ThemeType = typeof themes.default;

interface ThemeContextType {
  theme: ThemeType;
  setThemeName: (name: keyof typeof themes) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: themes.default,
  setThemeName: () => {},
});

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [themeName, setThemeName] = useState<keyof typeof themes>('default');

  return (
    <ThemeContext.Provider value={{ theme: themes[themeName], setThemeName }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);