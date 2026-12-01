import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import graphql from "vite-plugin-graphql-loader"

// https://vitejs.dev/config/
export default defineConfig({
  base: "./",
  plugins: [react(), graphql()],
  server: {
    port: 8080,
    proxy: {
      "/graphql": {
        target: process.env.API_URL || "http://localhost:3000",
        ws: true,
      },
    },
  },
})

