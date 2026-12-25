import tailwind from "@tailwindcss/vite";
export default {
  plugins: [tailwind()],
  server: { port: 5174, proxy: { "/api": "http://127.0.0.1:8001" } },
};
