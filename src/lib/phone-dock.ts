import { ADS_ON } from "@/lib/traffic-gate";
/** OFF since 2026-12-03 (owner: "remove any of the other ads that aren't getting clicks"): under the bar of 2 clicks per 100
 *  viewers or A$20 a week outside a sale. DECISIONS.md, 2026-12-03. A plain module, not PhoneDock.tsx: a value imported into a
 *  server component from a "use client" file is a client reference (always truthy), so the server never saw `false` and kept
 *  building the dock's tiles into every page (2026-12-09). */
export const PHONE_DOCK_ON = (false) && ADS_ON; // traffic gate (owner, 19 Dec 2026)
