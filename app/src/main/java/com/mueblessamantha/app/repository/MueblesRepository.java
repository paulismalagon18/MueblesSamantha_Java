package com.mueblessamantha.app.repository;

import com.google.firebase.firestore.FirebaseFirestore;
import com.google.firebase.firestore.QueryDocumentSnapshot;
import com.mueblessamantha.app.model.Mueble;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class MueblesRepository {
    private final FirebaseFirestore db = FirebaseFirestore.getInstance();

    public interface MueblesCallback {
        void onResult(List<Mueble> muebles);
    }

    public void obtenerMuebles(MueblesCallback callback) {
        db.collection("muebles").get()
                .addOnSuccessListener(querySnapshot -> {
                    List<Mueble> lista = new ArrayList<>();
                    for (QueryDocumentSnapshot doc : querySnapshot) {
                        String nombre = doc.getString("nombre");
                        String categoria = doc.getString("categoria");
                        Double precio = doc.getDouble("precio");
                        Long stock = doc.getLong("stock");
                        String desc = doc.getString("descripcion");
                        lista.add(new Mueble(
                                doc.getId(),
                                nombre != null ? nombre : "Mueble",
                                categoria != null ? categoria : "Salas",
                                precio != null ? precio : 0.0,
                                stock != null ? stock.intValue() : 0,
                                desc != null ? desc : "Diseño Muebles Samantha con garantía de 2 años."
                        ));
                    }
                    if (lista.isEmpty()) {
                        lista = mueblesPorDefecto();
                    }
                    callback.onResult(lista);
                })
                .addOnFailureListener(e -> callback.onResult(mueblesPorDefecto()));
    }

    public void registrarPedido(String orden, String comprador, String correo, String direccion, double total) {
        Map<String, Object> data = new HashMap<>();
        data.put("orden", orden);
        data.put("comprador", comprador);
        data.put("correo", correo);
        data.put("direccion", direccion);
        data.put("total", total);
        db.collection("pedidos").add(data);
    }

    public void descontarStock(String muebleId, int cantidadComprada, int stockActual) {
        if (muebleId == null || muebleId.startsWith("loc-")) return;
        int nuevoStock = Math.max(0, stockActual - cantidadComprada);
        db.collection("muebles").document(muebleId).update("stock", nuevoStock);
    }

    public static List<Mueble> mueblesPorDefecto() {
        List<Mueble> base = new ArrayList<>();
        base.add(new Mueble("loc-1", "Sofá Chester Azul", "Salas", 1200000, 5, "Sofá de tres puestos en terciopelo azul y madera inmunizada."));
        base.add(new Mueble("loc-2", "Silla Comedor Roble", "Comedores", 350000, 12, "Silla en madera de roble macizo con asiento acolchado."));
        base.add(new Mueble("loc-3", "Cama King Size", "Alcobas", 2500000, 4, "Cama King Size con cabecero capitoneado y base reforzada."));
        base.add(new Mueble("loc-4", "Sofá en L Gris", "Salas", 1800000, 6, "Sofá esquinero modular en tono gris neutro."));
        return base;
    }
}