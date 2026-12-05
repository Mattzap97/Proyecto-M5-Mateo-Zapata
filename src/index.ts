
import { createMcpServer } from "./utils/server";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";





async function main(): Promise<void> {

    const server = createMcpServer();

    const transport = new StdioServerTransport();

    await server.connect(transport);


    console.error("[MCP] servidor iniciado correctamente mediante STDIO");

}


//EJECUCIÓN DEL MCP SERVER
main().catch((error: unknown) => {

    console.error("[MCP] Error fatal al iniciar el servidor:", error);

    process.exit(1);
})