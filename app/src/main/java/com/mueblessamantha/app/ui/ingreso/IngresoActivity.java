package com.mueblessamantha.app.ui.ingreso;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import com.mueblessamantha.app.R;
import com.mueblessamantha.app.ui.catalogo.CatalogoActivity;
import com.mueblessamantha.app.util.SessionManager;

public class IngresoActivity extends AppCompatActivity {
    private EditText etCorreo, etClave;
    private SessionManager sessionManager;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_ingreso);

        sessionManager = new SessionManager(this);
        etCorreo = findViewById(R.id.et_ingreso_correo);
        etClave = findViewById(R.id.et_ingreso_clave);
        Button btnIngresar = findViewById(R.id.btn_ingreso_entrar);

        btnIngresar.setOnClickListener(v -> validarIngreso());
    }

    private void validarIngreso() {
        String correo = etCorreo.getText().toString().trim().toLowerCase();
        String clave = etClave.getText().toString().trim();

        if ("admin@mueblessamantha.com".equals(correo) && "Admin2026*".equals(clave)) {
            sessionManager.saveSession(correo, "admin");
            abrirCatalogo();
        } else if ("cliente@mueblessamantha.com".equals(correo) && "Cliente2026*".equals(clave)) {
            sessionManager.saveSession(correo, "user");
            abrirCatalogo();
        } else {
            Toast.makeText(this, "Credenciales incorrectas", Toast.LENGTH_SHORT).show();
        }
    }

    private void abrirCatalogo() {
        startActivity(new Intent(this, CatalogoActivity.class));
        finish();
    }
}