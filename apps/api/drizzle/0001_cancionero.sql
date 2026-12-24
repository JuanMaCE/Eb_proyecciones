CREATE TYPE "public"."rol_de_autor" AS ENUM('principal', 'coautor');--> statement-breakpoint
CREATE TABLE "autores" (
	"id" uuid PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	CONSTRAINT "autores_nombre_no_vacio" CHECK (btrim("autores"."nombre") <> '')
);
--> statement-breakpoint
CREATE TABLE "cancion_autores" (
	"cancion_id" uuid NOT NULL,
	"autor_id" uuid NOT NULL,
	"rol" "rol_de_autor" NOT NULL,
	CONSTRAINT "cancion_autores_cancion_id_autor_id_pk" PRIMARY KEY("cancion_id","autor_id")
);
--> statement-breakpoint
CREATE TABLE "canciones" (
	"id" uuid PRIMARY KEY NOT NULL,
	"titulo" text NOT NULL,
	"letra" jsonb NOT NULL,
	"creada_en" timestamp with time zone DEFAULT now() NOT NULL,
	"actualizada_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "canciones_titulo_no_vacio" CHECK (btrim("canciones"."titulo") <> ''),
	CONSTRAINT "canciones_letra_valida" CHECK ((jsonb_typeof("canciones"."letra" -> 'secciones') = 'array' and jsonb_typeof("canciones"."letra" -> 'orden') = 'array') is true)
);
--> statement-breakpoint
ALTER TABLE "cancion_autores" ADD CONSTRAINT "cancion_autores_cancion_id_canciones_id_fk" FOREIGN KEY ("cancion_id") REFERENCES "public"."canciones"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cancion_autores" ADD CONSTRAINT "cancion_autores_autor_id_autores_id_fk" FOREIGN KEY ("autor_id") REFERENCES "public"."autores"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "autores_nombre_unico" ON "autores" USING btree (normalizar("nombre"));--> statement-breakpoint
CREATE INDEX "cancion_autores_autor" ON "cancion_autores" USING btree ("autor_id");--> statement-breakpoint
CREATE UNIQUE INDEX "cancion_autores_un_principal" ON "cancion_autores" USING btree ("cancion_id") WHERE "cancion_autores"."rol" = 'principal';