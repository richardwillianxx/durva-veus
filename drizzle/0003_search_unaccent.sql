-- Busca sem acento ("veu" encontra "véu"). unaccent é extensão confiável (trusted) desde o PostgreSQL 13.
CREATE EXTENSION IF NOT EXISTS unaccent;
--> statement-breakpoint
-- unaccent() é STABLE; o wrapper IMMUTABLE permite índice de expressão.
CREATE OR REPLACE FUNCTION immutable_unaccent(text) RETURNS text
LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT AS $$ SELECT public.unaccent('public.unaccent', $1) $$;
