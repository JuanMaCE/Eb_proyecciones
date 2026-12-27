CREATE TABLE "biblia_capitulos" (
	"version" text NOT NULL,
	"libro" text NOT NULL,
	"capitulo" integer NOT NULL,
	"versiculos" jsonb NOT NULL,
	"aviso" text NOT NULL,
	"comprobante" text,
	"obtenido_en" timestamp with time zone NOT NULL,
	CONSTRAINT "biblia_capitulos_version_libro_capitulo_pk" PRIMARY KEY("version","libro","capitulo")
);
--> statement-breakpoint
CREATE INDEX "biblia_capitulos_obtenido" ON "biblia_capitulos" USING btree ("obtenido_en");