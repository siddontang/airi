# @proj-airi/memory-tidb

TiDB Cloud memory driver for [Project AIRI](https://github.com/moeru-ai/airi) — drop-in replacement for `@proj-airi/memory-pgvector` with native vector search.

## Why TiDB?

- **Native vector search** — `VECTOR(N)` columns with HNSW indexes, same as pgvector but MySQL-compatible
- **TiDB Cloud Serverless** — free tier with 25 GiB storage, auto-scales to zero, no ops
- **MySQL ecosystem** — works with every MySQL tool, driver, and ORM
- **HTAP** — handles both real-time chat inserts and analytical queries on the same database

## Quick Start

### 1. Create a TiDB Cloud Serverless cluster

Sign up at [tidbcloud.com](https://tidbcloud.com) (free tier available) and create a Serverless cluster.

### 2. Run the migration

Copy the connection string from TiDB Cloud console, then run the migration SQL:

```bash
mysql --comments -u 'your-user' -h 'your-host' -P 4000 -D airi --ssl-mode=VERIFY_IDENTITY < drizzle/0000_init.sql
```

### 3. Install

```bash
pnpm add @proj-airi/memory-tidb
```

### 4. Configure

Set environment variables:

```env
TIDB_HOST=gateway01.ap-southeast-1.prod.aws.tidbcloud.com
TIDB_PORT=4000
TIDB_USER=xxx.root
TIDB_PASSWORD=your-password
TIDB_DATABASE=airi
```

Or use a connection URL:

```env
DATABASE_URL=mysql://user:pass@host:4000/airi
```

### 5. Use

```typescript
import { createMemoryDriver } from '@proj-airi/memory-tidb'

const memory = await createMemoryDriver()

// Store a chat message with embedding
await memory.insertMessage({
  platform: 'twitch',
  fromId: 'user123',
  fromName: 'viewer',
  inChatId: 'stream-chat',
  content: 'Hello AIRI! Do you remember me?',
  contentVector1536: embedding, // from your embedding model
})

// Semantic search — find similar messages
const results = await memory.searchSimilarMessages(queryVector, 5)
for (const { record, distance } of results) {
  console.log(`[${distance.toFixed(4)}] ${record.from_name}: ${record.content}`)
}

// Get recent messages for context
const recent = await memory.getRecentMessages('stream-chat', 20)
```

## API

### `createMemoryDriver(config?)`

Factory function that creates a connected `MemoryDriver` instance.

### `MemoryDriver`

| Method | Description |
|--------|-------------|
| `insertMessage(input)` | Store a chat message with optional vector embedding |
| `getRecentMessages(chatId, limit?)` | Get recent messages for a chat (default 50) |
| `searchSimilarMessages(vector, limit?, dimension?)` | Semantic search across messages |
| `insertPhoto(input)` | Store a photo with optional description embedding |
| `searchSimilarPhotos(vector, limit?, dimension?)` | Semantic search across photos |
| `insertSticker(input)` | Store a sticker with optional description embedding |
| `searchSimilarStickers(vector, limit?, dimension?)` | Semantic search across stickers |
| `upsertJoinedChat(platform, chatId, chatName)` | Track joined chats |
| `getJoinedChats()` | List all joined chats |
| `insertStickerPack(...)` | Store sticker pack metadata |
| `recordSentSticker(stickerId)` | Track recently sent stickers |
| `getRecentSentStickers(limit?)` | Get recently sent stickers |

### Vector dimensions

Both 768 and 1536 dimension embeddings are supported. Pass `dimension` parameter to search methods:

```typescript
// OpenAI text-embedding-3-small (1536)
await memory.searchSimilarMessages(vector, 10, 1536)

// Smaller models (768)
await memory.searchSimilarMessages(vector, 10, 768)
```

## Migrating from memory-pgvector

This package mirrors the schema and API of `@proj-airi/memory-pgvector`. To switch:

1. Replace `@proj-airi/memory-pgvector` with `@proj-airi/memory-tidb` in your imports
2. Update connection config from PostgreSQL to TiDB
3. Run `drizzle/0000_init.sql` on your TiDB database
4. Migrate existing data if needed (schema is compatible)

## TiDB Vector Search

Under the hood, this driver uses TiDB's native vector capabilities:

```sql
-- Vector columns
content_vector_1536 VECTOR(1536)

-- HNSW indexes for fast approximate search
CREATE VECTOR INDEX idx_vec ON chat_messages ((content_vector_1536) COSINE);

-- Cosine distance search
SELECT *, VEC_COSINE_DISTANCE(content_vector_1536, '[0.1, ...]') AS distance
FROM chat_messages
ORDER BY distance ASC
LIMIT 10;
```

## License

Same as Project AIRI.
