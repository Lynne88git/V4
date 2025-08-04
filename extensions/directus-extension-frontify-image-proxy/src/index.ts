import axios from "axios";
import { Router, Request, Response } from "express";

const FRONTIFY_API_TOKEN = "eyJpZGVudGlmaWVyIjo1MiwidHlwZSI6InByb2plY3QifQ==";

export default {
  id: "proxy-image",
  name: "Proxy Image & GraphQL Proxy",
  description: "Proxy image requests and GraphQL queries to Frontify",
  icon: "image",
  type: "endpoint",
  handler: (router: Router) => {
    router.get("/", async (req: Request, res: Response): Promise<void> => {
      const imageUrl = req.query.url as string;
      if (!imageUrl) {
        res.status(400).json({ error: "Missing URL parameter" });
        return;
      }

      try {
        const response = await axios.get(imageUrl, { responseType: "stream" });
        res.setHeader("Content-Type", response.headers["content-type"]);
        response.data.pipe(res);
      } catch (error: any) {
        console.error("Error fetching file:", error.message);
        res.status(500).json({ error: "Failed to fetch file" });
      }
    });

    router.post(
      "/graphql",
      async (req: Request, res: Response): Promise<void> => {
        const { query, variables } = req.body;

        if (!query) {
          res.status(400).json({ error: "Missing GraphQL query" });
          return;
        }

        try {
          const response = await axios.post(
            "https://firstrand.frontify.com/graphql",
            { query, variables },
            {
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${FRONTIFY_API_TOKEN}`,
              },
            }
          );

          res.status(response.status).json(response.data);
        } catch (error: any) {
          console.error("Error proxying GraphQL request:", error.message);
          res.status(500).json({ error: "Failed to proxy GraphQL request" });
        }
      }
    );
  },
};
