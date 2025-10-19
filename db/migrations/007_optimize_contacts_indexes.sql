-- Optimize contacts table for faster searches and pagination
-- Migration: 007_optimize_contacts_indexes.sql

-- Add indexes for search functionality
CREATE INDEX IF NOT EXISTS idx_contacts_first_name_gin ON contacts USING gin(first_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_contacts_last_name_gin ON contacts USING gin(last_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_contacts_city_gin ON contacts USING gin(city gin_trgm_ops);

-- Add index for ordering by ID (used in pagination)
CREATE INDEX IF NOT EXISTS idx_contacts_id_desc ON contacts(id DESC);

-- Composite index for common search patterns
CREATE INDEX IF NOT EXISTS idx_contacts_search_composite ON contacts(first_name, last_name, city);

-- Add trigram extension if not exists (for fuzzy text search)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Analyze table to update statistics
ANALYZE contacts;