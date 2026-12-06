import type { FirstDao } from "./service.ts";
import { SecondDao } from "./service.ts";

export function createFirstDao() {
	return { find: () => undefined } satisfies FirstDao;
}

export function createSecondDao() {
	return { find: () => undefined } satisfies SecondDao;
}
