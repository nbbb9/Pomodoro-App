// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  // App.tsx와 src 폴더 내의 모든 컴포넌트 파일을 포함시킵니다.
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {},
  },
  plugins: [],
}
