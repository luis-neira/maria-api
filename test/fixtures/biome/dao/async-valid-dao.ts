type Port = { find: () => undefined };

export async function createExampleDao() { return { find: () => undefined } satisfies Port; }
