import {Buffer} from "node:buffer";
import type {IncomingMessage, ServerResponse} from "node:http";

export const MAX_BODY_BYTES = 1_000_000;

export class PayloadTooLargeError extends Error {}

export class InvalidJsonError extends Error {}

export function sendJson(response: ServerResponse, statusCode: number, data: unknown): void {
    response.writeHead(statusCode, {"Content-Type": "application/json; charset=utf-8"});
    response.end(JSON.stringify(data));
}

export function sendMethodNotAllowed(response: ServerResponse, methods: string[]): void {
    response.setHeader("Allow", methods.join(", "));
    sendJson(response, 405, {error: "Method not allowed"});
}

export function readJsonBody(request: IncomingMessage): Promise<unknown> {
    return new Promise((resolveBody, rejectBody) => {
        const chunks: Buffer[] = [];
        let totalBytes = 0;
        let bodyIsTooLarge = false;

        request.on("data", (chunk: Buffer) => {
            totalBytes += chunk.length;
            if (totalBytes > MAX_BODY_BYTES) {
                bodyIsTooLarge = true;
                return;
            }
            chunks.push(chunk);
        });

        request.on("end", () => {
            if (bodyIsTooLarge) {
                rejectBody(new PayloadTooLargeError("Request body is too large"));
                return;
            }
            try {
                resolveBody(JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown);
            } catch {
                rejectBody(new InvalidJsonError("Request body must be valid JSON"));
            }
        });

        request.on("error", rejectBody);
    });
}

export function isJsonContentType(request: IncomingMessage): boolean {
    const contentType = request.headers["content-type"];
    return contentType?.split(";")[0]?.trim().toLowerCase() === "application/json";
}
