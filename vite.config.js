// oxlint-disable no-console
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "fs";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(() => {
    const buildTime = new Date().getTime();

    return {
        plugins: [
            react(),
            {
                name: "generate-version-json",
                writeBundle(options) {
                    const outDir = options.dir || "dokimosaic";
                    const versionFilePath = path.resolve(outDir, "version.json");
                    fs.writeFileSync(versionFilePath, JSON.stringify({ buildTime }));
                    console.log(`\nGenerated version.json with buildTime: ${buildTime}`);
                },
            },
            {
                name: "generate-cloudflare-headers",
                writeBundle(options) {
                    // The names in assets/ change with their content, so browsers can keep those files for good.
                    // Cloudflare only reads _headers from the root of dist/, one level above this build.
                    fs.writeFileSync(
                        path.resolve(options.dir, "../_headers"),
                        "/dokimosaic/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n",
                    );
                },
            },
        ],
        base: "/dokimosaic/",
        define: {
            __BUILD_TIME__: buildTime,
        },
        server: {
            port: 5173,
            open: false,
        },
        build: {
            emptyOutDir: true,
            manifest: false,
            target: "esnext",
            outDir: "dist/dokimosaic", // should be the same as base
            rolldownOptions: {
                output: {
                    codeSplitting: {
                        // Libraries needed on first load. "$initial" keeps the ones only the lazy-loaded pages
                        // and menus use out of these chunks. React is apart so updating MUI doesn't make
                        // visitors download it again.
                        groups: [
                            {
                                name: "react",
                                test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
                                tags: ["$initial"],
                                priority: 1,
                            },
                            { name: "vendor", test: /node_modules/, tags: ["$initial"] },
                        ],
                    },
                },
            },
        },
        test: {
            globals: true,
            environment: "jsdom",
            setupFiles: ["./src/setupTests.js"],
        },
    };
});
