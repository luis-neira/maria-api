import { Type } from "typebox";

import { Commandment } from "../commandments-schemas.ts";

export const CommandmentQuestion = Type.Object({
	id: Type.Integer(),
	commandmentNumber: Type.Index(Commandment, ["number"]),
	displayOrder: Type.Integer(),
	text: Type.String(),
});

export type CommandmentQuestion = Type.Static<typeof CommandmentQuestion>;
