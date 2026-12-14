# Correlativas Ingeniería Química

Mapa interactivo del plan de Ingeniería Química (UTN): cargá el estado de cada materia y mirá cuáles podés cursar según las correlativas. Es una app web instalable (PWA) que funciona sin internet.

Para actualizarla, editá `index.html` y subí `VERSION` en `sw.js`.

También tiene una sección de **horarios de cursado** (precargada con los horarios 2025, editable desde la app) que avisa cuando una materia se superpone con otra que estás cursando. Los horarios por defecto están en `HOR_RAW` dentro de `index.html`.

En la sección **Finales y promedio** se carga la nota de cada aprobada y los aplazos (promedio con y sin aplazos), la fecha de vencimiento de cada regularidad (avisa cuando faltan 60 días o menos) y se ordenan los finales pendientes según cuántas materias habilitan a cursar. Estos datos van en `localStorage` con la clave `iq-utn-extra-v1`, aparte de los estados, así que los datos viejos siguen funcionando.
