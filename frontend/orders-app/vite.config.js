import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import federation from "@originjs/vite-plugin-federation";
import tailwindcss from "@tailwindcss/vite";

// Workaround for @originjs/vite-plugin-federation@1.4.x bug:
// esbuild (renderChunk) converts '__v__css__/...' string literals to backtick
// template literals before generateBundle runs. The federation plugin's regex
// only matches ' and " quotes, so the placeholder survives into the final bundle
// and causes `string.forEach is not a function` at runtime.
const fixFederationCss = {
  name: "fix-federation-css",
  enforce: "post",
  generateBundle(_, bundle) {
    const cssFiles = Object.values(bundle)
      .filter((c) => c.type === "asset" && c.fileName.endsWith(".css"))
      .map((c) => JSON.stringify(c.fileName.split("/").pop()));
    const cssArray = cssFiles.length ? `[${cssFiles.join(",")}]` : "[]";
    for (const chunk of Object.values(bundle)) {
      if (chunk.type === "chunk" && chunk.fileName.endsWith("remoteEntry.js")) {
        chunk.code = chunk.code.replace(/`__v__css__[^`]*`/g, cssArray);
      }
    }
  },
};

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    federation({
      name: "orders",
      filename: "remoteEntry.js",
      exposes: {
        "./OrderList": "./src/components/OrderList.jsx",
        "./CreateOrder": "./src/components/CreateOrder.jsx",
      },
      shared: {
        react: { requiredVersion: "^19.0.0", singleton: true },
        "react-dom": { requiredVersion: "^19.0.0", singleton: true },
      },
    }),
    fixFederationCss,
  ],
  build: {
    target: "esnext",
  },
  server: {
    port: 5003,
  },
  preview: {
    port: 5003,
  },
});
