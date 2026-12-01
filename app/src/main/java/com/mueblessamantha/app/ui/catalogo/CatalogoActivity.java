package com.mueblessamantha.app.ui.catalogo;

import android.content.Intent;
import android.os.Bundle;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.ListView;
import android.widget.TextView;
import androidx.appcompat.app.AlertDialog;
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
    private final List<Mueble> todosLosMuebles = new ArrayList<>();
    private final List<Mueble> mueblesFiltrados = new ArrayList<>();
    private final List<String> etiquetas = new ArrayList<>();
    private ArrayAdapter<String> adapter;
    private SessionManager sessionManager;
    private String categoriaActiva = "Todos";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_catalogo);

        sessionManager = new SessionManager(this);
        TextView tvUsuario = findViewById(R.id.tv_catalogo_usuario);
        Button btnNosotros = findViewById(R.id.btn_nav_nosotros);
        Button btnTodos = findViewById(R.id.btn_filtro_todos);
        Button btnSalas = findViewById(R.id.btn_filtro_salas);
        Button btnComedores = findViewById(R.id.btn_filtro_comedores);
        Button btnAlcobas = findViewById(R.id.btn_filtro_alcobas);
        Button btnIrCarrito = findViewById(R.id.btn_catalogo_carrito);
        Button btnSalir = findViewById(R.id.btn_catalogo_salir);
        ListView lvMuebles = findViewById(R.id.lv_catalogo_muebles);

        tvUsuario.setText("Sesión: " + sessionManager.getEmail() + " (" + sessionManager.getRole().toUpperCase(Locale.ROOT) + ")");

        adapter = new ArrayAdapter<>(this, android.R.layout.simple_list_item_1, etiquetas);
        lvMuebles.setAdapter(adapter);

        btnNosotros.setOnClickListener(v -> mostrarNosotros());
        btnTodos.setOnClickListener(v -> aplicarFiltro("Todos"));
        btnSalas.setOnClickListener(v -> aplicarFiltro("Salas"));
        btnComedores.setOnClickListener(v -> aplicarFiltro("Comedores"));
        btnAlcobas.setOnClickListener(v -> aplicarFiltro("Alcobas"));

        lvMuebles.setOnItemClickListener((parent, view, position, id) -> {
            Mueble seleccionado = mueblesFiltrados.get(position);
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

    private void mostrarNosotros() {
        new AlertDialog.Builder(this)
                .setTitle("Nosotros — Muebles Samantha")
                .setMessage("Fabricamos y comercializamos muebles para salas, comedores y alcobas con madera inmunizada y garantía de 2 años.\n\nWeb: https://muebles-samantha.web.app")
                .setPositiveButton("Cerrar", null)
                .show();
    }

    private void aplicarFiltro(String categoria) {
        categoriaActiva = categoria;
        mueblesFiltrados.clear();
        etiquetas.clear();

        for (Mueble m : todosLosMuebles) {
            boolean coincide = "Todos".equalsIgnoreCase(categoria)
                    || (m.getCategoria() != null && m.getCategoria().equalsIgnoreCase(categoria));
            if (coincide) {
                mueblesFiltrados.add(m);
                etiquetas.add(
                        m.getNombre() + " — " + m.getCategoria()
                                + " | $" + String.format(Locale.US, "%,.0f", m.getPrecio())
                                + " COP (Stock: " + m.getStock() + ")"
                );
            }
        }
        adapter.notifyDataSetChanged();
    }

    private void cargarMuebles() {
        new MueblesRepository().obtenerMuebles(lista -> {
            todosLosMuebles.clear();
            todosLosMuebles.addAll(lista);
            aplicarFiltro(categoriaActiva);
        });
    }
}