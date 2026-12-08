
import { createMcpServer } from "./utils/server";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { logger } from "./utils/logging.js";





async function main(): Promise<void> {

    const server = createMcpServer();

    const transport = new StdioServerTransport();

    await server.connect(transport);


    logger.info("Servidor MCP iniciado correctamente mediante STDIO");

}


//EJECUCIÓN DEL MCP SERVER
main().catch((error: unknown) => {

    logger.error(
        "Error fatal al iniciar el servidor",
        { operation: "server-startup" },
        error
    )

    process.exit(1);
})