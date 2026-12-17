import { AppError } from '#shared/errors.ts'
import type { ChurchPrecept } from '../church-precept.ts'

export interface GetChurchPreceptByIdDao {
  findById(id: number): Promise<ChurchPrecept | undefined>
}

export function createGetChurchPreceptByIdApi(dao: GetChurchPreceptByIdDao) {
  return {
    async getById(id: number) {
      const churchPrecept = await dao.findById(id)

      if (!churchPrecept) {
        throw new AppError('NOT_FOUND', `Church Precept ${id} not found.`)
      }

      return churchPrecept
    }
  }
}

export type GetChurchPreceptByIdApi = ReturnType<
  typeof createGetChurchPreceptByIdApi
>
