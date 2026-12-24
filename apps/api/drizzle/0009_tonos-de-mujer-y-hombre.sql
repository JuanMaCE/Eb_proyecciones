ALTER TABLE "canciones" ADD COLUMN "tono_mujer" text;--> statement-breakpoint
ALTER TABLE "canciones" ADD COLUMN "tono_hombre" text;--> statement-breakpoint
ALTER TABLE "canciones" ADD CONSTRAINT "canciones_tono_mujer_valido" CHECK ("canciones"."tono_mujer" ~ '^[A-G][#b]?m?$');--> statement-breakpoint
ALTER TABLE "canciones" ADD CONSTRAINT "canciones_tono_hombre_valido" CHECK ("canciones"."tono_hombre" ~ '^[A-G][#b]?m?$');