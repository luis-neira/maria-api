import { Type } from "typebox";

export const StateOfLifeCategorySchema = Type.Object({
	key: Type.String(),
	title: Type.String(),
});

export type StateOfLifeCategory = Type.Static<typeof StateOfLifeCategorySchema>;
