package com.mueblessamantha.app.ui.detalle;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.TextView;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import com.mueblessamantha.app.R;
import com.mueblessamantha.app.ui.carrito.CarritoActivity;
import java.util.Locale;

public class DetalleActivity extends AppCompatActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_detalle);

        String id = getIntent().getStringExtra("id");
        String nombre = getIntent().getStringExtra("nombre");
        String categoria = getIntent().getStringExtra("categoria");
        double precio = getIntent().getDoubleExtra("precio", 0);
        int stock = getIntent().getIntExtra("stock", 0);
        String descripcion = getIntent().getStringExtra("descripcion");

        ((TextView) findViewById(R.id.tv_detalle_categoria)).setText("Categoría: " + (categoria != null ? categoria : "Hogar"));
        ((TextView) findViewById(R.id.tv_detalle_nombre)).setText(nombre != null ? nombre : "Mueble");
        ((TextView) findViewById(R.id.tv_detalle_precio)).setText("$" + String.format(Locale.US, "%,.0f", precio) + " COP");
        ((TextView) findViewById(R.id.tv_detalle_stock)).setText("Stock disponible: " + stock);
        ((TextView) findViewById(R.id.tv_detalle_desc)).setText(descripcion != null ? descripcion : "");

        Button btnAgregar = findViewById(R.id.btn_detalle_agregar);
        btnAgregar.setOnClickListener(v -> {
            if (stock <= 0) {
                Toast.makeText(this, "Sin stock disponible", Toast.LENGTH_SHORT).show();
                return;
            }
            Intent intent = new Intent(this, CarritoActivity.class);
            intent.putExtra("producto_id", id);
            intent.putExtra("producto_nombre", nombre);
            intent.putExtra("producto_precio", precio);
            intent.putExtra("producto_stock", stock);
            startActivity(intent);
        });
    }
}