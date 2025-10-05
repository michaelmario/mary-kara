import { defineStore } from 'pinia';
import { ref, watch } from 'vue';

type ThemeType = 'light' | 'dark' | 'neon';

export const useThemeStore = defineStore('theme', () => {
  // Initialize theme from localStorage or default to light
  const storedTheme = localStorage.getItem('theme') as ThemeType;
  const currentTheme = ref<ThemeType>(storedTheme || 'light');

  // Theme definitions
  const themes = {
    light: {
      primary: '#6366f1', // Indigo
      secondary: '#ec4899', // Pink
      accent: '#8b5cf6', // Purple
      background: '#f9fafb', // Light gray
      surface: '#ffffff', // White
      text: '#1f2937', // Dark gray
      textLight: '#6b7280', // Medium gray
      danger: '#ef4444', // Red
      success: '#10b981', // Green
      warning: '#f59e0b', // Amber
      border: '#e5e7eb', // Light gray
      cardBg: '#ffffff', // White
      navBg: '#1f2937', // Dark gray
      navText: '#ffffff', // White
    },
    dark: {
      primary: '#818cf8', // Lighter indigo
      secondary: '#f472b6', // Lighter pink
      accent: '#a78bfa', // Lighter purple
      background: '#111827', // Very dark gray
      surface: '#1f2937', // Dark gray
      text: '#f9fafb', // Very light gray
      textLight: '#9ca3af', // Light gray
      danger: '#f87171', // Lighter red
      success: '#34d399', // Lighter green
      warning: '#fbbf24', // Lighter amber
      border: '#374151', // Dark gray
      cardBg: '#1f2937', // Dark gray
      navBg: '#111827', // Very dark gray
      navText: '#f9fafb', // Very light gray
    },
    neon: {
      primary: '#00ffff', // Cyan
      secondary: '#ff00ff', // Magenta
      accent: '#ffff00', // Yellow
      background: '#0f172a', // Very dark blue
      surface: '#1e293b', // Dark blue
      text: '#ffffff', // White
      textLight: '#94a3b8', // Light blue gray
      danger: '#ff0000', // Red
      success: '#00ff00', // Green
      warning: '#ff9900', // Orange
      border: '#334155', // Dark blue gray
      cardBg: '#1e293b', // Dark blue
      navBg: '#000000', // Black
      navText: '#00ffff', // Cyan
    }
  };

  // Apply theme to CSS variables
  const applyTheme = (theme: ThemeType) => {
    const root = document.documentElement;
    const themeColors = themes[theme];
    
    for (const [key, value] of Object.entries(themeColors)) {
      // Convert camelCase to kebab-case for CSS variables
      const cssVar = key.replace(/([A-Z])/g, '-$1').toLowerCase();
      root.style.setProperty(`--${cssVar}`, value);
    }
    
    // Add theme class to body for additional styling
    document.body.className = `theme-${theme}`;
    
    // Store theme preference
    localStorage.setItem('theme', theme);
  };

  // Set theme
  const setTheme = (theme: ThemeType) => {
    currentTheme.value = theme;
    applyTheme(theme);
  };

  // Toggle between themes
  const toggleTheme = () => {
    const themeOrder: ThemeType[] = ['light', 'dark', 'neon'];
    const currentIndex = themeOrder.indexOf(currentTheme.value);
    const nextIndex = (currentIndex + 1) % themeOrder.length;
    const nextTheme = themeOrder[nextIndex];
    if (nextTheme) {
      setTheme(nextTheme);
    }
  };

  // Apply theme on store initialization
  applyTheme(currentTheme.value);

  // Watch for theme changes
  watch(currentTheme, (newTheme) => {
    applyTheme(newTheme);
  });

  return {
    currentTheme,
    setTheme,
    toggleTheme
  };
});