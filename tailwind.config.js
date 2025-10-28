// tailwind.config.js
module.exports = {
content: [
  "./src/app/**/*.{js,ts,jsx,tsx}",
  "./src/components/**/*.{js,ts,jsx,tsx}",
  "./src/**/*.{js,ts,jsx,tsx}",
],

  theme: {
    extend: {
      colors: {
        'sidebar-bg': '#5e2c5f', // Add custom sidebar background color
      },
    },
  },
  plugins: [],
};
