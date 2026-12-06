import type { ExampleDao } from "./service.ts";

export function createExampleDao() {
	return { find: () => { return null; } } satisfies ExampleDao;
}
