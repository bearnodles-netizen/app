package com.bearnodles.focus;

import android.annotation.SuppressLint;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.BatteryManager;
import android.os.Bundle;
import android.provider.Settings;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.widget.Toast;
import androidx.activity.EdgeToEdge;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

@SuppressLint("JavascriptInterface")
public class MainActivity extends BridgeActivity {
    private static final String STATUS_BAR_HIDDEN = "status_bar_hidden";
    private static final String LAUNCHER_ICON = "launcher_icon";
    private static final String ICON_ORIGINAL = "original";
    private static final String ICON_BLACK_BLUE = "blackBlue";
    private boolean backPressPending;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        getBridge().getWebView().addJavascriptInterface(new FocusNativeBridge(), "FocusNative");
        applyStatusBarHidden(getPreferences(Context.MODE_PRIVATE).getBoolean(STATUS_BAR_HIDDEN, false));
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
        public String getLauncherIcon() {
            return getPreferences(Context.MODE_PRIVATE).getString(LAUNCHER_ICON, ICON_ORIGINAL);
        }

        @JavascriptInterface
        public boolean setLauncherIcon(String icon) {
            String selectedAlias;
            String otherAlias;
            if (ICON_ORIGINAL.equals(icon)) {
                selectedAlias = MainActivity.this.getPackageName() + ".LauncherIconOriginal";
                otherAlias = MainActivity.this.getPackageName() + ".LauncherIconBlackBlue";
            } else if (ICON_BLACK_BLUE.equals(icon)) {
                selectedAlias = MainActivity.this.getPackageName() + ".LauncherIconBlackBlue";
                otherAlias = MainActivity.this.getPackageName() + ".LauncherIconOriginal";
            } else {
                Log.w("Focus", "Ignoring unknown launcher icon selection.");
                return false;
            }

            PackageManager packageManager = getPackageManager();
            try {
                packageManager.setComponentEnabledSetting(
                        new ComponentName(MainActivity.this, selectedAlias),
                        PackageManager.COMPONENT_ENABLED_STATE_ENABLED,
                        PackageManager.DONT_KILL_APP);
                packageManager.setComponentEnabledSetting(
                        new ComponentName(MainActivity.this, otherAlias),
                        PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                        PackageManager.DONT_KILL_APP);
                getPreferences(Context.MODE_PRIVATE).edit().putString(LAUNCHER_ICON, icon).apply();
                return true;
            } catch (IllegalArgumentException | SecurityException error) {
                Log.e("Focus", "Could not change the launcher icon.", error);
                return false;
            }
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
