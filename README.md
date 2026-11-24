# API REST - Proyecto Muebles Samantha (GA7-220501096-AA5-EV03)

**Aprendiz:** Paula Alejandra Malagón Betancourt  
**Programa:** Análisis y Desarrollo de Software (ADSO) - SENA  
**URL Base:** `http://localhost:8080/api/muebles`

## Endpoints Disponibles

### 1. Consultar todos los muebles
- **Método:** `GET`
- **Ruta:** `/api/muebles`
- **Respuesta (`200 OK`):** Lista en formato JSON con los muebles registrados.

### 2. Consultar mueble por ID
- **Método:** `GET`
- **Ruta:** `/api/muebles/{id}`
- **Respuesta (`200 OK` / `404 Not Found`):** Detalle del mueble o no encontrado.

### 3. Registrar un mueble
- **Método:** `POST`
- **Ruta:** `/api/muebles`
- **Body (JSON):**
```json
{
  "nombre": "Cama Doble Madera Cedro",
  "categoria": "Alcoba",
  "precio": 1650000,
  "stock": 10
}