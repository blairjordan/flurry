-- migrate:up

-- Nothing reads pets or feeds: the office is drawn from Worktrail events alone.
-- Both are removed with their data.

-- 🐾 Pets
DROP TABLE IF EXISTS player_pets, pets;

-- 📰 Feeds
DROP FUNCTION IF EXISTS create_feed(TEXT, BOOLEAN);
DROP FUNCTION IF EXISTS create_feed_item(BIGINT, JSONB);
DROP FUNCTION IF EXISTS subscribe_feed(TEXT);
DROP TABLE IF EXISTS player_subscriptions, feed_items, feeds;
DROP FUNCTION IF EXISTS generate_unique_feed_slug(TEXT);

-- 🔑 The feeds policies were the last callers of the signed-in player lookups.
-- Browsers read as the anonymous role, so no request has a current player.
DROP FUNCTION IF EXISTS current_player_id();
DROP FUNCTION IF EXISTS current_player_provider_id();

-- migrate:down
