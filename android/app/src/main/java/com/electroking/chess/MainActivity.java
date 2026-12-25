package com.electroking.chess;

import android.annotation.SuppressLint;
import android.app.AlertDialog;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.LinearLayout;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;

import com.google.android.gms.ads.AdListener;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.gms.auth.api.signin.GoogleSignIn;
import com.google.android.gms.auth.api.signin.GoogleSignInAccount;
import com.google.android.gms.auth.api.signin.GoogleSignInClient;
import com.google.android.gms.auth.api.signin.GoogleSignInOptions;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.tasks.Task;

public class MainActivity extends AppCompatActivity {

    private static final int RC_SIGN_IN = 9001;
    private static final int RC_SIGN_IN_BASIC = 9003;
    private static final int RC_FILE_CHOOSER = 9002;
    private static final long BANNER_RETRY_COOLDOWN_MS = 30_000L;
    private static final long REWARDED_RETRY_COOLDOWN_MS = 10_000L;
    private static final int MAX_AD_AUTO_RETRIES = 3;
    // Production Google AdMob Ad Unit IDs (Electro King Chess)
    private static final String ADMOB_BANNER_UNIT_ID = "ca-app-pub-1692244874353487/2145115201";
    private static final String ADMOB_REWARDED_UNIT_ID = "ca-app-pub-1692244874353487/4983031537";

    private WebView webView;
    private AdView bannerAdView;
    private RewardedAd mRewardedAd;
    private GoogleSignInClient googleSignInClient;
    private GoogleSignInClient googleSignInBasicClient;
    private android.webkit.ValueCallback<android.net.Uri[]> filePathCallback;

    private final android.os.Handler mainHandler = new android.os.Handler(android.os.Looper.getMainLooper());
    private final Runnable bannerRetryRunnable = () -> requestBannerLoadIfNeeded(true);
    private final Runnable rewardedRetryRunnable = () -> loadRewardedAd(true);
    private boolean mobileAdsInitialized = false;
    private boolean bannerVisibleRequested = false;
    private boolean bannerLoaded = false;
    private boolean bannerLoading = false;
    private long lastBannerLoadAttemptMs = 0L;
    private int bannerRetryCount = 0;
    private boolean rewardedLoading = false;
    private long lastRewardedLoadAttemptMs = 0L;
    private int rewardedRetryCount = 0;
    private boolean isActivityResumed = false;
    private boolean isActivityDestroyed = false;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        try {
            EdgeToEdge.enable(this);
        } catch (Throwable ignored) {}
        super.onCreate(savedInstanceState);

        // Keep screen awake for seamless chess matches
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        // Enable fullscreen immersive mode
        hideSystemUI();

        // Configure Google Sign-In (primary with Firebase Web Client ID token, basic fallback if Web Client rejects)
        int webClientIdRes = getResources().getIdentifier("default_web_client_id", "string", getPackageName());
        GoogleSignInOptions.Builder gsoBuilder = new GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
                .requestEmail()
                .requestProfile();
        if (webClientIdRes != 0) {
            String webClientId = getString(webClientIdRes);
            if (webClientId != null && !webClientId.isEmpty()) {
                gsoBuilder.requestIdToken(webClientId);
            }
        }
        googleSignInClient = GoogleSignIn.getClient(this, gsoBuilder.build());

        GoogleSignInOptions basicGso = new GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
                .requestEmail()
                .requestProfile()
                .build();
        googleSignInBasicClient = GoogleSignIn.getClient(this, basicGso);

        // Root layout with pure black background (#000000) + WebView + optional bottom AdMob Banner
        LinearLayout rootLayout = new LinearLayout(this);
        rootLayout.setOrientation(LinearLayout.VERTICAL);
        rootLayout.setBackgroundColor(0xFF000000);

        webView = new WebView(this);
        webView.setBackgroundColor(0xFF000000);
        LinearLayout.LayoutParams webParams = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, 0, 1.0f);
        rootLayout.addView(webView, webParams);

        bannerAdView = new AdView(this);
        bannerAdView.setAdSize(AdSize.BANNER);
        bannerAdView.setAdUnitId(ADMOB_BANNER_UNIT_ID);
        bannerAdView.setBackgroundColor(0xFF000000);
        bannerAdView.setVisibility(View.GONE);
        bannerAdView.setAdListener(new AdListener() {
            @Override
            public void onAdLoaded() {
                bannerLoaded = true;
                bannerLoading = false;
                bannerRetryCount = 0;
            }

            @Override
            public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                bannerLoaded = false;
                bannerLoading = false;
                if (!isActivityDestroyed && bannerVisibleRequested && isActivityResumed && bannerRetryCount < MAX_AD_AUTO_RETRIES) {
                    bannerRetryCount++;
                    long delayMs = 15_000L * bannerRetryCount;
                    mainHandler.removeCallbacks(bannerRetryRunnable);
                    mainHandler.postDelayed(bannerRetryRunnable, delayMs);
                }
            }
        });
        LinearLayout.LayoutParams adParams = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        adParams.gravity = Gravity.CENTER_HORIZONTAL;
        rootLayout.addView(bannerAdView, adParams);

        // Initialize Google Mobile Ads (AdMob) SDK and preload rewarded/banner safely once initialized
        try {
            MobileAds.initialize(this, initializationStatus -> mainHandler.post(() -> {
                if (isActivityDestroyed) return;
                mobileAdsInitialized = true;
                loadRewardedAd(false);
                if (bannerVisibleRequested) {
                    requestBannerLoadIfNeeded(false);
                }
            }));
        } catch (Exception ignored) {}

        setContentView(rootLayout);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setAllowFileAccessFromFileURLs(true);
        settings.setAllowUniversalAccessFromFileURLs(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        webView.clearCache(true);

        // Hardware acceleration
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null);

        // Attach Android Native Bridge for Google Sign-In
        webView.addJavascriptInterface(new WebAppInterface(), "AndroidBridge");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                try {
                    android.net.Uri uri = request != null ? request.getUrl() : null;
                    if (uri != null) {
                        String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase() : "";
                        String host = uri.getHost() != null ? uri.getHost().toLowerCase() : "";
                        if ("market".equals(scheme) || "play.google.com".equals(host)) {
                            openExternalStoreUri(uri.toString(), null);
                            return true;
                        }
                    }
                } catch (Exception ignored) {
                }
                return false;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                handleWidgetIntent(getIntent());
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onJsAlert(WebView view, String url, String message, final android.webkit.JsResult result) {
                new android.app.AlertDialog.Builder(MainActivity.this)
                        .setTitle("Electro King")
                        .setMessage(message)
                        .setPositiveButton("OK", (d, w) -> result.confirm())
                        .setOnCancelListener(d -> result.cancel())
                        .show();
                return true;
            }

            @Override
            public boolean onJsConfirm(WebView view, String url, String message, final android.webkit.JsResult result) {
                new android.app.AlertDialog.Builder(MainActivity.this)
                        .setTitle("Electro King")
                        .setMessage(message)
                        .setPositiveButton("OK", (d, w) -> result.confirm())
                        .setNegativeButton("Cancel", (d, w) -> result.cancel())
                        .setOnCancelListener(d -> result.cancel())
                        .show();
                return true;
            }

            @Override
            public boolean onShowFileChooser(WebView webView, android.webkit.ValueCallback<android.net.Uri[]> filePathCallback, FileChooserParams fileChooserParams) {
                if (MainActivity.this.filePathCallback != null) {
                    MainActivity.this.filePathCallback.onReceiveValue(null);
                }
                MainActivity.this.filePathCallback = filePathCallback;

                Intent contentSelectionIntent = new Intent(Intent.ACTION_GET_CONTENT);
                contentSelectionIntent.addCategory(Intent.CATEGORY_OPENABLE);
                contentSelectionIntent.setType("image/*");

                Intent chooserIntent = new Intent(Intent.ACTION_CHOOSER);
                chooserIntent.putExtra(Intent.EXTRA_INTENT, contentSelectionIntent);
                chooserIntent.putExtra(Intent.EXTRA_TITLE, "Select Profile Picture");

                startActivityForResult(chooserIntent, RC_FILE_CHOOSER);
                return true;
            }
        });

        // Load Electro King from packaged assets
        webView.loadUrl("file:///android_asset/index.html");
    }

    public class WebAppInterface {
        @JavascriptInterface
        public void signInWithGoogle() {
            runOnUiThread(() -> {
                if (googleSignInClient != null) {
                    googleSignInClient.signOut().addOnCompleteListener(MainActivity.this, task -> {
                        Intent signInIntent = googleSignInClient.getSignInIntent();
                        startActivityForResult(signInIntent, RC_SIGN_IN);
                    });
                }
            });
        }

        @JavascriptInterface
        public void signOutGoogle() {
            runOnUiThread(() -> {
                if (googleSignInClient != null) googleSignInClient.signOut();
                if (googleSignInBasicClient != null) googleSignInBasicClient.signOut();
            });
        }

        @JavascriptInterface
        public void showToast(String message) {
            runOnUiThread(() -> Toast.makeText(MainActivity.this, message, Toast.LENGTH_SHORT).show());
        }

        @JavascriptInterface
        public void vibrate(long milliseconds) {
            try {
                android.os.Vibrator v = (android.os.Vibrator) getSystemService(VIBRATOR_SERVICE);
                if (v != null && v.hasVibrator()) {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        v.vibrate(android.os.VibrationEffect.createOneShot(milliseconds, android.os.VibrationEffect.DEFAULT_AMPLITUDE));
                    } else {
                        v.vibrate(milliseconds);
                    }
                }
            } catch (Exception ignored) {
            }
        }

        @JavascriptInterface
        public void updateAndroidWidgets(String title, String subtitle, String theme) {
            runOnUiThread(() -> {
                try {
                    android.content.SharedPreferences prefs = getSharedPreferences("ElectroKingWidgets", MODE_PRIVATE);
                    prefs.edit()
                            .putString("title", title != null ? title : "ELECTRO KING ⚡")
                            .putString("subtitle", subtitle != null ? subtitle : "⚡ Ready to Battle")
                            .putString("theme", theme != null ? theme : "cyber")
                            .apply();

                    ElectroKingWidget4x1.updateAllWidgets(MainActivity.this);
                    ElectroKingWidget2x1.updateAllWidgets(MainActivity.this);
                    ElectroKingWidget1x2.updateAllWidgets(MainActivity.this);
                    ElectroKingWidget.updateAllWidgets(MainActivity.this);

                    Intent updateIntent = new Intent(android.appwidget.AppWidgetManager.ACTION_APPWIDGET_UPDATE);
                    sendBroadcast(updateIntent);
                } catch (Exception e) {
                    e.printStackTrace();
                }
            });
        }

        @JavascriptInterface
        public void showRewardedAd(String rewardType) {
            runOnUiThread(() -> {
                if (mRewardedAd != null) {
                    final boolean[] rewardGranted = { false };
                    final String safeType = escapeJs(rewardType != null ? rewardType : "points");
                    mRewardedAd.setFullScreenContentCallback(new com.google.android.gms.ads.FullScreenContentCallback() {
                        @Override
                        public void onAdDismissedFullScreenContent() {
                            mRewardedAd = null;
                            rewardedRetryCount = 0;
                            loadRewardedAd(false);
                            if (!rewardGranted[0] && webView != null) {
                                String js = String.format("if (typeof window.onAdMobRewardClosedWithoutReward === 'function') window.onAdMobRewardClosedWithoutReward('%s');", safeType);
                                webView.post(() -> webView.evaluateJavascript(js, null));
                            }
                        }

                        @Override
                        public void onAdFailedToShowFullScreenContent(@NonNull com.google.android.gms.ads.AdError adError) {
                            mRewardedAd = null;
                            loadRewardedAd(false);
                            Toast.makeText(MainActivity.this, "Could not display ad. Please try again.", Toast.LENGTH_SHORT).show();
                        }
                    });
                    mRewardedAd.show(MainActivity.this, rewardItem -> {
                        rewardGranted[0] = true;
                        String js = String.format("if (typeof window.onAdMobRewardEarned === 'function') window.onAdMobRewardEarned('%s', 50);", safeType);
                        if (webView != null) {
                            webView.post(() -> webView.evaluateJavascript(js, null));
                        }
                    });
                } else {
                    loadRewardedAd(false);
                    Toast.makeText(MainActivity.this, "Rewarded ad is loading. Please try again in a moment.", Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface
        public void showBannerAd() {
            runOnUiThread(() -> {
                bannerVisibleRequested = true;
                if (bannerAdView != null) {
                    if (bannerAdView.getVisibility() != View.VISIBLE) {
                        bannerAdView.setVisibility(View.VISIBLE);
                    }
                    requestBannerLoadIfNeeded(false);
                }
            });
        }

        @JavascriptInterface
        public void hideBannerAd() {
            runOnUiThread(() -> {
                bannerVisibleRequested = false;
                mainHandler.removeCallbacks(bannerRetryRunnable);
                if (bannerAdView != null) {
                    bannerAdView.setVisibility(View.GONE);
                }
            });
        }

        @JavascriptInterface
        public String getAppVersion() {
            try {
                android.content.pm.PackageInfo pInfo = getPackageManager().getPackageInfo(getPackageName(), 0);
                return pInfo != null && pInfo.versionName != null ? pInfo.versionName : "";
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public void openStoreListing(String fallbackUrl) {
            runOnUiThread(() -> {
                String pkg = getPackageName();
                String safeFallback = (fallbackUrl != null && !fallbackUrl.trim().isEmpty())
                        ? fallbackUrl.trim()
                        : ("https://play.google.com/store/apps/details?id=" + pkg);
                openExternalStoreUri("market://details?id=" + pkg, safeFallback);
            });
        }

        @JavascriptInterface
        public void exitApp() {
            runOnUiThread(() -> finishAffinity());
        }
    }

    private void openExternalStoreUri(String primaryUri, String fallbackUri) {
        try {
            Intent marketIntent = new Intent(Intent.ACTION_VIEW, android.net.Uri.parse(primaryUri));
            if (primaryUri != null && primaryUri.startsWith("market://")) {
                marketIntent.setPackage("com.android.vending");
            }
            marketIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(marketIntent);
            return;
        } catch (Exception ignored) {
        }
        String secondary = (fallbackUri != null && !fallbackUri.isEmpty())
                ? fallbackUri
                : ("https://play.google.com/store/apps/details?id=" + getPackageName());
        try {
            Intent webIntent = new Intent(Intent.ACTION_VIEW, android.net.Uri.parse(secondary));
            webIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(webIntent);
        } catch (Exception ignored) {
        }
    }

    private void requestBannerLoadIfNeeded(boolean isRetry) {
        if (isActivityDestroyed || !mobileAdsInitialized || bannerAdView == null || bannerLoaded || bannerLoading) {
            return;
        }
        long now = android.os.SystemClock.elapsedRealtime();
        if (!isRetry && lastBannerLoadAttemptMs > 0L && (now - lastBannerLoadAttemptMs) < BANNER_RETRY_COOLDOWN_MS) {
            return;
        }
        bannerLoading = true;
        lastBannerLoadAttemptMs = now;
        bannerAdView.loadAd(new AdRequest.Builder().build());
    }

    private void loadRewardedAd(boolean isRetry) {
        if (isActivityDestroyed || !mobileAdsInitialized || mRewardedAd != null || rewardedLoading) {
            return;
        }
        long now = android.os.SystemClock.elapsedRealtime();
        if (!isRetry && lastRewardedLoadAttemptMs > 0L && (now - lastRewardedLoadAttemptMs) < REWARDED_RETRY_COOLDOWN_MS) {
            return;
        }
        rewardedLoading = true;
        lastRewardedLoadAttemptMs = now;
        AdRequest adRequest = new AdRequest.Builder().build();
        RewardedAd.load(this, ADMOB_REWARDED_UNIT_ID, adRequest, new RewardedAdLoadCallback() {
            @Override
            public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                rewardedLoading = false;
                mRewardedAd = null;
                if (!isActivityDestroyed && rewardedRetryCount < MAX_AD_AUTO_RETRIES) {
                    rewardedRetryCount++;
                    long delayMs = 15_000L * rewardedRetryCount;
                    mainHandler.removeCallbacks(rewardedRetryRunnable);
                    mainHandler.postDelayed(rewardedRetryRunnable, delayMs);
                }
            }

            @Override
            public void onAdLoaded(@NonNull RewardedAd rewardedAd) {
                rewardedLoading = false;
                rewardedRetryCount = 0;
                mRewardedAd = rewardedAd;
            }
        });
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
        super.onActivityResult(requestCode, resultCode, data);

        if (requestCode == RC_SIGN_IN) {
            Task<GoogleSignInAccount> task = GoogleSignIn.getSignedInAccountFromIntent(data);
            handleSignInResult(task, true);
        } else if (requestCode == RC_SIGN_IN_BASIC) {
            Task<GoogleSignInAccount> task = GoogleSignIn.getSignedInAccountFromIntent(data);
            handleSignInResult(task, false);
        } else if (requestCode == RC_FILE_CHOOSER) {
            if (filePathCallback != null) {
                android.net.Uri[] results = null;
                if (resultCode == RESULT_OK && data != null) {
                    String dataString = data.getDataString();
                    if (dataString != null) {
                        results = new android.net.Uri[]{android.net.Uri.parse(dataString)};
                    } else if (data.getClipData() != null) {
                        final int numSelectedFiles = data.getClipData().getItemCount();
                        results = new android.net.Uri[numSelectedFiles];
                        for (int i = 0; i < numSelectedFiles; i++) {
                            results[i] = data.getClipData().getItemAt(i).getUri();
                        }
                    }
                }
                filePathCallback.onReceiveValue(results);
                filePathCallback = null;
            }
        }
    }

    private void handleSignInResult(Task<GoogleSignInAccount> completedTask, boolean allowBasicRetry) {
        try {
            GoogleSignInAccount account = completedTask.getResult(ApiException.class);
            if (account != null) {
                String name = account.getDisplayName() != null ? account.getDisplayName() : "Player";
                String email = account.getEmail() != null ? account.getEmail() : "";
                String photoUrl = account.getPhotoUrl() != null ? account.getPhotoUrl().toString() : "";
                String idToken = account.getIdToken() != null ? account.getIdToken() : "";

                String js = String.format("window.onGoogleSignInSuccess('%s', '%s', '%s', '%s');",
                        escapeJs(name), escapeJs(email), escapeJs(photoUrl), escapeJs(idToken));

                webView.post(() -> webView.evaluateJavascript(js, null));
            }
        } catch (ApiException e) {
            if (allowBasicRetry && e.getStatusCode() == 10 && googleSignInBasicClient != null) {
                runOnUiThread(() -> {
                    Intent fallbackIntent = googleSignInBasicClient.getSignInIntent();
                    startActivityForResult(fallbackIntent, RC_SIGN_IN_BASIC);
                });
                return;
            }
            String errMsg = e.getMessage();
            if (e.getStatusCode() == 10) {
                String appSha1 = getAppSigningSha1();
                if (!appSha1.isEmpty()) {
                    errMsg = "10: Unregistered SHA-1 (" + appSha1 + ") for " + getPackageName();
                }
            }
            String js = String.format("window.onGoogleSignInFailure('%s');", escapeJs(errMsg));
            webView.post(() -> webView.evaluateJavascript(js, null));
        }
    }

    private String getAppSigningSha1() {
        try {
            android.content.pm.PackageInfo info;
            android.content.pm.Signature[] signatures;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                info = getPackageManager().getPackageInfo(getPackageName(), android.content.pm.PackageManager.GET_SIGNING_CERTIFICATES);
                android.content.pm.SigningInfo signingInfo = info.signingInfo;
                signatures = signingInfo != null
                        ? (signingInfo.hasMultipleSigners() ? signingInfo.getApkContentsSigners() : signingInfo.getSigningCertificateHistory())
                        : null;
            } else {
                info = getPackageManager().getPackageInfo(getPackageName(), android.content.pm.PackageManager.GET_SIGNATURES);
                signatures = info.signatures;
            }
            if (signatures != null && signatures.length > 0) {
                java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-1");
                byte[] digest = md.digest(signatures[0].toByteArray());
                StringBuilder sb = new StringBuilder();
                for (int i = 0; i < digest.length; i++) {
                    if (i > 0) sb.append(':');
                    sb.append(String.format("%02X", digest[i] & 0xFF));
                }
                return sb.toString();
            }
        } catch (Exception ignored) {}
        return "";
    }

    private String escapeJs(String str) {
        if (str == null) return "";
        return str.replace("\\", "\\\\")
                .replace("'", "\\'")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r");
    }

    private void hideSystemUI() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                final WindowInsetsController insetsController = getWindow().getInsetsController();
                if (insetsController != null) {
                    insetsController.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                    insetsController.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                }
            } else {
                getWindow().getDecorView().setSystemUiVisibility(
                        View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                                | View.SYSTEM_UI_FLAG_FULLSCREEN);
            }
        } catch (Exception ignored) {
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            hideSystemUI();
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleWidgetIntent(intent);
    }

    private void handleWidgetIntent(Intent intent) {
        if (intent == null || webView == null) return;
        String action = intent.getStringExtra("widget_action");
        if (action != null) {
            String js = "";
            switch (action) {
                case "play_2p":
                    js = "if (typeof switchTab === 'function') switchTab('setup');";
                    break;
                case "puzzle":
                    js = "if (typeof switchTab === 'function') switchTab('puzzles');";
                    break;
            }
            if (!js.isEmpty()) {
                final String evalJs = js;
                webView.postDelayed(() -> webView.evaluateJavascript(evalJs, null), 400);
            }
        }
    }

    @Override
    protected void onPause() {
        isActivityResumed = false;
        mainHandler.removeCallbacks(bannerRetryRunnable);
        if (bannerAdView != null) {
            bannerAdView.pause();
        }
        super.onPause();
        if (webView != null) {
            webView.evaluateJavascript("if (typeof pauseGame === 'function') pauseGame(); if (typeof onAndroidBackground === 'function') onAndroidBackground();", null);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        isActivityResumed = true;
        if (bannerAdView != null) {
            bannerAdView.resume();
        }
        if (bannerVisibleRequested && !bannerLoaded && !bannerLoading) {
            requestBannerLoadIfNeeded(false);
        }
        if (mRewardedAd == null && !rewardedLoading) {
            loadRewardedAd(false);
        }
        if (webView != null) {
            webView.evaluateJavascript("if (typeof onAndroidForeground === 'function') onAndroidForeground();", null);
        }
    }

    @Override
    protected void onDestroy() {
        isActivityDestroyed = true;
        isActivityResumed = false;
        mainHandler.removeCallbacksAndMessages(null);
        if (bannerAdView != null) {
            bannerAdView.destroy();
            bannerAdView = null;
        }
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        if (webView != null) {
            webView.evaluateJavascript("if (typeof handleAndroidBack === 'function') handleAndroidBack(); else false;", value -> {
                if ("false".equals(value) || "null".equals(value)) {
                    new AlertDialog.Builder(MainActivity.this)
                            .setTitle("Exit Electro King?")
                            .setMessage("Are you sure you want to exit to device home?")
                            .setPositiveButton("Exit", (dialog, which) -> finish())
                            .setNegativeButton("Cancel", null)
                            .show();
                }
            });
        } else {
            super.onBackPressed();
        }
    }
}
