import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
  const secretOrPub =
    process.env.SUPABASE_SECRET_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";
  const geminiConfigured = Boolean(
    process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "your_gemini_api_key_here"
  );

  if (!url || !secretOrPub) {
    return NextResponse.json({
      connected: false,
      projectHost: null,
      bucketsReady: false,
      schemaMigrated: false,
      geminiConfigured,
    });
  }

  try {
    const sb = createClient(url, secretOrPub);
    const [{ data: buckets }, { error: tableErr }] = await Promise.all([
      sb.storage.listBuckets(),
      sb.from("lessons").select("id").limit(1),
    ]);

    const bucketIds = (buckets ?? []).map((b) => b.id);
    const bucketsReady =
      bucketIds.includes("speaking-recordings") && bucketIds.includes("handwritten-notes");

    return NextResponse.json({
      connected: true,
      projectHost: new URL(url).host,
      bucketsReady,
      buckets: bucketIds,
      schemaMigrated: !tableErr,
      schemaMessage: tableErr ? tableErr.message : "OK",
      geminiConfigured,
      geminiModel: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    });
  } catch (err) {
    return NextResponse.json({
      connected: false,
      projectHost: url,
      bucketsReady: false,
      schemaMigrated: false,
      geminiConfigured,
      error: err instanceof Error ? err.message : "Unknown error",
    });
  }
}
