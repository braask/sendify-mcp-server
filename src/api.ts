import { invariant } from "@epic-web/invariant";
import { z } from "zod";

const API_KEY = process.env.SENDIFY_API_KEY ?? "";

const BASE_URL = "https://app.dev.sendify.se/external/v1";

// Validation error schema for 422 responses
export const ValidationErrorSchema = z.record(z.string(), z.array(z.string()));
export type ValidationError = z.infer<typeof ValidationErrorSchema>;

export class SendifyValidationError extends Error {
  constructor(public errors: ValidationError) {
    const messages = Object.entries(errors)
      .map(([field, msgs]) => `${field}: ${msgs.join(", ")}`)
      .join("\n");
    super(`Validation failed:\n${messages}`);
    this.name = "SendifyValidationError";
  }
}

class SendifyAPI {
  private async request<T>(
    method: "GET" | "POST",
    endpoint: string,
    schema: z.ZodType<T>,
    body?: unknown,
    validationErrorSchema?: z.ZodType<ValidationError>
  ): Promise<T> {
    invariant(API_KEY, "SENDIFY_API_KEY is not set. Set the SENDIFY_API_KEY environment variable.");
    console.error(`${BASE_URL}${endpoint}`);
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (response.status === 422 && validationErrorSchema) {
      const errorData = await response.json();
      const parsed = validationErrorSchema.parse(errorData);
      throw new SendifyValidationError(parsed);
    }

    invariant(response.ok, `Sendify API error: ${response.status}`);

    const data = await response.json();
    return schema.parse(data);
  }

  async get<T>(endpoint: string, schema: z.ZodType<T>): Promise<T> {
    return this.request("GET", endpoint, schema);
  }

  async post<T>(
    endpoint: string,
    body: unknown,
    schema: z.ZodType<T>,
    validationErrorSchema?: z.ZodType<ValidationError>
  ): Promise<T> {
    return this.request("POST", endpoint, schema, body, validationErrorSchema);
  }
}

export const sendify = new SendifyAPI();
