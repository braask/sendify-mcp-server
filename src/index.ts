#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { initTools } from "./tools.js";
import { initPrompts } from "./prompts.js";

export class SendifyMCP {
  server = new McpServer(
    {
      name: "sendify-mcp",
      version: "1.0.0",
      title: "Sendify MCP Server",
    },
    {
      capabilities: {
        tools: {},
        prompts: {},
      },
      instructions: "Sendify shipping integration. Create and manage shipments through the Sendify API.",
    }
  );

  async init() {
    await initTools(this);
    await initPrompts(this);
  }
}

async function main() {
  const sendify = new SendifyMCP();
  await sendify.init();

  const transport = new StdioServerTransport();
  await sendify.server.connect(transport);
  console.error("Sendify MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
