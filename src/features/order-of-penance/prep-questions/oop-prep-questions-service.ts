type PrepQuestion = {
	id: number;
	displayOrder: number;
	text: string;
};

export interface OopPrepQuestionsDao {
	list(): Promise<PrepQuestion[]>;
}

export function createOopPrepQuestionsService(dao: OopPrepQuestionsDao) {
	return { list: () => dao.list() };
}

export type OopPrepQuestionsService = ReturnType<
	typeof createOopPrepQuestionsService
>;
