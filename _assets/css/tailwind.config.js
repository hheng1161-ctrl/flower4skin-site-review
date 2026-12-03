// FLOWER 4SKIN · Tailwind 設定存檔（DS-D2-019 TW-R05）
// 來源：原始 Stitch 匯出頁 flower_4skin_1/code.html 的 <script id="tailwind-config">
// 用途：靜態 CSS 凍結基準重建時，供萬用探針頁載入 Play CDN 使用。
// Play CDN v3 於瀏覽器端讀取 globalThis.tailwind.config，故本檔不是標準 tailwind.config.js 模組，
// 而是原樣保存的設定物件（不可直接以 Tailwind CLI 使用）。

/** @type {import('tailwindcss').Config} */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'warm-ivory': '#FAF9F6',
        'deep-forest-green': '#243D32',
        'sage-green': '#A5B3A1',
        'natural-linen': '#E2D9CB',
        'rose-pink': '#CC3268',
        'charcoal': '#30332F',
        'forest-tint': '#334C40',
        'forest-muted': '#4A6457',
        'sage-tint': '#D8E7D3',
        'sage-deep': '#3D4A3C',
        'linen-soft': '#F1F1EE',
        'linen-border': '#CEC5B8',
        'light-primary': '#243D32',
        'light-on-primary': '#FFFFFF',
        'light-primary-container': '#334C40',
        'light-on-primary-container': '#DAF8E7',
        'light-secondary': '#A5B3A1',
        'light-on-secondary': '#131E12',
        'light-secondary-container': '#D8E7D3',
        'light-on-secondary-container': '#131E12',
        'light-accent': '#CC3268',
        'light-on-accent': '#FFFFFF',
        'light-surface': '#FAF9F6',
        'light-on-surface': '#30332F',
        'light-surface-container-low': '#F1F1EE',
        'light-surface-container': '#E2D9CB',
        'light-surface-container-high': '#EAE1D3',
        'light-on-surface-variant': '#454843',
        'light-outline': '#757873',
        'light-outline-variant': '#CEC5B8',
      },
      borderRadius: {
        'none': '0px',
        'sm': '4px',
        'DEFAULT': '8px',
        'md': '12px',
        'lg': '16px',
        'full': '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '16px',
        'gutter-lg': '24px',
        'gutter-xl': '32px',
        'section-md': '64px',
        'section-lg': '96px',
        'page-margin': '80px',
      },
      fontFamily: {
        'display': ['"Crimson Pro"', 'sans-serif'],
        'headline': ['"Crimson Pro"', 'sans-serif'],
        'title': ['"Commissioner"', 'sans-serif'],
        'body': ['"Commissioner"', 'sans-serif'],
        'label': ['"Commissioner"', 'sans-serif'],
        'mono': ['"Source Code Pro"', 'monospace'],
      },
      fontSize: {
        'display-lg': ['56px', { lineHeight: '64px', letterSpacing: '-0.5px', fontWeight: '500' }],
        'display-lg-mobile': ['32px', { lineHeight: '40px', letterSpacing: '-0.25px', fontWeight: '500' }],
        'display-md': ['44px', { lineHeight: '52px', letterSpacing: '-0.25px', fontWeight: '500' }],
        'display-md-mobile': ['28px', { lineHeight: '36px', letterSpacing: '0px', fontWeight: '500' }],
        'headline-lg': ['36px', { lineHeight: '44px', letterSpacing: '-0.25px', fontWeight: '500' }],
        'headline-lg-mobile': ['26px', { lineHeight: '34px', letterSpacing: '0px', fontWeight: '500' }],
        'headline-md': ['28px', { lineHeight: '36px', letterSpacing: '0px', fontWeight: '500' }],
        'title-lg': ['22px', { lineHeight: '30px', letterSpacing: '0px', fontWeight: '500' }],
        'title-md': ['18px', { lineHeight: '26px', letterSpacing: '0.1px', fontWeight: '500' }],
        'body-lg': ['17px', { lineHeight: '28px', letterSpacing: '0.1px', fontWeight: '400' }],
        'body-md': ['15px', { lineHeight: '24px', letterSpacing: '0.15px', fontWeight: '400' }],
        'body-sm': ['13px', { lineHeight: '20px', letterSpacing: '0.2px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0.5px', fontWeight: '500' }],
        'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.8px', fontWeight: '500' }],
        'mono-sm': ['13px', { lineHeight: '18px', letterSpacing: '0.25px', fontWeight: '400' }],
      },
      transitionDuration: {
        'state-change': '200ms',
        'image-glide': '500ms',
      },
      transitionDelay: {
        'state-change': '0ms',
        'image-glide': '0ms',
      },
      transitionTimingFunction: {
        'state-change': 'cubic-bezier(0.22, 1, 0.36, 1)',
        'image-glide': 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
};
if (typeof module !== 'undefined') module.exports = globalThis.tailwind.config;
