package com.mueblessamantha.app.ui.carrito;

import android.os.Bundle;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import com.mueblessamantha.app.R;
import com.mueblessamantha.app.repository.MueblesRepository;
import com.mueblessamantha.app.util.SessionManager;
import java.util.Locale;
import java.util.Random;

public class CarritoActivity extends AppCompatActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_carrito);

        String productoId = getIntent().getStringExtra("producto_id");
        String producto = getIntent().getStringExtra("producto_nombre");
        double precio = getIntent().getDoubleExtra("producto_precio", 1200000);
        int stockActual = getIntent().getIntExtra("producto_stock", 5);
        if (producto == null) producto = "Sofá Chester Azul";

        TextView tvResumen = findViewById(R.id.tv_carrito_resumen);
        EditText etComprador = findViewById(R.id.et_carrito_comprador);
        EditText etDireccion = findViewById(R.id.et_carrito_direccion);
        TextView tvConfirmacion = findViewById(R.id.tv_carrito_confirmacion);
        Button btnFinalizar = findViewById(R.id.btn_carrito_finalizar);

        String resumenTexto = producto + " — Total: $" + String.format(Locale.US, "%,.0f", precio) + " COP";
        tvResumen.setText(resumenTexto);

        double finalPrecio = precio;
        String finalProducto = producto;
        SessionManager sessionManager = new SessionManager(this);

        btnFinalizar.setOnClickListener(v -> {
            String comprador = etComprador.getText().toString().trim();
            String direccion = etDireccion.getText().toString().trim();
            if (comprador.isEmpty() || direccion.isEmpty()) {
                Toast.makeText(this, "Completa comprador y dirección", Toast.LENGTH_SHORT).show();
                return;
            }
            int codigo = 100000 + new Random().nextInt(900000);
            String orden = "MS-" + codigo;

            MueblesRepository repo = new MueblesRepository();
            repo.descontarStock(productoId, 1, stockActual);
            repo.registrarPedido(orden, comprador, sessionManager.getEmail(), direccion, finalPrecio);
            tvConfirmacion.setText("Pedido Confirmado — Orden #" + orden + "\nProducto: " + finalProducto + "\nCliente: " + comprador + "\nEntrega: " + direccion);
            Toast.makeText(this, "Pedido #" + orden + " confirmado", Toast.LENGTH_LONG).show();
        });
    }
}