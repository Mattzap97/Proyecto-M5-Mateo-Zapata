import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

async function main() {
    const server = new McpServer({
        name:"m5b-mcp-server",
        version: "0.1.0",
    });

    await server.connect(new StdioServerTransport());
    console.error(
        `[mcp] Server iniciado`
    );
}


main().catch((err) => {
    console.error("[fatal]", err);
    process.exit(1)
});