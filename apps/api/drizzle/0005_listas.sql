CREATE TABLE "lista_elementos" (
	"lista_id" uuid NOT NULL,
	"posicion" integer NOT NULL,
	"cancion_id" uuid NOT NULL,
	CONSTRAINT "lista_elementos_lista_id_posicion_pk" PRIMARY KEY("lista_id","posicion"),
	CONSTRAINT "lista_elementos_cancion_unica" UNIQUE("lista_id","cancion_id")
);
--> statement-breakpoint
CREATE TABLE "listas" (
	"id" uuid PRIMARY KEY NOT NULL,
	"fecha" date NOT NULL,
	CONSTRAINT "listas_fecha_unica" UNIQUE("fecha")
);
--> statement-breakpoint
ALTER TABLE "lista_elementos" ADD CONSTRAINT "lista_elementos_lista_id_listas_id_fk" FOREIGN KEY ("lista_id") REFERENCES "public"."listas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lista_elementos" ADD CONSTRAINT "lista_elementos_cancion_id_canciones_id_fk" FOREIGN KEY ("cancion_id") REFERENCES "public"."canciones"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "lista_elementos_cancion" ON "lista_elementos" USING btree ("cancion_id");