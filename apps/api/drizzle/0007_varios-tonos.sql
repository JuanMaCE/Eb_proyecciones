ALTER TABLE "canciones" ADD COLUMN "tonos" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
-- Conserva el tono de las canciones que ya existen.
UPDATE "canciones" SET "tonos" = ARRAY["tono"] WHERE "tono" IS NOT NULL;--> statement-breakpoint
ALTER TABLE "canciones" ADD CONSTRAINT "canciones_tonos_validos" CHECK (array_to_string("canciones"."tonos", ',', '?') ~ '^([A-G][#b]?m?(,[A-G][#b]?m?){0,2})?$');