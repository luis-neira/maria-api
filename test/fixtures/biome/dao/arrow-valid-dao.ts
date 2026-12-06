import type { ExampleDao as Port } from "./service.ts";

export const createExampleDao = () => ({ find: () => undefined } satisfies Port);
