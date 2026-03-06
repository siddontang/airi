import { desc, eq, sql } from 'drizzle-orm'
import type { TiDBDrizzle } from './connection'
import { chatMessages, photos, stickers, joinedChats, stickerPacks, recentSentStickers } from './schema'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface InsertMessageInput {
  platform: string
  fromId: string
  fromName: string
  inChatId: string
  content: string
  isReply?: boolean
  replyToName?: string
  contentVector1536?: number[]
  contentVector768?: number[]
}

export interface InsertPhotoInput {
  platform: string
  fileId: string
  imageBase64?: string
  imagePath?: string
  description: string
  descriptionVector1536?: number[]
  descriptionVector768?: number[]
}

export interface InsertStickerInput {
  platform: string
  fileId: string
  imageBase64?: string
  imagePath?: string
  description: string
  descriptionVector1536?: number[]
  descriptionVector768?: number[]
}

export interface VectorSearchResult<T> {
  record: T
  distance: number
}

// ---------------------------------------------------------------------------
// Memory driver
// ---------------------------------------------------------------------------

export class MemoryDriver {
  constructor(private db: TiDBDrizzle) {}

  // ---- Chat Messages ----

  async insertMessage(input: InsertMessageInput) {
    const now = Date.now()
    const id = crypto.randomUUID()

    await this.db.insert(chatMessages).values({
      id,
      platform: input.platform,
      fromId: input.fromId,
      fromName: input.fromName,
      inChatId: input.inChatId,
      content: input.content,
      isReply: input.isReply ?? false,
      replyToName: input.replyToName ?? '',
      createdAt: now,
      updatedAt: now,
      contentVector1536: input.contentVector1536,
      contentVector768: input.contentVector768,
    })

    return id
  }

  async getRecentMessages(chatId: string, limit = 50) {
    return this.db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.inChatId, chatId))
      .orderBy(desc(chatMessages.createdAt))
      .limit(limit)
  }

  async searchSimilarMessages(
    vector: number[],
    limit = 10,
    dimension: 768 | 1536 = 1536,
  ): Promise<VectorSearchResult<typeof chatMessages.$inferSelect>[]> {
    const col = dimension === 768 ? 'content_vector_768' : 'content_vector_1536'
    const vecStr = JSON.stringify(vector)

    const rows = await this.db.execute(sql`
      SELECT *, VEC_COSINE_DISTANCE(${sql.identifier(col)}, ${vecStr}) AS distance
      FROM chat_messages
      WHERE ${sql.identifier(col)} IS NOT NULL
      ORDER BY VEC_COSINE_DISTANCE(${sql.identifier(col)}, ${vecStr}) ASC
      LIMIT ${limit}
    `)

    return ((rows as unknown as any[][])[0]).map((row: any) => ({
      record: row,
      distance: row.distance,
    }))
  }

  // ---- Photos ----

  async insertPhoto(input: InsertPhotoInput) {
    const now = Date.now()
    const id = crypto.randomUUID()

    await this.db.insert(photos).values({
      id,
      platform: input.platform,
      fileId: input.fileId,
      imageBase64: input.imageBase64 ?? '',
      imagePath: input.imagePath ?? '',
      description: input.description,
      createdAt: now,
      updatedAt: now,
      descriptionVector1536: input.descriptionVector1536,
      descriptionVector768: input.descriptionVector768,
    })

    return id
  }

  async searchSimilarPhotos(
    vector: number[],
    limit = 10,
    dimension: 768 | 1536 = 1536,
  ): Promise<VectorSearchResult<typeof photos.$inferSelect>[]> {
    const col =
      dimension === 768 ? 'description_vector_768' : 'description_vector_1536'
    const vecStr = JSON.stringify(vector)

    const rows = await this.db.execute(sql`
      SELECT *, VEC_COSINE_DISTANCE(${sql.identifier(col)}, ${vecStr}) AS distance
      FROM photos
      WHERE ${sql.identifier(col)} IS NOT NULL
      ORDER BY VEC_COSINE_DISTANCE(${sql.identifier(col)}, ${vecStr}) ASC
      LIMIT ${limit}
    `)

    return ((rows as unknown as any[][])[0]).map((row: any) => ({
      record: row,
      distance: row.distance,
    }))
  }

  // ---- Stickers ----

  async insertSticker(input: InsertStickerInput) {
    const now = Date.now()
    const id = crypto.randomUUID()

    await this.db.insert(stickers).values({
      id,
      platform: input.platform,
      fileId: input.fileId,
      imageBase64: input.imageBase64 ?? '',
      imagePath: input.imagePath ?? '',
      description: input.description,
      createdAt: now,
      updatedAt: now,
      descriptionVector1536: input.descriptionVector1536,
      descriptionVector768: input.descriptionVector768,
    })

    return id
  }

  async searchSimilarStickers(
    vector: number[],
    limit = 10,
    dimension: 768 | 1536 = 1536,
  ): Promise<VectorSearchResult<typeof stickers.$inferSelect>[]> {
    const col =
      dimension === 768 ? 'description_vector_768' : 'description_vector_1536'
    const vecStr = JSON.stringify(vector)

    const rows = await this.db.execute(sql`
      SELECT *, VEC_COSINE_DISTANCE(${sql.identifier(col)}, ${vecStr}) AS distance
      FROM stickers
      WHERE ${sql.identifier(col)} IS NOT NULL
      ORDER BY VEC_COSINE_DISTANCE(${sql.identifier(col)}, ${vecStr}) ASC
      LIMIT ${limit}
    `)

    return ((rows as unknown as any[][])[0]).map((row: any) => ({
      record: row,
      distance: row.distance,
    }))
  }

  // ---- Joined Chats ----

  async upsertJoinedChat(platform: string, chatId: string, chatName: string) {
    const now = Date.now()
    const id = crypto.randomUUID()

    // Use INSERT ... ON DUPLICATE KEY UPDATE pattern
    await this.db.execute(sql`
      INSERT INTO joined_chats (id, platform, chat_id, chat_name, created_at, updated_at)
      VALUES (${id}, ${platform}, ${chatId}, ${chatName}, ${now}, ${now})
      ON DUPLICATE KEY UPDATE chat_name = VALUES(chat_name), updated_at = VALUES(updated_at)
    `)
  }

  async getJoinedChats() {
    return this.db.select().from(joinedChats).orderBy(desc(joinedChats.updatedAt))
  }

  // ---- Sticker Packs ----

  async insertStickerPack(platform: string, platformId: string, name: string, description: string) {
    const now = Date.now()
    const id = crypto.randomUUID()

    await this.db.insert(stickerPacks).values({
      id,
      platform,
      platformId,
      name,
      description,
      createdAt: now,
      updatedAt: now,
    })

    return id
  }

  // ---- Recent Sent Stickers ----

  async recordSentSticker(stickerId: string) {
    const now = Date.now()
    const id = crypto.randomUUID()

    await this.db.insert(recentSentStickers).values({
      id,
      stickerId,
      createdAt: now,
      updatedAt: now,
    })
  }

  async getRecentSentStickers(limit = 20) {
    return this.db
      .select()
      .from(recentSentStickers)
      .orderBy(desc(recentSentStickers.createdAt))
      .limit(limit)
  }
}
