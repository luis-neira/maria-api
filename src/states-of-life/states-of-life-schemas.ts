import { Type } from "typebox";

export const StateOfLife = Type.Object({
	key: Type.String(),
	stateOfLifeCategoryKey: Type.String(),
	title: Type.String(),
});
