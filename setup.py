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

# کلید عمومی (RSA) پنل توسعه‌دهنده مایکت
MYKET_KEY = ("MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDR5hFJJGfmrtG9y4GQteUZs7jirrrtO1Rvil5Hs5mQT5LTuPeIw0TmtNn7vWqFYnaBszmj/mBf/GyDR6CgnTgc2g3Ypsrqj5EzTEitgkAAlVKB9o5+f7+a01XjIbUKGP3SF9hhD1KjXeHjImkNgxndOUlsXIGYQhcD7IlOoQjMwwIDAQAB")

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
        versionCode Integer.parseInt(System.getenv("GITHUB_RUN_NUMBER") ?: "1")
        versionName '1.0'
    }

    signingConfigs {
        release {
            storeFile file(System.getenv("KEYSTORE_FILE") ?: "release.jks")
            storePassword System.getenv("KEYSTORE_PASSWORD")
            keyAlias "shapour"
            keyPassword System.getenv("KEYSTORE_PASSWORD")
        }
    }

    buildTypes {
        release {
            minifyEnabled false
            signingConfig signingConfigs.release
        }
    }

    buildFeatures {
        aidl true
    }

    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }
}
""" % {"pkg": PKG})

w("app/src/main/aidl/com/android/vending/billing/IInAppBillingService.aidl", """
package com.android.vending.billing;

import android.os.Bundle;

interface IInAppBillingService {
    int isBillingSupported(int apiVersion, String packageName, String type);
    Bundle getSkuDetails(int apiVersion, String packageName, String type, in Bundle skusBundle);
    Bundle getBuyIntent(int apiVersion, String packageName, String sku, String type, String developerPayload);
    Bundle getPurchases(int apiVersion, String packageName, String type, String continuationToken);
    int consumePurchase(int apiVersion, String packageName, String purchaseToken);
}
""")

w("app/src/main/AndroidManifest.xml", """
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="ir.mservices.market.BILLING" />

    <queries>
        <package android:name="ir.mservices.market" />
    </queries>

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

# اگر icon.png کنار setup.py باشد، به‌جای آیکون پیش‌فرض استفاده می‌شود
ICON_SRC = os.path.join(HERE, "icon.png")
if os.path.exists(ICON_SRC):
    xml_icon = os.path.join(HERE, OUT, "app/src/main/res/drawable/ic_launcher.xml")
    if os.path.exists(xml_icon):
        os.remove(xml_icon)
    shutil.copyfile(ICON_SRC, os.path.join(HERE, OUT, "app/src/main/res/drawable/ic_launcher.png"))
    print("آیکون سفارشی icon.png استفاده شد.")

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
import android.app.PendingIntent;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.ServiceConnection;
import android.os.Bundle;
import android.os.IBinder;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import com.android.vending.billing.IInAppBillingService;

import org.json.JSONObject;

import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.util.ArrayList;

public class MainActivity extends Activity {

    /**
     * فقط برای آزمایش! اگر true باشد هر خرید بدون مایکت موفق حساب می‌شود.
     * قبل از انتشار حتماً false بماند.
     */
    private static final boolean TEST_MODE = false;

    private static final String MYKET_PUBLIC_KEY = "%(key)s";
    private static final String MYKET_PACKAGE = "ir.mservices.market";
    private static final String MYKET_BIND = "ir.mservices.market.InAppBillingService.BIND";
    private static final int API = 3;
    private static final int RC_BUY = 1001;

    private WebView wv;
    private IInAppBillingService billing;
    private boolean bound = false;
    private String pendingSku = null;

    private final ServiceConnection conn = new ServiceConnection() {
        @Override
        public void onServiceConnected(ComponentName name, IBinder service) {
            billing = IInAppBillingService.Stub.asInterface(service);
        }

        @Override
        public void onServiceDisconnected(ComponentName name) {
            billing = null;
        }
    };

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

        try {
            Intent i = new Intent(MYKET_BIND);
            i.setPackage(MYKET_PACKAGE);
            bound = bindService(i, conn, Context.BIND_AUTO_CREATE);
        } catch (Exception e) {
            bound = false;
        }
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
        if (bound) {
            try { unbindService(conn); } catch (Exception ignored) { }
            bound = false;
        }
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

    /** بررسی امضای رسید با کلید عمومی مایکت. */
    private boolean verify(String data, String signature) {
        try {
            if (data == null || signature == null) return false;
            byte[] keyBytes = Base64.decode(MYKET_PUBLIC_KEY, Base64.DEFAULT);
            PublicKey key = KeyFactory.getInstance("RSA")
                    .generatePublic(new X509EncodedKeySpec(keyBytes));
            Signature sig = Signature.getInstance("SHA1withRSA");
            sig.initVerify(key);
            sig.update(data.getBytes("UTF-8"));
            return sig.verify(Base64.decode(signature, Base64.DEFAULT));
        } catch (Exception e) {
            return false;
        }
    }

    /** شروع خرید (روی نخ اصلی). */
    private void startPurchase(String sku) {
        if (billing == null) {
            purchaseResult(false, "اتصال به مایکت برقرار نیست. مایکت را نصب و باز کن و دوباره تلاش کن.");
            return;
        }
        try {
            Bundle b = billing.getBuyIntent(API, getPackageName(), sku, "inapp", "shapour");
            int code = b.getInt("RESPONSE_CODE", 6);
            if (code == 0) {
                PendingIntent pi = b.getParcelable("BUY_INTENT");
                pendingSku = sku;
                startIntentSenderForResult(pi.getIntentSender(), RC_BUY, new Intent(), 0, 0, 0);
            } else if (code == 7) {
                // قبلاً خریده شده ولی مصرف نشده؛ آن را تحویل می‌دهیم.
                recoverOwned(sku);
            } else if (code == 1) {
                purchaseResult(false, "خرید لغو شد.");
            } else {
                purchaseResult(false, "خطا در شروع خرید (کد " + code + ")");
            }
        } catch (Exception e) {
            purchaseResult(false, "خطا در پرداخت: " + e.getMessage());
        }
    }

    /** خرید پرداخت‌شده‌ی مصرف‌نشده را پیدا، تأیید و مصرف می‌کند. */
    private void recoverOwned(final String sku) {
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    Bundle owned = billing.getPurchases(API, getPackageName(), "inapp", null);
                    if (owned.getInt("RESPONSE_CODE", 6) == 0) {
                        ArrayList<String> datas = owned.getStringArrayList("INAPP_PURCHASE_DATA_LIST");
                        ArrayList<String> sigs = owned.getStringArrayList("INAPP_DATA_SIGNATURE_LIST");
                        if (datas != null && sigs != null) {
                            for (int i = 0; i < datas.size(); i++) {
                                JSONObject o = new JSONObject(datas.get(i));
                                if (sku.equals(o.optString("productId")) && verify(datas.get(i), sigs.get(i))) {
                                    int c = billing.consumePurchase(API, getPackageName(), o.getString("purchaseToken"));
                                    if (c == 0) {
                                        purchaseResult(true, "");
                                        return;
                                    }
                                }
                            }
                        }
                    }
                    purchaseResult(false, "خرید قبلی پیدا نشد. دوباره تلاش کن.");
                } catch (Exception e) {
                    purchaseResult(false, "خطا: " + e.getMessage());
                }
            }
        }).start();
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode != RC_BUY) {
            super.onActivityResult(requestCode, resultCode, data);
            return;
        }
        final String sku = pendingSku;
        pendingSku = null;

        if (data == null) {
            purchaseResult(false, "خرید انجام نشد.");
            return;
        }
        int code = data.getIntExtra("RESPONSE_CODE", 6);
        final String purchaseData = data.getStringExtra("INAPP_PURCHASE_DATA");
        final String signature = data.getStringExtra("INAPP_DATA_SIGNATURE");

        if (resultCode == RESULT_OK && code == 0 && purchaseData != null) {
            new Thread(new Runnable() {
                @Override
                public void run() {
                    try {
                        if (!verify(purchaseData, signature)) {
                            purchaseResult(false, "امضای خرید معتبر نبود.");
                            return;
                        }
                        JSONObject o = new JSONObject(purchaseData);
                        if (sku != null && !sku.equals(o.optString("productId"))) {
                            purchaseResult(false, "محصول خریداری‌شده با درخواست یکی نیست.");
                            return;
                        }
                        if (o.optInt("purchaseState", 0) != 0) {
                            purchaseResult(false, "خرید کامل نشد.");
                            return;
                        }
                        int c = billing.consumePurchase(API, getPackageName(), o.getString("purchaseToken"));
                        if (c == 0) {
                            purchaseResult(true, "");
                        } else {
                            purchaseResult(false, "تحویل خرید ناموفق بود. دوباره روی خرید بزن.");
                        }
                    } catch (Exception e) {
                        purchaseResult(false, "خطا: " + e.getMessage());
                    }
                }
            }).start();
        } else if (code == 1 || resultCode == RESULT_CANCELED) {
            purchaseResult(false, "خرید لغو شد.");
        } else {
            purchaseResult(false, "خرید انجام نشد (کد " + code + ")");
        }
    }

    /** پل بین بازی (جاوا اسکریپت) و پرداخت مایکت. */
    class MyketBridge {
        @JavascriptInterface
        public void buySku(final String sku) {
            if (TEST_MODE) {
                purchaseResult(true, "");
                return;
            }
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    startPurchase(sku);
                }
            });
        }
    }
}
""" % {"pkg": PKG, "key": MYKET_KEY})

print("پروژه اندروید در پوشه '%s' ساخته شد." % OUT)
