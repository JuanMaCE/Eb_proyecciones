CREATE TABLE "hoja_aplicadas" (
	"fecha" date PRIMARY KEY NOT NULL,
	"canciones" uuid[] NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hoja_nombres" (
	"nombre" text PRIMARY KEY NOT NULL,
	"cancion_id" uuid NOT NULL
);
--> statement-breakpoint
ALTER TABLE "hoja_nombres" ADD CONSTRAINT "hoja_nombres_cancion_id_canciones_id_fk" FOREIGN KEY ("cancion_id") REFERENCES "public"."canciones"("id") ON DELETE cascade ON UPDATE no action;