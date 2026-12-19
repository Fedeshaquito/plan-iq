# Correlativas Ingeniería Química

Mapa interactivo del plan de Ingeniería Química (UTN): cargá el estado de cada materia y mirá cuáles podés cursar según las correlativas. Es una app web instalable (PWA) que funciona sin internet.

Para actualizarla, editá `index.html` y subí `VERSION` en `sw.js`.

También tiene una sección de **horarios de cursado** (precargada con los horarios 2025, editable desde la app) que avisa cuando una materia se superpone con otra que estás cursando. Los horarios por defecto están en `HOR_RAW` dentro de `index.html`.

En la sección **Finales y promedio** se carga la nota de cada aprobada y los aplazos (promedio con y sin aplazos); el vencimiento de regularidades está hecho pero apagado (`VENC = false`) y se ordenan los finales pendientes según cuántas materias habilitan a cursar. Estos datos van en `localStorage` con la clave `iq-utn-extra-v1`, aparte de los estados, así que los datos viejos siguen funcionando.

## Calendario académico

La pestaña **Calendario** muestra lo que viene del [calendario académico de la UTN FRLP](https://www.frlp.utn.edu.ar/calendario-academico): turnos de examen, feriados y días sin clases, inicio y fin de cursada. Además, en **Finales** aparece la próxima mesa y cuántos días faltan, y en **Horarios** la semana tiene fechas y marca los días sin clases.

Las fechas salen de `calendario.json`, que se actualiza solo: el GitHub Action **Actualizar calendario** (`.github/workflows/calendario.yml`) corre todos los lunes, lee la página con `scripts/actualizar-calendario.mjs` y guarda el archivo si cambió. Para correrlo a mano: pestaña *Actions* → *Actualizar calendario* → *Run workflow*.

Si la página cambia de formato, pasa a ser un PDF o está caída, el Action falla (GitHub avisa por mail) y no toca el archivo. La app sigue con las últimas fechas y, si pasaron más de 15 días sin actualizar, muestra "Calendario sin actualizar desde…". Ojo: es el turno general de la facultad; el día de cada materia dentro del turno no figura en esa página.

En la misma pestaña se pueden **agregar fechas propias** (parciales, recuperatorios, entregas de TP, exposiciones, finales con su día y hora). Se guardan en `localStorage` con la clave `iq-utn-fechas-v1`, aparecen en *Mi semana* y entran en el código de respaldo (campo `fe`). Si cargás un final con materia, en *Finales* se muestra tu fecha en vez del turno general.
