import type { Conn } from "#db/types.ts";

export function audiencesQuery(db: Conn) {
	return db
		.selectFrom("audiences")
		.select([
			"audiences.key",
			"audiences.audienceCategoryKey",
			"audiences.title",
		]);
}

export function createAudiencesRepository(db: Conn) {
	return {
		list: () => audiencesQuery(db).orderBy("audiences.title").execute(),
		getByKey: (key: string) =>
			audiencesQuery(db).where("audiences.key", "=", key).executeTakeFirst(),
	};
}

export type AudiencesRepository = ReturnType<typeof createAudiencesRepository>;
