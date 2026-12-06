import type { ExampleDao } from "./service.ts";

export function createExampleDao() {
	return { find: (value: unknown) => value ?? null } satisfies ExampleDao;
}
