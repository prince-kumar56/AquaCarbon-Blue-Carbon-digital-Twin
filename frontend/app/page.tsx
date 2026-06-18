// frontend/app/page.tsx

import { fetchRegions } from "@/lib/api";
import Dashboard from "@/components/Dashboard";
import type { Region } from "@/lib/types";

export default async function Page() {
  let regions: Region[] = [];
  try {
    regions = await fetchRegions();
  } catch (err) {
    console.error("[Page] Could not fetch regions:", err);
  }
  return <Dashboard initialRegions={regions} />;
}