import type { ExampleDao as Port } from "./arrow-valid-service.ts";

export const createExampleDao = () => ({ find: () => undefined } satisfies Port);
