import { Type } from 'typebox'

export const BadRequest = Type.Object({
  title: Type.Literal('Bad Request'),
  status: Type.Literal(400),
  detail: Type.String()
})

export const NotFound = Type.Object({
  title: Type.Literal('Not Found'),
  status: Type.Literal(404),
  detail: Type.String()
})
