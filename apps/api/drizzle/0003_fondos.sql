CREATE TYPE "public"."tipo_de_fondo" AS ENUM('video', 'imagen');--> statement-breakpoint
CREATE TABLE "fondos" (
	"id" uuid PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"tipo" "tipo_de_fondo" NOT NULL,
	"ubicacion" text NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "fondos_ubicacion_unica" UNIQUE("ubicacion"),
	CONSTRAINT "fondos_nombre_no_vacio" CHECK (btrim("fondos"."nombre") <> ''),
	CONSTRAINT "fondos_ubicacion_valida" CHECK ("fondos"."ubicacion" ~ '^(videos|imagenes)/[a-z0-9.-]+$')
);
