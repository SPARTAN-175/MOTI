# MOTI — PWA de transporte local

Proyecto web/PWA independiente para transporte de pasajeros en mototaxi. Está preparado para publicarse en GitHub Pages y desplegar reglas de Firebase por separado.

## Funcionalidad del producto

- Pasajeros: registro, solicitud, espera, cancelación y seguimiento del viaje.
- Conductores: perfil, disponibilidad, solicitudes, aceptación/rechazo, llegada, pasajero a bordo, viaje y finalización.
- Administración: pagos de suscripción con comprobante, activación/desactivación de conductores, destinos, rutas especiales, tarifas y consulta de viajes.
- Suscripciones manuales: el conductor transfiere, sube comprobante y el administrador valida el ingreso en su banco antes de activar.
- PWA instalable y caché básica.

## Importante antes de publicar

1. Este ZIP parte del código funcional heredado de MOTI y agrega un flujo de comprobantes y panel administrativo. No se debe interpretar como una certificación de que todos los flujos heredados están probados en producción.
2. La configuración web de Firebase corresponde al proyecto MOTI `moti-c1c5e`. Verifica en Firebase Console que sea el proyecto correcto.
3. Completa `databaseURL` en `js/firebase-config.js` con la URL real de Realtime Database. No adivines la URL: cópiala desde Firebase Console.
4. Habilita Authentication (correo/contraseña), Firestore, Storage y Realtime Database.
5. Crea el primer usuario administrador en Authentication. Después crea `usuarios/{UID}` en Firestore con al menos `{ tipo: "admin", nombre: "Administrador", estadoCuenta: "activo" }`. No permitas que el usuario se autoasigne ese rol.
6. Configura los datos bancarios desde `admin/` después de iniciar sesión como administrador.
7. Publica las reglas incluidas con `firebase deploy --only firestore:rules,storage,database`.
8. Para GitHub Pages: sube el contenido del repositorio a la rama configurada en Pages. Firebase Hosting es opcional; el `firebase.json` también permite desplegar allí.

## Publicar reglas con Firebase CLI

```bash
npm install -g firebase-tools
firebase login
firebase use --add
firebase deploy --only firestore:rules,storage,database
```

Para GitHub Pages, asegúrate de que el repositorio sirva desde la carpeta raíz. La PWA usa rutas relativas para funcionar bajo el subdirectorio del repositorio.

## Colecciones utilizadas

- `usuarios`
- `solicitudes`
- `destinos`
- `destinosEspeciales`
- `rutasEspeciales`
- `configuracion/pagos`
- `pagosSuscripcion`

## Validación de suscripciones

El comprobante se almacena en `comprobantes-suscripcion/{uid}/{paymentId}/...`. El administrador debe confirmar manualmente en su banca que el dinero fue recibido y coincide con el monto y referencia. Solo entonces pulsa **Aprobar y activar**. La operación actualiza el pago y la suscripción del conductor en una transacción Firestore. Los días comprados se agregan a la fecha de vencimiento vigente si todavía no ha expirado.

No se integra Mercado Pago ni cobro recurrente.

## Modelo de roles

`usuarios/{uid}.tipo`: `pasajero`, `conductor` o `admin`.

El acceso administrativo requiere el rol `admin` asignado manualmente desde un entorno confiable. Las reglas de Storage mantienen privados los documentos y comprobantes.

## Nota de privacidad para el piloto

El código heredado consulta documentos `usuarios/{uid}` de conductores para mostrar disponibilidad, datos de viaje y ubicación. Por compatibilidad, la regla de lectura permite a usuarios autenticados leer documentos cuyo `tipo` sea `conductor`. Antes de abrir el servicio al público, migrar los datos visibles a `conductoresPublicos/{uid}` y mantener teléfono, documentos, datos personales y datos de verificación en una colección privada. No almacenar INE/licencia dentro del documento público.

## Revisión pendiente antes de producción

- Probar registro/login, solicitud, asignación y estados con dos cuentas reales.
- Verificar que los módulos heredados usen los mismos nombres de campos que las reglas. Si se modifica el esquema, actualizar ambos de forma coordinada.
- Configurar y probar RTDB con URL real y adaptar las rutas de ubicación existentes a `ubicacionesConductores/{uid}` si se utiliza ese árbol.
- Confirmar las tarifas, destinos y reglas de rutas especiales de la operación local.
- Probar en HTTPS; GPS y Service Worker requieren contexto seguro.
- Revisar permisos de administrador y crear un proceso seguro para el primer admin.

## Separación de proyectos

MOTI es únicamente transporte de pasajeros. MOTI GO se utilizó como referencia técnica; no se incluyen ni se despliegan sus reglas, colecciones, credenciales o módulos de marketplace.
