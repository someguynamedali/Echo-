package kg.veil.echo;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

@SuppressWarnings("deprecation")
public final class GameActivity extends Activity {
    // An internal origin keeps DOM storage consistent without file:// access or a server.
    private static final String HOST="appassets.androidplatform.net";
    private WebView game;
    private long lastPulse;

    private void immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController bars = getWindow().getInsetsController();
            if (bars!=null) {
                bars.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                bars.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN |
                View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION |
                View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        }
    }

    public final class Touch {
        @JavascriptInterface public void impact(final boolean strong) {
            runOnUiThread(() -> {
                long now=SystemClock.uptimeMillis();
                if(game!=null && game.hasWindowFocus() && now-lastPulse>140) {
                    game.performHapticFeedback(strong ? HapticFeedbackConstants.LONG_PRESS : HapticFeedbackConstants.CLOCK_TICK);
                    lastPulse=now;
                }
            });
        }
    }

    private final class OfflineClient extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            Uri u=req.getUrl(); return req.isForMainFrame() || !"https".equals(u.getScheme()) || !HOST.equals(u.getAuthority()) || !"/old/index.html".equals(u.getPath());
        }
        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            Uri u=req.getUrl();
            String path=u.getPath();
            if("https".equals(u.getScheme()) && HOST.equals(u.getAuthority())
                    && "GET".equals(req.getMethod()) && path!=null
                    && path.matches("/(old/)?[a-z]+\\.(html|js|css|png)")) {
                String type=path.endsWith(".js")?"application/javascript":
                    path.endsWith(".css")?"text/css":path.endsWith(".png")?"image/png":"text/html";
                try {
                    return new WebResourceResponse(type,type.startsWith("image/")?null:"UTF-8",
                        200,"OK",Collections.singletonMap("Cache-Control","no-store"),
                        getAssets().open(path.substring(1)));
                } catch(IOException ignored) { }
            }
            return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",null,
                    new ByteArrayInputStream(new byte[0]));
        }
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if(Build.VERSION.SDK_INT>=30)getWindow().setDecorFitsSystemWindows(false);
        game=new WebView(this);
        game.setBackgroundColor(Color.rgb(4,14,23));
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setVerticalScrollBarEnabled(false);
        game.setHorizontalScrollBarEnabled(false);
        game.setHapticFeedbackEnabled(true);
        if(Build.VERSION.SDK_INT>=28) {
            game.setOnApplyWindowInsetsListener((v,insets)->{
                android.view.DisplayCutout cut=insets.getDisplayCutout();
                if(cut!=null) v.setPadding(cut.getSafeInsetLeft(),cut.getSafeInsetTop(),
                                            cut.getSafeInsetRight(),cut.getSafeInsetBottom());
                else v.setPadding(0,0,0,0);
                return insets;
            });
        }
        WebSettings prefs=game.getSettings();
        prefs.setJavaScriptEnabled(true);
        prefs.setDomStorageEnabled(true);
        prefs.setAllowFileAccess(false);
        prefs.setAllowContentAccess(false);
        prefs.setAllowFileAccessFromFileURLs(false);
        prefs.setAllowUniversalAccessFromFileURLs(false);
        prefs.setSupportZoom(false);
        prefs.setTextZoom(100);
        prefs.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        prefs.setMediaPlaybackRequiresUserGesture(false);
        prefs.setCacheMode(WebSettings.LOAD_NO_CACHE);
        game.setWebViewClient(new OfflineClient());
        game.addJavascriptInterface(new Touch(),"EchoTouch");
        setContentView(game);
        immersive();
        game.loadUrl("https://"+HOST+"/index.html");
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if(focused) immersive();
    }
    @Override public void onBackPressed() {
        game.evaluateJavascript("typeof echoBack==='function'?echoBack():false",value->{
            if(!"true".equals(value) && !isFinishing()) finish();
        });
    }
    @Override protected void onPause() {
        if(game!=null){
            game.evaluateJavascript("if(typeof echoSuspend==='function')echoSuspend()",null);
            game.onPause();
        }
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if(game!=null){
            game.onResume();
            game.evaluateJavascript("if(typeof echoWake==='function')echoWake()",null);
        }
    }
    @Override protected void onDestroy() {
        if(game!=null) {
            ((android.view.ViewGroup)game.getParent()).removeView(game);
            game.removeJavascriptInterface("EchoTouch");
            game.destroy();
            game=null;
        }
        super.onDestroy();
    }
}
