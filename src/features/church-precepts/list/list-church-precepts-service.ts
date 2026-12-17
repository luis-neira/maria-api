import type { ChurchPrecept } from '../church-precept.ts'

export interface ListChurchPreceptsDao {
  findAll(): Promise<ChurchPrecept[]>
}

export function createListChurchPreceptsApi(dao: ListChurchPreceptsDao) {
  return {
    list() {
      return dao.findAll()
    }
  }
}

export type ListChurchPreceptsApi = ReturnType<
  typeof createListChurchPreceptsApi
>
