import { getSupabaseAvailability, saveEntryToCollection } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { entryId?: string };

    if (!body.entryId) {
      return Response.json({ error: "entryId is required." }, { status: 400 });
    }

    if (!getSupabaseAvailability()) {
      return Response.json(
        { error: "Supabase is not configured for this environment." },
        { status: 503 },
      );
    }

    await saveEntryToCollection(body.entryId);

    return Response.json({ ok: true });
  } catch (error) {
    console.error("Save entry route failed", error);
    return Response.json(
      { error: "Unable to save this entry right now." },
      { status: 500 },
    );
  }
}
