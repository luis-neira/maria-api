import { Type } from "typebox";

export const StateOfLifeCategory = Type.Object({
	key: Type.String(),
	title: Type.String(),
});
