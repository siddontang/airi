-- @proj-airi/memory-tidb — TiDB Cloud migration
-- Run this against your TiDB Cloud Serverless database.

CREATE TABLE IF NOT EXISTS `chat_messages` (
    `id` VARCHAR(36) PRIMARY KEY,
    `platform` TEXT NOT NULL DEFAULT '',
    `from_id` TEXT NOT NULL DEFAULT '',
    `from_name` TEXT NOT NULL DEFAULT '',
    `in_chat_id` TEXT NOT NULL DEFAULT '',
    `content` TEXT NOT NULL DEFAULT '',
    `is_reply` BOOLEAN NOT NULL DEFAULT FALSE,
    `reply_to_name` TEXT NOT NULL DEFAULT '',
    `created_at` BIGINT NOT NULL DEFAULT 0,
    `updated_at` BIGINT NOT NULL DEFAULT 0,
    `content_vector_1536` VECTOR(1536),
    `content_vector_768` VECTOR(768)
);

CREATE TABLE IF NOT EXISTS `joined_chats` (
    `id` VARCHAR(36) PRIMARY KEY,
    `platform` TEXT NOT NULL DEFAULT '',
    `chat_id` TEXT NOT NULL DEFAULT '',
    `chat_name` TEXT NOT NULL DEFAULT '',
    `created_at` BIGINT NOT NULL DEFAULT 0,
    `updated_at` BIGINT NOT NULL DEFAULT 0,
    UNIQUE INDEX `idx_chat_id` (`chat_id`(255))
);

CREATE TABLE IF NOT EXISTS `photos` (
    `id` VARCHAR(36) PRIMARY KEY,
    `platform` TEXT NOT NULL DEFAULT '',
    `file_id` TEXT NOT NULL DEFAULT '',
    `image_base64` TEXT NOT NULL DEFAULT '',
    `image_path` TEXT NOT NULL DEFAULT '',
    `description` TEXT NOT NULL DEFAULT '',
    `created_at` BIGINT NOT NULL DEFAULT 0,
    `updated_at` BIGINT NOT NULL DEFAULT 0,
    `description_vector_1536` VECTOR(1536),
    `description_vector_768` VECTOR(768)
);

CREATE TABLE IF NOT EXISTS `stickers` (
    `id` VARCHAR(36) PRIMARY KEY,
    `platform` TEXT NOT NULL DEFAULT '',
    `file_id` TEXT NOT NULL DEFAULT '',
    `image_base64` TEXT NOT NULL DEFAULT '',
    `image_path` TEXT NOT NULL DEFAULT '',
    `description` TEXT NOT NULL DEFAULT '',
    `created_at` BIGINT NOT NULL DEFAULT 0,
    `updated_at` BIGINT NOT NULL DEFAULT 0,
    `description_vector_1536` VECTOR(1536),
    `description_vector_768` VECTOR(768)
);

CREATE TABLE IF NOT EXISTS `sticker_packs` (
    `id` VARCHAR(36) PRIMARY KEY,
    `platform` TEXT NOT NULL DEFAULT '',
    `platform_id` TEXT NOT NULL DEFAULT '',
    `name` TEXT NOT NULL DEFAULT '',
    `description` TEXT NOT NULL DEFAULT '',
    `created_at` BIGINT NOT NULL DEFAULT 0,
    `updated_at` BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS `recent_sent_stickers` (
    `id` VARCHAR(36) PRIMARY KEY,
    `sticker_id` VARCHAR(36) NOT NULL,
    `created_at` BIGINT NOT NULL DEFAULT 0,
    `updated_at` BIGINT NOT NULL DEFAULT 0
);

-- Vector indexes (HNSW with cosine distance — TiDB syntax)
CREATE VECTOR INDEX idx_chat_msg_vec_1536 ON `chat_messages` ((content_vector_1536) COSINE);
CREATE VECTOR INDEX idx_chat_msg_vec_768 ON `chat_messages` ((content_vector_768) COSINE);
CREATE VECTOR INDEX idx_photos_vec_1536 ON `photos` ((description_vector_1536) COSINE);
CREATE VECTOR INDEX idx_photos_vec_768 ON `photos` ((description_vector_768) COSINE);
CREATE VECTOR INDEX idx_stickers_vec_1536 ON `stickers` ((description_vector_1536) COSINE);
CREATE VECTOR INDEX idx_stickers_vec_768 ON `stickers` ((description_vector_768) COSINE);

-- Regular indexes for common queries
CREATE INDEX idx_chat_msg_chat ON `chat_messages` (`in_chat_id`(255));
CREATE INDEX idx_chat_msg_created ON `chat_messages` (`created_at`);
CREATE INDEX idx_recent_stickers_created ON `recent_sent_stickers` (`created_at`);
