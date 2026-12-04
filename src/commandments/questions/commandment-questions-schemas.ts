import { Type } from "typebox";

import { Commandment } from "../commandments-schemas.ts";

export const CommandmentQuestion = Type.Object({
	id: Type.Integer(),
	commandmentId: Type.Index(Commandment, ["id"]),
	questionPosition: Type.Integer(),
	text: Type.String(),
});

export type CommandmentQuestion = Type.Static<typeof CommandmentQuestion>;
