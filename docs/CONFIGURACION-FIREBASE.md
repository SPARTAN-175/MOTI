# Configuración Firebase de MOTI

## Activar servicios
- Authentication: correo y contraseña.
- Firestore Database.
- Storage.
- Realtime Database.

## Primer administrador
1. Crear la cuenta desde Firebase Authentication.
2. Copiar UID.
3. En Firestore crear `usuarios/{UID}` con `tipo: "admin"`, `nombre` y `estadoCuenta: "activo"`.
4. No permitir registro público con `tipo: admin`.

## Datos bancarios
Entrar a `/admin/`, abrir **Datos bancarios** y guardar banco, titular, CLABE/cuenta, concepto e instrucciones. El conductor verá esos datos en `pages/suscripcion.html`.

## Comprobantes
El conductor selecciona plan, escribe referencia y carga JPG/PNG/PDF de hasta 8 MB. El archivo se guarda en Storage y el documento `pagosSuscripcion` queda `pendiente`. Administración valida en la banca y decide aprobar o rechazar.

## Realtime Database
Copiar la URL exacta de la instancia desde Firebase Console y sustituir `REEMPLAZAR_CON_URL_REALTIME_DATABASE` en `js/firebase-config.js`. El archivo `database.rules.json` es una base de seguridad; si el código de GPS heredado escribe en otro árbol, adaptar las rutas para que coincidan antes de activar reglas estrictas.
