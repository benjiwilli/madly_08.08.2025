/** @type {import('tailwindcss').Config} */
// Phase D: tighten purge content globs and add safelist for dynamic classes.
// Notes: tests and storybook are excluded to reduce false positives.
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
    "./pages/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}"
    // Phase D: If you add new dirs, ensure they're included here.
  ],
  safelist: [
    // Phase D: dynamic states and utility variants commonly toggled in code
    {
      pattern: /^(group-hover|focus-within):.*/,
    },
    // Phase D: specific utilities referenced dynamically
    "rounded-2xl",
    "shadow-sm",
    "bg-white/95",
    "dark:bg-slate-900/95",
    // Phase D: outlines used via focus-within states
    "focus-within:outline",
    "focus-within:outline-2",
    "focus-within:outline-indigo-500"
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        // Essential minimalist color system
        background: "rgb(var(--color-background))",
        surface: "rgb(var(--color-surface))",
        border: "rgb(var(--color-border))",
        foreground: "rgb(var(--color-text))",
        
        primary: {
          DEFAULT: "rgb(var(--color-primary))",
          foreground: "rgb(var(--color-primary-foreground))",
        },
        destructive: {
          DEFAULT: "rgb(var(--color-destructive))",
          foreground: "rgb(var(--color-destructive-foreground))",
        },
        success: {
          DEFAULT: "rgb(var(--color-success))",
          foreground: "rgb(var(--color-success-foreground))",
        },
        warning: {
          DEFAULT: "rgb(var(--color-warning))",
          foreground: "rgb(var(--color-warning-foreground))",
        },
        info: {
          DEFAULT: "rgb(var(--color-info))",
          foreground: "rgb(var(--color-info-foreground))",
        },
        
        // Legacy aliases for component compatibility
        card: {
          DEFAULT: "rgb(var(--color-surface))",
          foreground: "rgb(var(--color-text))",
        },
        popover: {
          DEFAULT: "rgb(var(--color-surface))",
          foreground: "rgb(var(--color-text))",
        },
        secondary: {
          DEFAULT: "rgb(var(--color-surface))",
          foreground: "rgb(var(--color-text))",
        },
        muted: {
          DEFAULT: "rgb(var(--color-surface))",
          foreground: "rgb(var(--color-text-muted))",
        },
        input: "rgb(var(--color-background))",
        ring: "rgb(var(--color-primary))",
      },
      borderRadius: {
        xl: "calc(var(--radius) + 4px)",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        full: "9999px"
      },
      fontFamily: {
        sans: ['Inter', 'SF Pro Text', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1.2' }],
        sm: ['0.875rem', { lineHeight: '1.4' }],
        base: ['1rem', { lineHeight: '1.6' }],
        lg: ['1.125rem', { lineHeight: '1.6' }],
        xl: ['1.25rem', { lineHeight: '1.6' }],
        '2xl': ['1.5rem', { lineHeight: '1.3' }],
        '3xl': ['1.875rem', { lineHeight: '1.25' }],
        '4xl': ['2.25rem', { lineHeight: '1.2' }],
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
      },
      boxShadow: {
        subtle: '0 1px 2px rgba(0,0,0,.06)',
        md: '0 4px 12px rgba(0,0,0,.08)',
        lg: '0 10px 24px rgba(0,0,0,.10)',
        focus: '0 0 0 2px rgb(var(--color-ring))',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(.2,.8,.2,1)',
        entrance: 'cubic-bezier(.2,.8,.2,1)',
        exit: 'cubic-bezier(.4,0,1,1)',
      },
      transitionDuration: {
        quick: '120ms',
        standard: '180ms',
        slow: '240ms',
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.98)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down var(--duration-standard,180ms) var(--easing-out,cubic-bezier(.2,.8,.2,1))",
        "accordion-up": "accordion-up var(--duration-standard,180ms) var(--easing-out,cubic-bezier(.2,.8,.2,1))",
        "fade-in": "fade-in var(--duration-standard,180ms) var(--easing-out,cubic-bezier(.2,.8,.2,1))",
        "scale-in": "scale-in var(--duration-quick,120ms) var(--easing-out,cubic-bezier(.2,.8,.2,1))",
      },
    },
  },
  plugins: [],
}
