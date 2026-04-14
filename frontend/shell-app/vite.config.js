import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import federation from "@originjs/vite-plugin-federation";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    federation({
      name: "shell",
      remotes: {
        auth: "http://localhost:5001/assets/remoteEntry.js",
        products: "http://localhost:5002/assets/remoteEntry.js",
        orders: "http://localhost:5003/assets/remoteEntry.js",
      },
      shared: {
        react: { requiredVersion: "^19.0.0", singleton: true },
        "react-dom": { requiredVersion: "^19.0.0", singleton: true },
      },
    }),
  ],
  build: {
    target: "esnext",
  },
  server: {
    port: 5010,
  },
  preview: {
    port: 5010,
  },
});
