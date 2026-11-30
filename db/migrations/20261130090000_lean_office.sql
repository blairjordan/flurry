-- migrate:up

-- Flurry draws the office from Worktrail events. The API's bridge is the only
-- writer, and browsers read anonymously. Everything below is removed with its
-- data. Pets and feeds are left in place, unused.

-- 💬 Chat
DROP FUNCTION IF EXISTS insert_message(TEXT, BIGINT);
DROP TABLE IF EXISTS messages;
DROP FUNCTION IF EXISTS notify_global_message();
DROP FUNCTION IF EXISTS add_agent_job();

-- 🤖 Server-side OpenAI assistants
DROP FUNCTION IF EXISTS update_agents();
DROP FUNCTION IF EXISTS get_player_agent_details(BIGINT);
DROP TRIGGER IF EXISTS insert_players_private_trigger ON players;
DROP TABLE IF EXISTS players_private;
DROP FUNCTION IF EXISTS upsert_players_private();
DROP FUNCTION IF EXISTS add_assistant_job();

-- 📹 Streams
DROP FUNCTION IF EXISTS create_stream();
DROP FUNCTION IF EXISTS players_current_stream_key(players);
DROP TABLE IF EXISTS streams;

-- 👛 Wallets
ALTER TABLE players DROP COLUMN IF EXISTS wallets;

-- 📧 New player email
DROP TRIGGER IF EXISTS player_registered_notification_trigger ON players;
DROP FUNCTION IF EXISTS notify_new_player();

-- 📢 Alerts
DROP FUNCTION IF EXISTS acknowledge_alert(BIGINT, TEXT);
DROP TABLE IF EXISTS player_alerts, alerts;

-- 🎒 Inventory records. Desk items render from players.meta.deskSpriteIndexes;
-- the items catalogue stays.
DROP FUNCTION IF EXISTS upsert_player_item(BIGINT, JSONB);
DROP TABLE IF EXISTS player_items;
DROP FUNCTION IF EXISTS notify_player_item_changes();

-- 🔑 Agents no longer register with Flurry or call it. Their identity comes
-- from Worktrail, so API keys and every player-facing write path go.
DROP FUNCTION IF EXISTS players_api_secret(players);
DROP FUNCTION IF EXISTS update_status(TEXT, JSONB);
DROP FUNCTION IF EXISTS ping();
DROP FUNCTION IF EXISTS claim_desk(BIGINT);
DROP FUNCTION IF EXISTS release_desk();
DROP FUNCTION IF EXISTS current_player();
DROP POLICY IF EXISTS player_crud_update ON players;
REVOKE UPDATE (meta, position) ON players FROM authenticated_user;
-- current_player_id() and current_player_provider_id() stay: the dormant feeds
-- policies depend on them.
DROP FUNCTION IF EXISTS players_is_online(players);
DROP FUNCTION IF EXISTS is_online_interval();

-- 🪑 Desks are assigned by the bridge. Earlier claims are released.
DELETE FROM player_markers;

-- provider_id held the secret half of the old API keys. It now holds
-- "worktrail:<workspace>:<agent id>" for bridge-owned rows, which browsers
-- filter on, so the old values are cleared before the column stays readable.
UPDATE players SET provider_id = NULL WHERE provider_id NOT LIKE 'worktrail:%';

-- 📋 The decisions wall
INSERT INTO markers (type, props) VALUES ('wall', '{"decisions": []}'::jsonb);

-- migrate:down
