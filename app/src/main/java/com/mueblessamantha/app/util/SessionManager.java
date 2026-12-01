package com.mueblessamantha.app.util;

import android.content.Context;
import android.content.SharedPreferences;

public class SessionManager {
    private static final String PREF_NAME = "ms_mobile_session";
    private static final String KEY_EMAIL = "email";
    private static final String KEY_ROLE = "role";

    private final SharedPreferences prefs;

    public SessionManager(Context context) {
        prefs = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
    }

    public void saveSession(String email, String role) {
        prefs.edit().putString(KEY_EMAIL, email).putString(KEY_ROLE, role).apply();
    }

    public String getEmail() {
        return prefs.getString(KEY_EMAIL, "");
    }

    public String getRole() {
        return prefs.getString(KEY_ROLE, "user");
    }

    public boolean isAdmin() {
        return "admin".equalsIgnoreCase(getRole());
    }

    public void clearSession() {
        prefs.edit().clear().apply();
    }
}