/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: '#FAF9F6',
        paper: '#FAF9F6',
        surface: '#FFFFFF',
        elevated: '#F2F1EC',
        ink: '#111114',
        charcoal: '#26262E',
        violet: '#2E1E99',
        violetDeep: '#201373',
        cobalt: '#2E1E99',
        cobaltDark: '#201373',
        mint: '#CFF7B3',
        mintDeep: '#2F7A22',
        limehl: '#CFF7B3',
        limeSoft: '#ECFCE2',
        limeHover: '#B8EF94',
        limeBorder: '#97DF6E',
        limeDark: '#2F7A22',
        skyaccent: '#0284C7',
      },
      boxShadow: {
        card: '0 1px 3px rgba(17, 17, 20, 0.04), 0 6px 20px -8px rgba(17, 17, 20, 0.06)',
        lift: '0 12px 32px -12px rgba(46, 30, 153, 0.14), 0 2px 6px rgba(17, 17, 20, 0.04)',
        mintGlow: '0 6px 18px -6px rgba(151, 223, 110, 0.48)',
        soft: '0 10px 28px -12px rgba(17, 17, 20, 0.09)',
      },
    },
  },
  plugins: [],
};
