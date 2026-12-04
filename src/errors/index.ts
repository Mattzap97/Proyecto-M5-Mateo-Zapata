import { z } from "zod";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { ErrorOutputSchema, type ErrorOutput } from "../schemas/schemas";

//================================ ERROR TYPES ===========================================

export type AppErrorCode = ErrorOutput["error"]["code"];

type ErrorDetail = NonNullable<ErrorOutput["error"]["details"]>[number];

interface AppErrorOptions {
    hint?: string,
    details?: ErrorDetail[];
}

export class AppError extends Error {
    public readonly code: AppErrorCode;
    public readonly hint: string | undefined;
    public readonly details: ErrorDetail[] | undefined;

    constructor(
        code: AppErrorCode,
        message: string,
        options: AppErrorOptions = {}
    ) {
        super(message);

        this.name = "AppError";
        this.code = code;
        this.hint = options.hint;
        this.details = options.details;
    }
}


//
