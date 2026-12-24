ALTER TABLE "lista_elementos" DROP CONSTRAINT "lista_elementos_cancion_id_canciones_id_fk";
--> statement-breakpoint
ALTER TABLE "lista_elementos" ADD CONSTRAINT "lista_elementos_cancion_id_canciones_id_fk" FOREIGN KEY ("cancion_id") REFERENCES "public"."canciones"("id") ON DELETE cascade ON UPDATE no action;