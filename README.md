# Muebles Samantha — Aplicación Web Integrada

Aplicación web desarrollada como parte del programa **Análisis y Desarrollo de Software (ADSO) — SENA** para la evidencia **GA8-220501096-AA1-EV01** (*Desarrollar software a partir de la integración de sus módulos componentes*).

## Estructura del proyecto

- `public/index.html`: Interfaz web para registro, consulta, edición, filtrado y eliminación de muebles.
- `public/styles.css`: Estilos visuales y diseño adaptable (responsive).
- `public/app.js`: Lógica de módulos en JavaScript, integración con **Cloud Firestore** (Firebase) y respaldo automático en `localStorage` si aún no se configuran las credenciales de Firebase.
- `firebase.json`: Configuración de despliegue para **Firebase Hosting**.
- `README.md`: Documentación general del proyecto y pasos de ejecución/despliegue.

## Uso y despliegue en Firebase

1. Crear un proyecto en **Firebase Console**, habilitar **Cloud Firestore** y registrar una aplicación web.
2. Copiar las credenciales de configuración de Firebase dentro de `public/app.js` en el objeto `firebaseConfig`.
3. Subir los cambios al repositorio en GitHub.
4. Desplegar en Firebase Hosting con:
   ```bash
   firebase login
   firebase init hosting
   firebase deploy