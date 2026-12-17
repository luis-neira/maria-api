import type { Conn } from '#db/types.ts'
import type { GetChurchPreceptByIdDao } from './get-church-precept-by-id-service.ts'

export function createGetChurchPreceptByIdDao(db: Conn) {
  return {
    async findById(id: number) {
      return db
        .selectFrom('churchPrecepts')
        .selectAll()
        .where('id', '=', id)
        .executeTakeFirst()
    }
  } satisfies GetChurchPreceptByIdDao
}
