// tailwind.config.js
module.exports = {
content: [
  "./src/app/**/*.{js,ts,jsx,tsx}",
  "./src/components/**/*.{js,ts,jsx,tsx}",
  "./src/**/*.{js,ts,jsx,tsx}", // 防止遗漏其他路径（如 features、hooks 等）
],

  theme: {
    extend: {},
  },
  plugins: [],
};
