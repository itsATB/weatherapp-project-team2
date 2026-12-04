import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite"; /* instead of @tailwindcss/postcss */

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const { OPENAI_API_KEY: openAiApiKey } = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        "/backend-api": {
          target: "http://localhost:8080",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/backend-api/, ""),
        },
        "/openai-api": {
          target: "https://api.openai.com",
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/openai-api/, ""),
          configure: (proxy) => {
            proxy.on("proxyReq", (proxyReq) => {
              if (openAiApiKey) {
                proxyReq.setHeader(
                  "Authorization",
                  `Bearer ${openAiApiKey}`,
                );
              }
            });
          },
        },
      },
    },
  };
});
