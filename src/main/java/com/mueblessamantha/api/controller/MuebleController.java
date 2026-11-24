package com.mueblessamantha.api.controller;

import com.mueblessamantha.api.model.Mueble;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/muebles")
public class MuebleController {

    private final List<Mueble> muebles = new ArrayList<>();
    private long contadorId = 1;

    public MuebleController() {
        muebles.add(new Mueble(contadorId++, "Sofá Modular Samantha", "Sala", 1850000.0, 8));
        muebles.add(new Mueble(contadorId++, "Comedor Roble 6 Puestos", "Comedor", 2400000.0, 5));
    }

    // GET: Listar todos los muebles
    @GetMapping
    public ResponseEntity<List<Mueble>> listarMuebles() {
        return ResponseEntity.ok(muebles);
    }

    // GET: Consultar mueble por ID
    @GetMapping("/{id}")
    public ResponseEntity<Mueble> obtenerPorId(@PathVariable Long id) {
        return muebles.stream()
                .filter(m -> m.getId().equals(id))
                .findFirst()
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // POST: Crear un nuevo mueble
    @PostMapping
    public ResponseEntity<Mueble> crearMueble(@RequestBody Mueble nuevoMueble) {
        nuevoMueble.setId(contadorId++);
        muebles.add(nuevoMueble);
        return ResponseEntity.status(HttpStatus.CREATED).body(nuevoMueble);
    }

    // PUT: Actualizar un mueble existente
    @PutMapping("/{id}")
    public ResponseEntity<Mueble> actualizarMueble(@PathVariable Long id, @RequestBody Mueble datosActualizados) {
        Optional<Mueble> existente = muebles.stream()
                .filter(m -> m.getId().equals(id))
                .findFirst();

        if (existente.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Mueble mueble = existente.get();
        mueble.setNombre(datosActualizados.getNombre());
        mueble.setCategoria(datosActualizados.getCategoria());
        mueble.setPrecio(datosActualizados.getPrecio());
        mueble.setStock(datosActualizados.getStock());
        return ResponseEntity.ok(mueble);
    }

    // DELETE: Eliminar un mueble por ID
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarMueble(@PathVariable Long id) {
        boolean eliminado = muebles.removeIf(m -> m.getId().equals(id));
        if (!eliminado) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.noContent().build();
    }
}
