import type { Conn } from '#db/types.ts'
import type { ListChurchPreceptsDao } from './list-church-precepts-service.ts'

export function createListChurchPreceptsDao(db: Conn) {
  return {
    async findAll() {
      return db
        .selectFrom('churchPrecepts')
        .selectAll()
        .orderBy('displayOrder')
        .execute()
    }
  } satisfies ListChurchPreceptsDao
}
