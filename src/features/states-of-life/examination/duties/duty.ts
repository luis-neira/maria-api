import { Type } from 'typebox'

export const DutySchema = Type.Object({
  id: Type.Integer(),
  stateOfLifeExaminationId: Type.Integer(),
  displayOrder: Type.Integer(),
  title: Type.String()
})

export type Duty = Type.Static<typeof DutySchema>
