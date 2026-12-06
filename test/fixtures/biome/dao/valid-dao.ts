import type { ExampleDao } from "./service.ts";

export function createExampleDao() {
	return { find: () => undefined } satisfies ExampleDao;
}
