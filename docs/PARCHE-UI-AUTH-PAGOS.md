# Parche MOTI — interfaz, registro, pagos y RTDB

## Archivos de este parche
- `css/variables.css` y `css/moti-refresh.css`: paleta clara de alto contraste inspirada en MOTI GO.
- `js/ui.js`: alertas, confirmaciones y cuadros de texto propios de MOTI. Se carga desde las páginas HTML.
- `js/registro-conductor.js`, `js/registro-pasajero.js`, `js/login.js`: al terminar el registro cierra la sesión recién creada y vuelve al login; se elimina la ruta inexistente `conductor-pendiente.html`. El conductor no se marca disponible si la cuenta no está aprobada y su suscripción no está vigente.
- `js/suscripcion.js`: historial de pagos sin consulta compuesta, carga primero el archivo y después registra el pago; mensajes amigables y limpieza del archivo temporal si falla el registro.
- `admin/admin.js` y `js/rutas-tarifas.js`: diálogos propios para aprobar/rechazar/eliminar.
- `database.rules.json`: reglas para ubicaciones de conductores.
- `firestore.indexes.json`: índices requeridos por las consultas administrativas y compatibilidad con el nombre legado `paidSubscriptions` mostrado en el error del navegador.

## Publicación
1. Copia estos archivos y carpetas sobre la raíz del repositorio MOTI existente, respetando sus rutas.
2. En Firebase Console > Realtime Database > Rules, pega el contenido de `database.rules.json` y publica.
3. Despliega índices: `firebase deploy --only firestore:indexes` (o créalos desde Firebase Console).
4. Publica Hosting/GitHub Pages y prueba registro, login y envío de comprobante.

## Nota sobre el índice del error
La captura del navegador pide un índice para `paidSubscriptions` con los campos `conductor` y `creadoEn`; el ZIP 1.0.1 consultaba `pagosSuscripcion` con `conductorId`. Esos nombres no coinciden. El parche elimina el `orderBy` de la consulta del historial del conductor para no necesitar ese índice compuesto y deja además la definición del índice legado que aparece en la captura. Si el sitio desplegado sigue ejecutando JavaScript antiguo, hay que actualizar los archivos en GitHub y limpiar la caché del navegador/PWA.

## Seguridad RTDB
Las reglas limitan escritura a la ubicación cuyo UID coincide con el usuario autenticado. RTDB Rules no pueden consultar directamente el rol de Firestore; por eso, si se requiere que únicamente conductores verificados publiquen GPS, esa autorización debe imponerse también desde el flujo de la app y/o backend confiable.


## Realtime Database
Publica `database.rules.json` en Firebase Console > Realtime Database > Rules. La regla permite al conductor escribir y leer su propia ubicación. La lectura administrativa desde RTDB requiere custom claim `admin`; no se concede lectura pública.

## Índice de comprobantes
Se agregó el índice compuesto `pagosSuscripcion: conductorId ASC, creadoEn DESC` para compatibilidad con consultas anteriores. El historial del conductor ahora filtra por conductor y ordena localmente para no depender de ese índice.
