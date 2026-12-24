ALTER TABLE "canciones" ADD COLUMN "tono" text;--> statement-breakpoint
ALTER TABLE "canciones" ADD COLUMN "tempo" integer;--> statement-breakpoint
ALTER TABLE "canciones" ADD COLUMN "youtube_url" text;--> statement-breakpoint
ALTER TABLE "canciones" ADD CONSTRAINT "canciones_tono_valido" CHECK ("canciones"."tono" ~ '^[A-G][#b]?m?$');--> statement-breakpoint
ALTER TABLE "canciones" ADD CONSTRAINT "canciones_tempo_valido" CHECK ("canciones"."tempo" between 20 and 300);