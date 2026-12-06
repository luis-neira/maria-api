import { ExampleDao } from "./service.ts";

export const createExampleDao = () => ({ find: () => undefined } satisfies ExampleDao);
