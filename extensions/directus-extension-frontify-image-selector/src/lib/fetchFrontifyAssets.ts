import axios from 'axios';

const FRONTIFY_GRAPHQL_URL = process.env.NEXT_PUBLIC_FRONTIFY_GRAPHQL_ENDPOINT!;
const FRONTIFY_API_TOKEN = process.env.NEXT_PUBLIC_FRONTIFY_ACCESS_TOKEN!;
const RMB_LIBRARY_ID = process.env.NEXT_PUBLIC_RMB_LIBRARY_ID!;
/**
 * Fetch assets from Frontify by library ID.
 * @param libraryId - The ID of the Frontify library to fetch assets from.
 * @returns Array of assets with `{ id, title, previewUrl }`
 */
export async function fetchFrontifyAssets(libraryId = RMB_LIBRARY_ID) {
    console.log(`Fetching assets from Frontify (Library ID: ${libraryId})...`);

    const query = `
        query {
            library(id: "${libraryId}") {
                assets {
                    items {
                        id
                        title
                        ... on Image { previewUrl }
                        ... on Video { previewUrl }
                        ... on Document { previewUrl }
                        ... on Audio { previewUrl }
                        ... on File { previewUrl }
                    }
                }
            }
        }`;

    try {
        const response = await axios.post(
            FRONTIFY_GRAPHQL_URL,
            { query },
            {
                headers: {
                    "Authorization": `Bearer ${FRONTIFY_API_TOKEN}`,
                    "Content-Type": "application/json",
                },
            }
        );

        if (response.data.errors) {
            console.error("GraphQL API Error:", response.data.errors);
            return [];
        }

        console.log("Assets fetched successfully!");

        return response.data?.data?.library?.assets?.items.map((asset: any) => ({
            id: asset.id,
            title: asset.title,
            previewUrl: asset.previewUrl || "",
        })) || [];

    } catch (error) {
        console.error("Error fetching assets from Frontify:", error);
        return [];
    }
}
