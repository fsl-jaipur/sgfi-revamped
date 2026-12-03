import { env } from "../config/env.js";

// The public site is statically generated. After every content change the
// backend asks the site to regenerate, so a publish is live in seconds without
// a deploy. Debounced: a burst of edits (e.g. the seed) triggers one call.

let timer: NodeJS.Timeout | null = null;

export function revalidateSite() {
  if (!env.revalidateSecret) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(async () => {
    timer = null;
    try {
      const res = await fetch(`${env.frontendUrl}/api/revalidate`, {
        method: "POST",
        headers: { "x-revalidate-secret": env.revalidateSecret },
      });
      if (!res.ok) console.warn(`[revalidate] site answered ${res.status}`);
    } catch (err) {
      console.warn("[revalidate] site not reachable:", (err as Error).message);
    }
  }, 300);
}
