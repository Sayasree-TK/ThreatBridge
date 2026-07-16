/**
 * ThreatBridge AI Theme Configuration
 * Premium dark-first cybersecurity aesthetic
 */

export const themeConfig = {
  dark: {
    name: "Dark",
    colors: {
      // Primary
      background: "#000000", // rgb(0, 0, 0)
      surface: "#0A0A0A",
      surfaceSecondary: "#111111",
      border: "#1A1A1A",

      // Accents
      primary: "#2563EB", // Accent Blue
      success: "#22C55E",
      warning: "#F59E0B",
      danger: "#EF4444",

      // Text
      textPrimary: "#FFFFFF",
      textSecondary: "#A1A1AA",
      textTertiary: "#71717A",

      // Semantic
      error: "#EF4444",
      info: "#3B82F6",
    },
    shadows: {
      sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      md: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
      lg: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
      xl: "0 20px 25px -5px rgb(0 0 0 / 0.1)",
    },
  },

  light: {
    name: "Light",
    colors: {
      // Primary
      background: "#FFFFFF",
      surface: "#F8FAFC",
      surfaceSecondary: "#F1F5F9",
      border: "#E2E8F0",

      // Accents
      primary: "#2563EB",
      success: "#16A34A",
      warning: "#D97706",
      danger: "#DC2626",

      // Text
      textPrimary: "#0F172A",
      textSecondary: "#475569",
      textTertiary: "#64748B",

      // Semantic
      error: "#DC2626",
      info: "#0284C7",
    },
    shadows: {
      sm: "0 1px 2px 0 rgb(15 23 42 / 0.05)",
      md: "0 4px 6px -1px rgb(15 23 42 / 0.1)",
      lg: "0 10px 15px -3px rgb(15 23 42 / 0.1)",
      xl: "0 20px 25px -5px rgb(15 23 42 / 0.1)",
    },
  },
};

export type Theme = keyof typeof themeConfig;

export const getThemeColors = (theme: Theme) => themeConfig[theme].colors;
export const getThemeShadows = (theme: Theme) => themeConfig[theme].shadows;

// CSS Variables for global theme
export const generateThemeCss = (theme: Theme): string => {
  const colors = getThemeColors(theme);
  const shadows = getThemeShadows(theme);

  return `
    :root {
      /* Colors */
      --color-bg: ${colors.background};
      --color-surface: ${colors.surface};
      --color-surface-secondary: ${colors.surfaceSecondary};
      --color-border: ${colors.border};
      
      --color-primary: ${colors.primary};
      --color-success: ${colors.success};
      --color-warning: ${colors.warning};
      --color-danger: ${colors.danger};
      
      --color-text-primary: ${colors.textPrimary};
      --color-text-secondary: ${colors.textSecondary};
      --color-text-tertiary: ${colors.textTertiary};
      
      /* Shadows */
      --shadow-sm: ${shadows.sm};
      --shadow-md: ${shadows.md};
      --shadow-lg: ${shadows.lg};
      --shadow-xl: ${shadows.xl};
    }
  `;
};
