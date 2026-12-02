import { z } from "zod";
import { sendify } from "./api.js";
import type { SendifyMCP } from "./index.js";
import { StatusSchema } from "./schemas.js";

// 🎯 Uncomment these imports for create_shipment tool
import { ValidationErrorSchema, SendifyValidationError } from "./api.js";
import { CreateShipmentInputSchema, CreateShipmentResponseSchema, RatesResponseSchema, GetRatesOutputSchema, BookShipmentInputSchema, BookShipmentResponseSchema } from "./schemas.js";

export async function initTools(mcp: SendifyMCP) {
  mcp.server.registerTool(
    "ping_status",
    {
      title: "Ping Status",
      description: "Verifies API key by pinging the Sendify status endpoint",
      inputSchema: {},
      outputSchema: {
        status: z.string().describe("API status"),
        team: z.string().describe("Team name associated with the API key"),
      },
    },
    async () => {
      const data = await sendify.get("/status", StatusSchema);

      return {
        content: [
          {
            type: "text",
            text: `Status: ${data.status}\nTeam: ${data.team}`,
          },
        ],
        structuredContent: {
          status: data.status,
          team: data.team,
        },
      };
    }
  );
  
  // 🎯 Create a "create_shipment" tool
  mcp.server.registerTool(  
    "create_shipment",
    {
      // - title: "Create Shipment"
      title: "Create Shipment",
      // - description: "Creates a new shipment in Sendify"
      description: "Creates a new shipment in Sendify",
      // - inputSchema: use CreateShipmentInputSchema.shape
      inputSchema: CreateShipmentInputSchema.shape,
      // - outputSchema: { id: z.string(), reference_id: z.string() }
      outputSchema: {
        id: z.string().describe("The Sendify shipment ID"),
        reference_id: z.string().describe("The reference / order ID"),
      },
    },
    async (input) => {
      try {
        const data = await sendify.post(
          "/shipments",
          input,
          CreateShipmentResponseSchema,
          ValidationErrorSchema
        );
        return {
          content: [
            {
              type: "text",
              text: `Shipment created!\nID: ${data.id}\nReference: ${data.reference_id}`,
            },
          ],
          structuredContent: {
            id: data.id,
            reference_id: data.reference_id,
          },
        };
      } catch (error) {
        if (error instanceof SendifyValidationError) {
          return {
            content: [{ type: "text", text: error.message }],
            isError: true,
          };
        }
        throw error;
      }
    }
  );

  mcp.server.registerTool(
    "get_rates",
    {
      title: "Get Rates",
      description: "Gets rates for a shipment in Sendify",
      inputSchema: {
        shipment_id: z.string().describe("The ID of the shipment to get rates for"),
        requested_pickup_time: z.string().describe("Time of the requested pickup (ISO 8601 format)"),
      },
      outputSchema: GetRatesOutputSchema.shape,
    },
    async (input) => {
      try {
        let endpoint = `/shipments/rates`;
        
        const data = await sendify.post(endpoint, input, RatesResponseSchema);
        
        const ratesText = data.rates.map((rate, index) => 
          `${index + 1}. ${rate.carrier_name} - ${rate.product_name}\n` +
          `   Price: ${rate.price} ${rate.currency}\n` +
          `   Delivery: ${rate.transport_business_days_min}-${rate.transport_business_days_max} business days\n` +
          `   Booking Token: ${rate.booking_token}`
        ).join("\n\n");
        
        return {
          content: [
            {
              type: "text",
              text: `Found ${data.rates.length} rate(s) for shipment ${input.shipment_id}:\n\n${ratesText}`,
            },
          ],
          structuredContent: {
            rates: data.rates,
          },
        };
      } catch (error) {
        if (error instanceof SendifyValidationError) {
          return {
            content: [{ type: "text", text: error.message }],
            isError: true,
          };
        }
        throw error;
      }
    }
  );

  // Book shipment tool
  mcp.server.registerTool(
    "book_shipment",
    {
      title: "Book Shipment",
      description: "Books a shipment using a booking token from the rates",
      inputSchema: BookShipmentInputSchema.shape,
      outputSchema: {
        shipment_id: z.string().describe("The Sendify shipment ID"),
        main_tracking_id: z.string().describe("The main tracking ID for the shipment"),
      },
    },
    async (input) => {
      try {
        const data = await sendify.post(
          "/shipments/book",
          input,
          BookShipmentResponseSchema,
          ValidationErrorSchema
        );
        return {
          content: [
            {
              type: "text",
              text: `Shipment booked successfully!\nShipment ID: ${data.shipment_id}\nTracking ID: ${data.main_tracking_id}`,
            },
          ],
          structuredContent: {
            shipment_id: data.shipment_id,
            main_tracking_id: data.main_tracking_id,
          },
        };
      } catch (error) {
        if (error instanceof SendifyValidationError) {
          return {
            content: [{ type: "text", text: error.message }],
            isError: true,
          };
        }
        throw error;
      }
    }
  );
}
