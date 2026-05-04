/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: '#f7f7f4',
        ink: '#26251e',
        cream: '#f7f7f4',
        primary: {
          DEFAULT: '#f54e00',
          active: '#d04200',
          subtle: '#fff3ed',
          foreground: '#ffffff',
        },
        secondary: {
          DEFAULT: '#fafaf7',
          foreground: '#26251e',
        },
        muted: {
          DEFAULT: '#f7f7f4',
          foreground: '#807d72',
        },
        accent: {
          DEFAULT: '#fafaf7',
          foreground: '#26251e',
        },
        card: {
          DEFAULT: '#ffffff',
          foreground: '#26251e',
        },
        border: '#e6e5e0',
        input: '#e6e5e0',
        ring: '#f54e00',
        destructive: {
          DEFAULT: '#cf2d56',
          foreground: '#ffffff',
        },
        success: {
          DEFAULT: '#1f8a65',
          foreground: '#ffffff',
          subtle: '#e8f5f0',
        },
        warning: {
          DEFAULT: '#c08532',
          subtle: '#fdf5e8',
        },
        error: {
          DEFAULT: '#cf2d56',
          subtle: '#fdedf1',
        },
        info: {
          DEFAULT: '#3b6ea5',
          subtle: '#eef4fb',
        },
        body: '#5a5852',
      },
    },
  },
  plugins: [],
};
