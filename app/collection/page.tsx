import { AppShell } from "@/components/lifedex/app-shell";
import { CollectionBrowser } from "@/components/lifedex/collection-browser";
import { getCollectionEntries, getSupabaseAvailability } from "@/lib/db";
import { getLifeDexEntries, sortEntriesByDiscovery } from "@/lib/lifedex";

export default async function CollectionPage() {
  let entries = sortEntriesByDiscovery(getLifeDexEntries());

  if (getSupabaseAvailability()) {
    try {
      entries = await getCollectionEntries();
    } catch (error) {
      console.error("Collection fallback to mock data", error);
    }
  }

  return (
    <AppShell
      contentWidth="wide"
      eyebrow="Collection"
      subtitle="Browse the saved index cards."
      title="Your LifeDex archive"
    >
      <CollectionBrowser entries={entries} />
    </AppShell>
  );
}
