import { Type } from "typebox";

export const StateOfLifeSchema = Type.Object({
	key: Type.String(),
	stateOfLifeCategoryKey: Type.String(),
	title: Type.String(),
});

export type StateOfLife = Type.Static<typeof StateOfLifeSchema>;
