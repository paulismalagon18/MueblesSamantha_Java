package com.mueblessamantha.app.ui.catalogo;

import android.content.Intent;
import android.os.Bundle;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.ListView;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;
import com.mueblessamantha.app.R;
import com.mueblessamantha.app.model.Mueble;
import com.mueblessamantha.app.repository.MueblesRepository;
import com.mueblessamantha.app.ui.carrito.CarritoActivity;
import com.mueblessamantha.app.ui.detalle.DetalleActivity;
import com.mueblessamantha.app.ui.ingreso.IngresoActivity;
import com.mueblessamantha.app.util.SessionManager;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class CatalogoActivity extends AppCompatActivity {
    private final List<Mueble> mueblesActuales = new ArrayList<>();
    private ArrayAdapter<String> adapter;
    private final List<String> etiquetas = new ArrayList<>();
    private SessionManager sessionManager;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_catalogo);

        sessionManager = new SessionManager(this);
        TextView tvUsuario = findViewById(R.id.tv_catalogo_usuario);
        Button btnIrCarrito = findViewById(R.id.btn_catalogo_carrito);
        Button btnSalir = findViewById(R.id.btn_catalogo_salir);
        ListView lvMuebles = findViewById(R.id.lv_catalogo_muebles);

        tvUsuario.setText("Sesión: " + sessionManager.getEmail() + " (" + sessionManager.getRole().toUpperCase(Locale.ROOT) + ")");

        adapter = new ArrayAdapter<>(this, android.R.layout.simple_list_item_1, etiquetas);
        lvMuebles.setAdapter(adapter);

        lvMuebles.setOnItemClickListener((parent, view, position, id) -> {
            Mueble seleccionado = mueblesActuales.get(position);
            Intent intent = new Intent(this, DetalleActivity.class);
            intent.putExtra("id", seleccionado.getId());
            intent.putExtra("nombre", seleccionado.getNombre());
            intent.putExtra("categoria", seleccionado.getCategoria());
            intent.putExtra("precio", seleccionado.getPrecio());
            intent.putExtra("stock", seleccionado.getStock());
            intent.putExtra("descripcion", seleccionado.getDescripcion());
            startActivity(intent);
        });

        btnIrCarrito.setOnClickListener(v -> startActivity(new Intent(this, CarritoActivity.class)));

        btnSalir.setOnClickListener(v -> {
            sessionManager.clearSession();
            startActivity(new Intent(this, IngresoActivity.class));
            finish();
        });

        cargarMuebles();
    }

    @Override
    protected void onResume() {
        super.onResume();
        cargarMuebles();
    }

    private void cargarMuebles() {
        new MueblesRepository().obtenerMuebles(lista -> {
            mueblesActuales.clear();
            mueblesActuales.addAll(lista);
            etiquetas.clear();
            for (Mueble m : mueblesActuales) {
                etiquetas.add(m.getNombre() + " — " + m.getCategoria() + " | $" + String.format(Locale.US, "%,.0f", m.getPrecio()) + " COP (Stock: " + m.getStock() + ")");
            }
            adapter.notifyDataSetChanged();
        });
    }
}