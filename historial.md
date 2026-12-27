# Historial

Lo que se hizo y lo que falta. Al resolver un pendiente, márcalo y anota la fecha.

## Pendientes

### Canciones del Excel (nov – dic 2026) sin importar: falta la letra

- [ ] **Vasijas Rotas** — Hillsong. Mujer G, hombre G. Falta también el tempo.
      <https://www.youtube.com/watch?v=6GDgPh_ilEM>
- [ ] **En Tu Nombre** — Bani Muñoz. Hombre A, 120 BPM. El Excel dice que la letra está en el archivo de la iglesia.
      Video posible: <https://www.youtube.com/watch?v=GzT9jG3H4n4>
- [ ] **Todo Lo Haces Bien** — Gateway Worship Español. Hombre A, 117 BPM.
      <https://www.youtube.com/watch?v=O0p4YfbKmGs>

### Datos que faltan

- [ ] Autor y enlace, hoy "Por confirmar": **Te Doy Gracias, Señor** (venía como `CANTO.txt`) y
      **El Nombre de Jesús (Es el Vencedor)**. Los dos títulos también son provisionales.
- [ ] Tempo: A Saltar, Alabemos, Gracias, Por Siempre Te Alabaré / Venció, Socorro.
- [ ] Tono de mujer: Estar Contigo, Tan Tan Bueno.
- [ ] Tono de hombre: Al Que Es Digno, Alabemos, Aquí Estoy, Danzaré, Jesús, Vengo a Ti,
      Por Siempre Te Alabaré / Venció, Socorro.
- [ ] Tonos y tempo de las 46 canciones que no estaban en el Excel. "Abre los Cielos" solo tiene su tono general (F) y tempo.

### Por revisar

- [ ] División en estrofa, coro y puente: se hizo leyendo la letra, sin escuchar las canciones. Empezar por
      Medley Alabanzas, Mi Plenitud y Tú, que venían desordenadas.
- [ ] **A Saltar**: el Excel dice "letra modificada en coro"; confirmar que sea la versión de la iglesia.
- [ ] **Por Siempre Te Alabaré / Venció**: la letra venía como de Planetshakers y el Excel dice Ingrid Rosario / Lakewood.
- [ ] Enlaces que no venían en el Excel: se eligieron por título y canal, sin ver los videos. No son de canales
      oficiales los de Al Estar Aquí y Al Que Está Sentado en el Trono.

### Licencia

- [x] En Bendición confirmó que se puede distribuir su logo y que JuanMaCE es el propietario del programa (2026-12-24).
- [ ] Dejar esa confirmación por escrito y firmada.
- [ ] Que un abogado revise `LICENSE.md`.
- [ ] Permitir que cada iglesia ponga su propio logo en la proyección: hoy el botón Logo siempre muestra el de En Bendición.

### Biblia

- [ ] Historial real de versículos (el que se ve es de ejemplo) y pasajes en la lista del día.
- [ ] RVR1960: formulario para la Sociedad Bíblica Americana (licensing@americanbible.org) preparado el 2026-12-24.
- [ ] TLA: mensaje para Sociedades Bíblicas Unidas preparado el 2026-12-24.
- [ ] Guardar una copia de los acuerdos de NTV, LBLA y MSG. En API.Bible se declaró que el uso es para servicios.

### Ideas a futuro

- [ ] Compás de la canción (Jesús, Vengo a Ti es 6/8): la app no tiene dónde guardarlo.
- [ ] Tutoriales, charts y multitracks: el Excel los trae y la app no los guarda.
- [ ] Apuntes de prédica con versículos (`Tio hector.txt`): no se importaron porque no son una canción.

## Hecho

### 2026-12-24

- Se importaron 69 canciones desde los txt de Holyrics, con los datos del Excel. Los `.muf` están cifrados: hay que
  exportar desde Holyrics como txt.
- No se importaron las versiones cortas repetidas de A Quién Iré y Cuerdas de Amor.
- Confirmado: "Aleluya al Rey" es de CFAMUSIC y `sin_titulo.txt` es "Vives en Mí" de Hillsong.
- Campos separados de tono de mujer y de hombre (migración `0009`), con un recuadro de color propio en las listas.
- Biblia con texto real (migración `0010`): RV1909 y VBL completas sin internet; NTV, LBLA y MSG por API.Bible, marcadas
  con "(API)".
- Los versículos se proyectan sobre el mismo fondo que las canciones, con la cita y los derechos en pequeño abajo a la
  izquierda.
