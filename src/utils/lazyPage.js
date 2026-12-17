import { lazy } from "react";

// A page that fails to load this soon after the site was opened isn't an old tab, so reloading wouldn't help.
const FRESH_TAB_MS = 10_000;

/**
 * `React.lazy` for a page that loads when it's first visited.
 *
 * A deploy replaces every file, so a tab opened before it can't load its remaining pages. Navigating to
 * one then reloads the site, which lands on the same page in the new build.
 *
 * @param {() => Promise<{ default: React.ComponentType }>} load
 */
export const lazyPage = (load) =>
    lazy(async () => {
        const tabAge = performance.now();
        try {
            return await load();
        } catch (error) {
            if (tabAge < FRESH_TAB_MS) throw error;
            window.location.reload();
            // Keep the current page up until the reload takes over.
            return new Promise(() => {});
        }
    });
