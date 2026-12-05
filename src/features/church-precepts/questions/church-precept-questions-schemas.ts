import { Type } from "typebox";

import { ChurchPrecept } from "../church-precepts-schemas.ts";

export const ChurchPreceptQuestion = Type.Object({
	id: Type.Integer(),
	churchPreceptId: Type.Index(ChurchPrecept, ["id"]),
	displayOrder: Type.Integer(),
	text: Type.String(),
});

export type ChurchPreceptQuestion = Type.Static<typeof ChurchPreceptQuestion>;
