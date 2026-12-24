CREATE EXTENSION IF NOT EXISTS unaccent;
--> statement-breakpoint
-- unaccent() no es IMMUTABLE y no se puede indexar directamente; fijar el diccionario lo hace seguro.
CREATE FUNCTION normalizar(texto text) RETURNS text
  LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
  AS $$ SELECT lower(public.unaccent('public.unaccent'::regdictionary, texto)) $$;
