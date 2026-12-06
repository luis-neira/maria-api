import type { ExampleDao } from "./valid-service.ts";

export function createExampleDao() {
	return { find: () => undefined } satisfies ExampleDao;
}
