import { Type } from "typebox";

import { ChurchPrecept } from "../church-precepts-schemas.ts";

export const ChurchPreceptQuestion = Type.Object({
	id: Type.Integer(),
	churchPreceptNumber: Type.Index(ChurchPrecept, ["number"]),
	questionPosition: Type.Integer(),
	text: Type.String(),
});

export type ChurchPreceptQuestion = Type.Static<typeof ChurchPreceptQuestion>;
