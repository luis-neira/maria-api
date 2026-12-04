import { Type } from "typebox";

import { PositiveInt32 } from "../schemas.ts";

export const ChurchPrecept = Type.Object({
	id: PositiveInt32,
	displayOrder: Type.Integer(),
	text: Type.String(),
});

export type ChurchPrecept = Type.Static<typeof ChurchPrecept>;
