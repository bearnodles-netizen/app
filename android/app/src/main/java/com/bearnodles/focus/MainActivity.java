package com.bearnodles.focus;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.BatteryManager;
import android.os.Bundle;
import android.provider.Settings;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.widget.Toast;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.activity.EdgeToEdge;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

@SuppressLint("JavascriptInterface")
public class MainActivity extends BridgeActivity {
    private static final String STATUS_BAR_HIDDEN = "status_bar_hidden";
    private boolean backPressPending;
    private ActivityResultLauncher<String> saveJsonLauncher;
    private String pendingJson;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        saveJsonLauncher = registerForActivityResult(
                new ActivityResultContracts.CreateDocument("application/json"),
                this::writePendingJson);
        EdgeToEdge.enable(this);
        getBridge().getWebView().addJavascriptInterface(new FocusNativeBridge(), "FocusNative");
        applyStatusBarHidden(getPreferences(Context.MODE_PRIVATE).getBoolean(STATUS_BAR_HIDDEN, false));
    }

    private void writePendingJson(Uri uri) {
        String contents = pendingJson;
        pendingJson = null;
        if (uri == null) return;
        if (contents == null) {
            Log.e("Focus", "No JSON content was available for the selected file.");
            Toast.makeText(this, "Couldn't save that file.", Toast.LENGTH_LONG).show();
            return;
        }

        try (OutputStream output = getContentResolver().openOutputStream(uri)) {
            if (output == null) throw new IOException("Could not open the selected file.");
            output.write(contents.getBytes(StandardCharsets.UTF_8));
            Toast.makeText(this, "JSON file saved.", Toast.LENGTH_SHORT).show();
        } catch (IOException | SecurityException error) {
            Log.e("Focus", "Could not save the JSON file.", error);
            Toast.makeText(this, "Couldn't save that file.", Toast.LENGTH_LONG).show();
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        applyStatusBarHidden(getPreferences(Context.MODE_PRIVATE).getBoolean(STATUS_BAR_HIDDEN, false));
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (backPressPending) return;
        if (getBridge() == null) {
            super.onBackPressed();
            return;
        }
        backPressPending = true;
        getBridge().getWebView().evaluateJavascript(
                "window.focusHandleSystemBack ? window.focusHandleSystemBack() : false",
                result -> {
                    backPressPending = false;
                    if (!"true".equals(result)) MainActivity.super.onBackPressed();
                });
    }

    private void applyStatusBarHidden(boolean hidden) {
        WindowInsetsControllerCompat controller =
                new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());
        controller.setSystemBarsBehavior(
                WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        if (hidden) {
            controller.hide(WindowInsetsCompat.Type.statusBars());
        } else {
            controller.show(WindowInsetsCompat.Type.statusBars());
        }
    }

    private final class FocusNativeBridge {
        @JavascriptInterface
        public int getBatteryLevel() {
            BatteryManager batteryManager = (BatteryManager) getSystemService(Context.BATTERY_SERVICE);
            return batteryManager == null
                    ? -1
                    : batteryManager.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY);
        }

        @JavascriptInterface
        public void setStatusBarHidden(boolean hidden) {
            getPreferences(Context.MODE_PRIVATE).edit().putBoolean(STATUS_BAR_HIDDEN, hidden).apply();
            runOnUiThread(() -> applyStatusBarHidden(hidden));
        }

        @JavascriptInterface
        public boolean saveJsonFile(String contents, String filename) {
            if (contents == null || filename == null || !filename.matches("[A-Za-z0-9._-]+")) {
                Log.w("Focus", "Ignoring an invalid JSON file save request.");
                return false;
            }
            runOnUiThread(() -> {
                if (pendingJson != null) {
                    Toast.makeText(MainActivity.this, "A file is already being saved.", Toast.LENGTH_SHORT).show();
                    return;
                }
                pendingJson = contents;
                try {
                    saveJsonLauncher.launch(filename);
                } catch (android.content.ActivityNotFoundException | IllegalStateException error) {
                    pendingJson = null;
                    Log.e("Focus", "Could not open the file picker.", error);
                    Toast.makeText(MainActivity.this, "Couldn't open the file picker.", Toast.LENGTH_LONG).show();
                }
            });
            return true;
        }

        @JavascriptInterface
        public void openHomeSettings() {
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent(Settings.ACTION_HOME_SETTINGS));
                } catch (android.content.ActivityNotFoundException error) {
                    try {
                        startActivity(new Intent(Settings.ACTION_MANAGE_DEFAULT_APPS_SETTINGS));
                    } catch (android.content.ActivityNotFoundException fallbackError) {
                        Toast.makeText(MainActivity.this,
                                "Android's Home app settings aren't available on this device.",
                                Toast.LENGTH_LONG).show();
                    }
                }
            });
        }
    }
}
