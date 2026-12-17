import { Type } from 'typebox'

import { ChurchPreceptSchema } from '../../church-precept.ts'

export const ChurchPreceptQuestionSchema = Type.Object({
  id: Type.Integer(),
  churchPreceptId: Type.Index(ChurchPreceptSchema, ['id']),
  displayOrder: Type.Integer(),
  text: Type.String()
})

export type ChurchPreceptQuestion = Type.Static<
  typeof ChurchPreceptQuestionSchema
>
