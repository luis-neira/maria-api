import type { OtherPort } from "./service.ts";

export function createExampleDao() {
	return { find: () => undefined } satisfies Port;
}
