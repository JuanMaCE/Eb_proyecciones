import { Module } from '@nestjs/common';
import { CompartidoModule } from './compartido/compartido.module';
import { BibliaModule } from './contextos/biblia/biblia.module';
import { CancioneroModule } from './contextos/cancionero/cancionero.module';
import { EventosModule } from './contextos/eventos/eventos.module';
import { FondosModule } from './contextos/fondos/fondos.module';
import { ProyeccionModule } from './contextos/proyeccion/proyeccion.module';

@Module({
  imports: [
    CompartidoModule,
    CancioneroModule,
    FondosModule,
    EventosModule,
    BibliaModule,
    ProyeccionModule,
  ],
})
export class AppModule {}
