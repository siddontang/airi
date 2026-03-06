import {
  bigint,
  boolean,
  customType,
  mysqlTable,
  text,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/mysql-core'

// ---------------------------------------------------------------------------
// Custom VECTOR type for TiDB
// TiDB stores vectors as JSON strings, e.g. '[0.1, 0.2, 0.3]'
// ---------------------------------------------------------------------------

function vector(name: string, dimensions: number) {
  return customType<{ data: number[]; driverData: string }>({
    dataType: () => `VECTOR(${dimensions})`,
    fromDriver: (value: string) => JSON.parse(value) as number[],
    toDriver: (value: number[]) => JSON.stringify(value),
  })(name)
}

// ---------------------------------------------------------------------------
// chat_messages
// ---------------------------------------------------------------------------

export const chatMessages = mysqlTable('chat_messages', {
  id: varchar('id', { length: 36 })
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  platform: text('platform').notNull().default(''),
  fromId: text('from_id').notNull().default(''),
  fromName: text('from_name').notNull().default(''),
  inChatId: text('in_chat_id').notNull().default(''),
  content: text('content').notNull().default(''),
  isReply: boolean('is_reply').notNull().default(false),
  replyToName: text('reply_to_name').notNull().default(''),
  createdAt: bigint('created_at', { mode: 'number' }).notNull().default(0),
  updatedAt: bigint('updated_at', { mode: 'number' }).notNull().default(0),
  contentVector1536: vector('content_vector_1536', 1536),
  contentVector768: vector('content_vector_768', 768),
})

// ---------------------------------------------------------------------------
// joined_chats
// ---------------------------------------------------------------------------

export const joinedChats = mysqlTable(
  'joined_chats',
  {
    id: varchar('id', { length: 36 })
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    platform: text('platform').notNull().default(''),
    chatId: text('chat_id').notNull().default(''),
    chatName: text('chat_name').notNull().default(''),
    createdAt: bigint('created_at', { mode: 'number' }).notNull().default(0),
    updatedAt: bigint('updated_at', { mode: 'number' }).notNull().default(0),
  },
)

// ---------------------------------------------------------------------------
// photos
// ---------------------------------------------------------------------------

export const photos = mysqlTable('photos', {
  id: varchar('id', { length: 36 })
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  platform: text('platform').notNull().default(''),
  fileId: text('file_id').notNull().default(''),
  imageBase64: text('image_base64').notNull().default(''),
  imagePath: text('image_path').notNull().default(''),
  description: text('description').notNull().default(''),
  createdAt: bigint('created_at', { mode: 'number' }).notNull().default(0),
  updatedAt: bigint('updated_at', { mode: 'number' }).notNull().default(0),
  descriptionVector1536: vector('description_vector_1536', 1536),
  descriptionVector768: vector('description_vector_768', 768),
})

// ---------------------------------------------------------------------------
// stickers
// ---------------------------------------------------------------------------

export const stickers = mysqlTable('stickers', {
  id: varchar('id', { length: 36 })
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  platform: text('platform').notNull().default(''),
  fileId: text('file_id').notNull().default(''),
  imageBase64: text('image_base64').notNull().default(''),
  imagePath: text('image_path').notNull().default(''),
  description: text('description').notNull().default(''),
  createdAt: bigint('created_at', { mode: 'number' }).notNull().default(0),
  updatedAt: bigint('updated_at', { mode: 'number' }).notNull().default(0),
  descriptionVector1536: vector('description_vector_1536', 1536),
  descriptionVector768: vector('description_vector_768', 768),
})

// ---------------------------------------------------------------------------
// sticker_packs
// ---------------------------------------------------------------------------

export const stickerPacks = mysqlTable('sticker_packs', {
  id: varchar('id', { length: 36 })
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  platform: text('platform').notNull().default(''),
  platformId: text('platform_id').notNull().default(''),
  name: text('name').notNull().default(''),
  description: text('description').notNull().default(''),
  createdAt: bigint('created_at', { mode: 'number' }).notNull().default(0),
  updatedAt: bigint('updated_at', { mode: 'number' }).notNull().default(0),
})

// ---------------------------------------------------------------------------
// recent_sent_stickers
// ---------------------------------------------------------------------------

export const recentSentStickers = mysqlTable('recent_sent_stickers', {
  id: varchar('id', { length: 36 })
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  stickerId: varchar('sticker_id', { length: 36 }).notNull(),
  createdAt: bigint('created_at', { mode: 'number' }).notNull().default(0),
  updatedAt: bigint('updated_at', { mode: 'number' }).notNull().default(0),
})
