#!/usr/bin/env python3
"""ساخت پروژه اندروید (WebView) برای بازی شاپور.

کنار این فایل باید shapour.js وجود داشته باشد.
خروجی: پوشه android/ که با Gradle بیلد می‌شود.
"""
import os
import shutil
import sys

PKG = "com.shapour.game"          # شناسه برنامه (اگر خواستی عوض کن)
APP_NAME = "شاپور"
OUT = "android"

HERE = os.path.dirname(os.path.abspath(__file__))
JS_SRC = os.path.join(HERE, "shapour.js")
if not os.path.exists(JS_SRC):
    sys.exit("shapour.js کنار setup.py پیدا نشد")


def w(path, text):
    full = os.path.join(HERE, OUT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(text.lstrip("\n"))


w("settings.gradle", """
pluginManagement {
    repositories { google(); mavenCentral(); gradlePluginPortal() }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories { google(); mavenCentral() }
}
rootProject.name = "Shapour"
include ':app'
""")

w("build.gradle", """
plugins {
    id 'com.android.application' version '8.5.2' apply false
}
""")

w("gradle.properties", """
org.gradle.jvmargs=-Xmx2g -Dfile.encoding=UTF-8
android.useAndroidX=false
""")

w("app/build.gradle", """
plugins {
    id 'com.android.application'
}

android {
    namespace '%(pkg)s'
    compileSdk 34

    defaultConfig {
        applicationId '%(pkg)s'
        minSdk 24
        targetSdk 34
        versionCode 1
        versionName '1.0'
    }

    buildTypes {
        release { minifyEnabled false }
    }

    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }
}
""" % {"pkg": PKG})

w("app/src/main/AndroidManifest.xml", """
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />

    <application
        android:allowBackup="true"
        android:icon="@drawable/ic_launcher"
        android:label="@string/app_name"
        android:theme="@android:style/Theme.DeviceDefault.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:screenOrientation="portrait"
            android:configChanges="orientation|screenSize|keyboardHidden">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
""")

w("app/src/main/res/values/strings.xml", """
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">%s</string>
</resources>
""" % APP_NAME)

w("app/src/main/res/drawable/ic_launcher.xml", """
<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:fillColor="#5B2A86" android:pathData="M0,0h108v108h-108z" />
    <path android:fillColor="#FFC83D" android:pathData="M54,16 L92,54 L54,92 L16,54 Z" />
    <path android:fillColor="#5B2A86" android:pathData="M54,32 L76,54 L54,76 L32,54 Z" />
</vector>
""")

w("app/src/main/assets/index.html", """
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head><meta charset="utf-8"></head>
<body>
<script src="shapour.js"></script>
</body>
</html>
""")

os.makedirs(os.path.join(HERE, OUT, "app/src/main/assets"), exist_ok=True)
shutil.copyfile(JS_SRC, os.path.join(HERE, OUT, "app/src/main/assets/shapour.js"))

w("app/src/main/java/" + PKG.replace(".", "/") + "/MainActivity.java", """
package %(pkg)s;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

public class MainActivity extends Activity {

    /**
     * فقط برای آزمایش! اگر true باشد هر خرید موفق حساب می‌شود.
     * قبل از انتشار حتماً false بماند.
     */
    private static final boolean TEST_MODE = false;

    private WebView wv;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        wv = new WebView(this);
        wv.setBackgroundColor(0xFF1A1030);
        setContentView(wv);

        WebSettings s = wv.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        wv.setOverScrollMode(View.OVER_SCROLL_NEVER);
        wv.setWebViewClient(new WebViewClient());
        wv.addJavascriptInterface(new MyketBridge(), "MyketBridge");
        wv.loadUrl("file:///android_asset/index.html");
    }

    private void hideBars() {
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideBars();
    }

    @Override
    protected void onPause() {
        super.onPause();
        wv.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        wv.onResume();
    }

    @Override
    protected void onDestroy() {
        wv.destroy();
        super.onDestroy();
    }

    /** نتیجه خرید را به بازی برمی‌گرداند (window._onMyketPurchaseDone). */
    void purchaseResult(final boolean ok, final String msg) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                wv.evaluateJavascript(
                        "window._onMyketPurchaseDone && window._onMyketPurchaseDone("
                                + ok + "," + JSONObject.quote(msg) + ")", null);
            }
        });
    }

    /** پل بین بازی (جاوا اسکریپت) و پرداخت مایکت. */
    class MyketBridge {
        @JavascriptInterface
        public void buySku(String sku) {
            if (TEST_MODE) {
                purchaseResult(true, "");
                return;
            }
            // TODO: اینجا SDK پرداخت مایکت را با شناسه sku صدا بزن.
            // بعد از نتیجه: purchaseResult(true, "") یا purchaseResult(false, "پیام خطا")
            purchaseResult(false, "پرداخت هنوز به مایکت وصل نشده است.");
        }
    }
}
""" % {"pkg": PKG})

print("پروژه اندروید در پوشه '%s' ساخته شد." % OUT)
