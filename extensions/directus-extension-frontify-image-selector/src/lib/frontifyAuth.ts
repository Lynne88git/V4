import { authorize, refresh, revoke, Token } from "@frontify/frontify-authenticator";

const CLIENT_ID = "client-dizw6ogt682krw33";  // Replace with your actual Client ID
const DOMAIN = "https://firstrand.frontify.com"; // Your Frontify domain
const SCOPES = ["basic:read"]; // Define required scopes

// Function to obtain Frontify Token
export async function getFrontifyToken(): Promise<Token | null> {
    try {
        const token = await authorize({
            domain: DOMAIN,
            clientId: CLIENT_ID,
            scopes: SCOPES,
        });

        // Store token in session storage
        if (typeof window !== "undefined") {
            sessionStorage.setItem("frontifyToken", JSON.stringify(token));
        }

        return token;
    } catch (error) {
        console.error("Frontify Authorization Error:", error);
        return null;
    }
}

// Function to retrieve stored token
export function retrieveFrontifyToken(): Token | null {
    if (typeof window !== "undefined") {
        const token = sessionStorage.getItem("frontifyToken");
        return token ? JSON.parse(token) : null;
    }
    return null;
}

// Function to refresh token
export async function refreshFrontifyToken(token: Token) {
    try {
        const newToken = await refresh(token);

        // Store new token in session storage
        if (typeof window !== "undefined") {
            sessionStorage.setItem("frontifyToken", JSON.stringify(newToken));
        }

        return newToken;
    } catch (error) {
        console.error("Error refreshing Frontify token:", error);
        return null;
    }
}

// Function to revoke token
export async function revokeFrontifyToken(token: Token) {
    try {
        await revoke(token);
        if (typeof window !== "undefined") {
            sessionStorage.removeItem("frontifyToken");
        }
    } catch (error) {
        console.error("Error revoking Frontify token:", error);
    }
}
