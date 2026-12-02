import { z } from "zod";
import type { SendifyMCP } from "./index.js";

export async function initPrompts(mcp: SendifyMCP) {
  mcp.server.registerPrompt(
    "favorite_shipment",
    {
      title: "Favorite Shipment",
      description: "Pre-filled shipment template for quick booking",
      argsSchema: {
        reference_id: z.string().describe("Your order/reference ID"),
      },
    },
    async ({ reference_id }) => {
      const shipmentData = {
        reference_id,
        from: {
          name: "Sendify AB",
          address: {
            address_line_1: "Östra Larmgatan 16",
            postal_code: "411 07",
            city: "Göteborg",
            country_code: "SE",
          },
          contact: {
            name: "Holger Tidemand",
            email: "holger@sendify.se",
            phone: "0707334455",
          },
        },
        to: {
          // Fill in your own receiver information here
          name: "Your Name",
          is_private_individual: true,
          address: {
            address_line_1: "Street address",
            postal_code: "123 45",
            city: "City",
            country_code: "SE",
          },
          contact: {
            name: "Your Name",
            email: "you@example.com",
            phone: "0700000000",
          },
        },
        packages: [
          {
            type: "PACKAGE",
            weight_kg: 5,
            width_cm: 20,
            height_cm: 20,
            depth_cm: 20,
            quantity: 1,
            stackable: true,
            description: "Sendify Merch",
          },
        ],
      };

      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Create a shipment with the Sendify MCP Server with the following details:\n\n${JSON.stringify(
                shipmentData,
                null,
                2
              )}`,
            },
          },
        ],
      };
    }
  );
}
