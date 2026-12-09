-- Add real-data store verification columns to exp_lead_prospects
ALTER TABLE exp_lead_prospects
  ADD COLUMN IF NOT EXISTS osm_uid VARCHAR(40) NULL,
  ADD COLUMN IF NOT EXISTS address_line VARCHAR(255) DEFAULT '',
  ADD COLUMN IF NOT EXISTS map_url VARCHAR(255) DEFAULT '',
  ADD COLUMN IF NOT EXISTS is_live_verified TINYINT(1) DEFAULT 0,
  MODIFY COLUMN source_channel ENUM('Inbound Auto-Match','Diaspora Directory','Trade Exhibition','Social Discovery','Live Web & OSM Auto-Scout') DEFAULT 'Diaspora Directory';

ALTER TABLE exp_lead_prospects
  ADD UNIQUE INDEX IF NOT EXISTS uniq_osm_uid (osm_uid);
