import { z } from "zod";

// Response schemas
export const StatusSchema = z.object({
  status: z.string(),
  team: z.string(),
});

export const CreateShipmentResponseSchema = z.object({
  id: z.string().describe("The Sendify shipment ID"),
  reference_id: z.string().describe("The reference / order ID of the shipment"),
});

// Rates response schemas
const PickupSchema = z.object({
  cutoff_date: z.string().optional(),
  cutoff_time: z.string().optional(),
  date: z.string().optional(),
  time_window_start: z.string().optional(),
  time_window_end: z.string().optional(),
});

const EstimatedDeliverySchema = z.object({
  earliest_date: z.string().optional(),
  time_window_start: z.string().optional(),
  time_window_end: z.string().optional(),
});

export const RateSchema = z.object({
  price_rank: z.number(),
  shipment_id: z.string(),
  booking_token: z.string(),
  carrier_name: z.string(),
  product_name: z.string(),
  price: z.string(),
  resale_price: z.string().optional(),
  currency: z.string(),
  transport_business_days_min: z.number(),
  transport_business_days_max: z.number(),
  expires_at: z.string(),
  receiver_pays: z.boolean(),
  own_agreement: z.boolean(),
  require_delivery_service_point: z.boolean(),
  required_documents: z.array(z.string()).optional(),
  pickup: PickupSchema.optional(),
  estimated_delivery: EstimatedDeliverySchema.optional(),
  carrier_code: z.string(),
});

export const RatesResponseSchema = z.object({
  rates: z.array(RateSchema),
});

// Output schema for get_rates tool
export const GetRatesOutputSchema = z.object({
  rates: z.array(RateSchema),
});

// Shared schemas
const AddressSchema = z.object({
  address_line_1: z.string(),
  address_line_2: z.string().optional(),
  address_line_3: z.string().optional(),
  postal_code: z.string(),
  city: z.string(),
  province: z.string().optional(),
  country_code: z.string(),
});

const ContactSchema = z.object({
  name: z.string(),
  email: z.string().optional(),
  phone: z
    .string()
    .describe(
      "Phone number. Regex: ^(?:(?:\\(?(?:00|\\+)([1-4]\\d\\d|[1-9]\\d?)\\)?)?[\\-\\.\\ \\\\\\/]?)?((?:\\(?\\d{1,}\\)?[\\-\\.\\ \\\\\\/]?){0,})(?:[\\-\\.\\ \\\\\\/])?$"
    ),
});

const PartySchema = z.object({
  name: z.string().optional(),
  is_private_individual: z
    .boolean()
    .optional()
    .describe("Whether the receiver is a private individual"),
  address: AddressSchema,
  contact: ContactSchema,
});

const FromPartySchema = z
  .object({
    name: z.string().optional(),
    address: AddressSchema,
    contact: ContactSchema,
  })
  .optional()
  .describe("The sender of the shipment. If null, the user's home address will be used.");

const PackageSchema = z.object({
  depth_cm: z.number().optional(),
  height_cm: z.number().optional(),
  width_cm: z.number().optional(),
  weight_kg: z.number().optional(),
  quantity: z.number().optional(),
  description: z.string().optional(),
  type: z.enum(["PACKAGE", "PALLET", "UNSPECIFIED"]).optional(),
  stackable: z
    .boolean()
    .optional()
    .describe("Whether the package is stackable, always true for packages"),
});

// Input schema for create_shipment tool
export const CreateShipmentInputSchema = z.object({
  enable_bookable_validation: z
    .boolean()
    .optional()
    .describe(
      "Ensures the shipment is bookable. Recommended if you plan to book via MCP Server."
    ),
  from: FromPartySchema,
  to: PartySchema.describe("The receiver of the shipment"),
  packages: z.array(PackageSchema).optional(),
  reference_id: z.string().describe("The reference / order ID of the shipment"),
  sender_reference: z
    .string()
    .optional()
    .describe("The sender reference of the shipment"),
  receiver_reference: z
    .string()
    .optional()
    .describe("The receiver reference of the shipment"),
  invoice_reference: z
    .string()
    .optional()
    .describe("The invoice reference of the shipment"),
  system: z
    .string()
    .optional()
    .describe("The system the shipment is from, e.g. the AI client name"),
});

// Booking schemas
export const BookShipmentInputSchema = z.object({
  booking_token: z.string().describe("The booking token from the rate selection"),
  pickup_instructions: z
    .string()
    .optional()
    .describe("Instructions for the pickup, e.g. 'Please ring the bell at the side door.'"),
  delivery_instructions: z
    .string()
    .optional()
    .describe("Instructions for the delivery, e.g. 'Leave package at reception.'"),
});

export const BookShipmentResponseSchema = z.object({
  shipment_id: z.string().describe("The Sendify shipment ID"),
  main_tracking_id: z.string().describe("The main tracking ID for the shipment"),
});

// Type exports
export type CreateShipmentInput = z.infer<typeof CreateShipmentInputSchema>;
export type BookShipmentInput = z.infer<typeof BookShipmentInputSchema>;
