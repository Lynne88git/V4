import { fetchFrontifyAssets } from "./fetchFrontifyAssets";

const RMB_LIBRARY_ID = process.env.NEXT_PUBLIC_RMB_LIBRARY_ID!; // Loaded from `.env.local`

export async function getFrontifyAssets() {
    return await fetchFrontifyAssets(RMB_LIBRARY_ID);
}

/**
 * Fetches only image assets from Frontify.
 */

export async function getFrontifyImages() {
    const assets = await fetchFrontifyAssets(RMB_LIBRARY_ID);
    return assets.filter((asset: { previewUrl: any; }) => asset.previewUrl); // Filters only assets with `previewUrl`
}