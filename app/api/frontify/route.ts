import { NextResponse } from "next/server";
import { getFrontifyAssets } from "@/lib/fetchFrontify";

export async function GET() {
  console.log("API `/api/frontify` route hit!");

  // Fetch assets from Frontify
  const assets = await getFrontifyAssets();

  return NextResponse.json({ assets });
}
