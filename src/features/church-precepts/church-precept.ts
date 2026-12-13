import { Type } from "typebox";

import { PositiveInt32 } from "#shared/schemas.ts";

export const ChurchPreceptSchema = Type.Object({
	id: PositiveInt32,
	displayOrder: PositiveInt32,
	text: Type.String(),
});

export type ChurchPrecept = Type.Static<typeof ChurchPreceptSchema>;
