package com.sirbigsad.hearth;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.Dialog;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.Matrix;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.media.ExifInterface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.provider.DocumentsContract;
import android.provider.MediaStore;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.util.Base64;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.UnknownHostException;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** The app's one screen: a WebView showing the Hearth & Mise pages, with a bridge called "Native" for what only the
 *  phone can do: saving, photos, reading a page's words, fetching recipe pages, timers that ring when the app is
 *  closed, the screen staying on, the wave and voice controls in Cook Mode, files, sharing and printing. */
public class MainActivity extends Activity {
    static final String ORIGIN = "https://hearth.mise";
    static final int BG = 0xFFFAF7F2;
    static final String FILE = "kitchen.json", BACKUP = "kitchen.backup.json", OUTGOING = "outgoing.bin";
    static final int SAVE_FILE = 31, OPEN_FILE = 32, CAMERA = 33, GALLERY = 34, MIC = 35, NOTIF = 36;
    static final Pattern ID = Pattern.compile("[A-Za-z0-9_-]{1,48}");

    /** Whether the app is on screen. When it is, the page rings finished timers itself. */
    static volatile boolean front;

    private WebView web;
    private boolean ready;
    private final ArrayList<String> later = new ArrayList<>();
    /** Answers waiting for the page to take them, by name (see HM.APP.cb). */
    private final Map<String, String> answers = new HashMap<>();
    /** Text or a link shared to the app from another app, until the page takes it. */
    private volatile String shared;
    /** What a tap on the home screen widget asked to open: plan, groc or timers. */
    private volatile String opened;
    /** A file on its way out, until the picker answers. Also kept in the cache folder in case Android closes the app. */
    private volatile byte[] outgoing;
    /** What the photo being taken or picked is for (draft, scan, journal, cook). */
    private String photoFor = "";
    private WebView printer;

    // Cook Mode's hands-free controls.
    private SensorManager sensors;
    private SensorEventListener waver;
    private long nearAt;
    private SpeechRecognizer ears;
    private boolean listening;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override protected void onCreate(Bundle b) {
        catchCrashes();
        super.onCreate(b);
        if (b == null && (getIntent().getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) == 0) { takeShare(getIntent()); takeOpen(getIntent()); }
        if (b != null) photoFor = b.getString("photoFor", "");
        getWindow().setStatusBarColor(BG);
        getWindow().setNavigationBarColor(BG);
        web = new WebView(this);
        web.setBackgroundColor(BG);
        web.setVerticalScrollBarEnabled(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        setContentView(web);
        // Only once the screen exists: asking about the bars earlier crashes on Android 14.
        lightBars(true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Bridge(), "Native");
        web.setWebViewClient(new Client(true));
        web.loadUrl(ORIGIN + "/index.html");
        try { Timers.channels(this); Reminders.channels(this); } catch (Throwable ignored) { }
        showLastCrash();
    }

    // ---------- if the app ever closes by itself ----------

    /** Keep what went wrong in crash.txt before Android closes the app, so it can be shown and shared next time. */
    private void catchCrashes() {
        final Thread.UncaughtExceptionHandler before = Thread.getDefaultUncaughtExceptionHandler();
        final File f = new File(getFilesDir(), "crash.txt");
        Thread.setDefaultUncaughtExceptionHandler((t, e) -> {
            try {
                java.io.StringWriter w = new java.io.StringWriter();
                e.printStackTrace(new java.io.PrintWriter(w));
                String head = "Hearth & Mise " + Build.MANUFACTURER + " " + Build.MODEL + " Android " + Build.VERSION.RELEASE + " (SDK " + Build.VERSION.SDK_INT + ")\n";
                write(f, null, (head + w).getBytes(StandardCharsets.UTF_8));
            } catch (Throwable ignored) { }
            if (before != null) before.uncaughtException(t, e);
        });
    }

    /** The app closed by itself last time: say so, and offer to share what went wrong. */
    private void showLastCrash() {
        final File f = new File(getFilesDir(), "crash.txt");
        if (!f.exists()) return;
        String text;
        try (FileInputStream in = new FileInputStream(f)) { text = new String(readAll(in, 200000), StandardCharsets.UTF_8); } catch (Throwable e) { text = ""; }
        f.delete();
        if (text.isEmpty()) return;
        final String report = text.length() > 6000 ? text.substring(0, 6000) : text;
        try {
            new android.app.AlertDialog.Builder(this)
                    .setTitle("Hearth & Mise closed by itself last time")
                    .setMessage("This is what went wrong. Share it so it can be fixed.\n\n" + (report.length() > 1500 ? report.substring(0, 1500) + "…" : report))
                    .setPositiveButton("Share", (d, w) -> {
                        try {
                            Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, report);
                            startActivity(Intent.createChooser(i, "Share the error"));
                        } catch (Exception ignored) { }
                    })
                    .setNegativeButton("Close", null)
                    .show();
        } catch (Throwable ignored) { }
    }

    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        out.putString("photoFor", photoFor);
    }

    class Client extends WebViewClient {
        final boolean main;
        Client(boolean main) { this.main = main; }

        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (u.toString().startsWith(ORIGIN)) return false;
            open(u.toString());
            return true;
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return serve(r.getUrl()); }

        @Override public void onPageFinished(WebView v, String url) {
            if (!main) return;
            ready = true;
            for (String call : later) run(call);
            later.clear();
        }
    }

    /** A link or text shared to the app from the browser while it is already open. */
    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        if (takeShare(i)) tell("shared", null);
        if (takeOpen(i)) tell("opened", null);
    }

    private boolean takeOpen(Intent i) {
        String o = i == null ? null : i.getStringExtra(HomeWidget.OPEN);
        if (o == null || o.isEmpty()) return false;
        opened = o;
        i.removeExtra(HomeWidget.OPEN);
        return true;
    }

    /** The weekly backup: into Download/Hearth & Mise (where the Files app can see it), keeping the newest few. */
    private void backup(String name, String text, int keep) {
        new Thread(() -> {
            try {
                byte[] bytes = text.getBytes(StandardCharsets.UTF_8);
                String where;
                if (Build.VERSION.SDK_INT >= 29) {
                    String dir = android.os.Environment.DIRECTORY_DOWNLOADS + "/Hearth & Mise/";
                    Uri col = MediaStore.Downloads.EXTERNAL_CONTENT_URI;
                    android.content.ContentResolver cr = getContentResolver();
                    // Today's again: replace it.
                    cr.delete(col, MediaStore.MediaColumns.DISPLAY_NAME + "=? AND " + MediaStore.MediaColumns.RELATIVE_PATH + "=?", new String[]{name, dir});
                    android.content.ContentValues cv = new android.content.ContentValues();
                    cv.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                    cv.put(MediaStore.MediaColumns.MIME_TYPE, "application/json");
                    cv.put(MediaStore.MediaColumns.RELATIVE_PATH, dir);
                    cv.put(MediaStore.MediaColumns.IS_PENDING, 1);
                    Uri u = cr.insert(col, cv);
                    if (u == null) throw new Exception("no room in Downloads");
                    try (OutputStream o = cr.openOutputStream(u)) { if (o == null) throw new Exception("could not write"); o.write(bytes); }
                    cv.clear(); cv.put(MediaStore.MediaColumns.IS_PENDING, 0); cr.update(u, cv, null, null);
                    // Only the newest few.
                    ArrayList<Long> old = new ArrayList<>();
                    try (android.database.Cursor q = cr.query(col, new String[]{MediaStore.MediaColumns._ID},
                            MediaStore.MediaColumns.RELATIVE_PATH + "=? AND " + MediaStore.MediaColumns.DISPLAY_NAME + " LIKE ?",
                            new String[]{dir, "Hearth & Mise backup %"}, MediaStore.MediaColumns.DISPLAY_NAME + " DESC")) {
                        int k = 0;
                        while (q != null && q.moveToNext()) { if (++k > keep) old.add(q.getLong(0)); }
                    }
                    for (Long id : old) cr.delete(android.content.ContentUris.withAppendedId(col, id), null, null);
                    where = "Download/Hearth & Mise";
                } else {
                    File dir = new File(getExternalFilesDir(null), "Backups");
                    if (!dir.exists() && !dir.mkdirs()) throw new Exception("could not make the folder");
                    if (!write(new File(dir, name), null, bytes)) throw new Exception("could not write");
                    File[] fs = dir.listFiles((d, n) -> n.startsWith("Hearth & Mise backup "));
                    if (fs != null && fs.length > keep) {
                        java.util.Arrays.sort(fs, (a, b) -> b.getName().compareTo(a.getName()));
                        for (int i = keep; i < fs.length; i++) fs[i].delete();
                    }
                    where = "Android/data/com.sirbigsad.hearth/files/Backups";
                }
                tell("autobak", json("ok", true, "where", where));
            } catch (Throwable e) {
                tell("autobak", json("ok", false, "why", e.getMessage() == null ? "the phone said no" : e.getMessage()));
            }
        }).start();
    }

    private boolean takeShare(Intent i) {
        if (i == null || !Intent.ACTION_SEND.equals(i.getAction())) return false;
        String t = i.getStringExtra(Intent.EXTRA_TEXT);
        if (t == null || t.trim().isEmpty()) return false;
        shared = t.trim();
        i.removeExtra(Intent.EXTRA_TEXT);
        return true;
    }

    @Override protected void onPause() {
        front = false;
        if (web != null) web.onPause();
        stopSensors();
        Timers.showRunning(this);
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        front = true;
        if (web != null) web.onResume();
        Timers.hideAll(this);
        if (ready) run("window.HM&&HM.COOK&&HM.V&&HM.V.cook&&HM.COOK.sensors(true)");
    }

    @Override protected void onDestroy() {
        stopSensors();
        if (ears != null) { try { ears.destroy(); } catch (Throwable ignored) { } ears = null; }
        stopReader();
        if (voice != null) { try { voice.shutdown(); } catch (Throwable ignored) { } voice = null; }
        super.onDestroy();
    }

    // ---------- reading steps aloud ----------
    private TextToSpeech voice;
    private boolean voiceReady;
    private String voiceWaiting;

    private void say(String text) {
        if (voice == null) {
            voiceWaiting = text;
            voice = new TextToSpeech(this, status -> {
                voiceReady = status == TextToSpeech.SUCCESS;
                if (voiceReady) {
                    try { voice.setLanguage(java.util.Locale.getDefault()); } catch (Throwable ignored) { }
                    if (voiceWaiting != null) { voice.speak(voiceWaiting, TextToSpeech.QUEUE_FLUSH, null, "step"); voiceWaiting = null; }
                }
            });
            return;
        }
        if (!voiceReady) { voiceWaiting = text; return; }
        try { voice.speak(text, TextToSpeech.QUEUE_FLUSH, null, "step"); } catch (Throwable ignored) { }
    }

    private void hush() {
        voiceWaiting = null;
        if (voice != null && voiceReady) try { voice.stop(); } catch (Throwable ignored) { }
    }

    /** Back closes whatever is open in the page first; from the Library it leaves the app. */
    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript("window.HM&&HM.back?HM.back():false", v -> {
            if (v == null || !v.contains("true")) moveTaskToBack(true);
        });
    }

    // ---------- talking to the page ----------

    private void run(String js) { if (web != null) web.evaluateJavascript(js, null); }

    /** Leave an answer under a name, then tell the page to take it (HM.APP.cb). */
    private void tell(String name, String data) {
        runOnUiThread(() -> {
            if (data != null) answers.put(name, data);
            String call = "window.HM&&HM.APP&&HM.APP.cb&&HM.APP.cb('" + name + "')";
            if (!ready) later.add(call); else run(call);
        });
    }

    private static String json(Object... kv) {
        JSONObject o = new JSONObject();
        try { for (int i = 0; i + 1 < kv.length; i += 2) o.put((String) kv[i], kv[i + 1]); } catch (Exception ignored) { }
        return o.toString();
    }

    private void open(String url) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) { }
    }

    // ---------- the app's own files, served to the WebView ----------

    File photos() { File d = new File(getFilesDir(), "photos"); if (!d.exists()) d.mkdirs(); return d; }

    File photo(String id) { return id != null && ID.matcher(id).matches() ? new File(photos(), id + ".jpg") : null; }

    private WebResourceResponse serve(Uri u) {
        if (!u.toString().startsWith(ORIGIN)) return null;
        String path = u.getPath() == null ? "/" : u.getPath();
        try {
            String name = path.equals("/") ? "index.html" : path.substring(1);
            if (name.contains("..")) throw new IllegalArgumentException("bad path");
            if (name.startsWith("photo/")) {
                File f = photo(name.substring(6).replace(".jpg", ""));
                if (f == null || !f.exists()) throw new IllegalArgumentException("no photo");
                return new WebResourceResponse("image/jpeg", null, new FileInputStream(f));
            }
            InputStream in = getAssets().open(name);
            String mime = name.endsWith(".js") ? "text/javascript" : name.endsWith(".css") ? "text/css"
                    : name.endsWith(".html") ? "text/html" : name.endsWith(".ttf") ? "font/ttf" : "application/octet-stream";
            return new WebResourceResponse(mime, "utf-8", in);
        } catch (Exception e) {
            WebResourceResponse res = new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
            res.setStatusCodeAndReasonPhrase(404, "Not found");
            return res;
        }
    }

    /** Write through a temporary file; the old file becomes the backup when one is given. */
    static boolean write(File cur, File bak, byte[] bytes) {
        try {
            File tmp = new File(cur.getParentFile(), cur.getName() + ".tmp");
            try (FileOutputStream out = new FileOutputStream(tmp)) {
                out.write(bytes);
                out.getFD().sync();
            }
            if (bak != null && cur.exists()) { bak.delete(); cur.renameTo(bak); }
            if (!tmp.renameTo(cur)) {
                cur.delete();
                if (!tmp.renameTo(cur)) throw new IllegalStateException("could not replace the file");
            }
            return true;
        } catch (Throwable e) {
            return false;
        }
    }

    static byte[] readAll(InputStream in, int max) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[65536];
        int n, total = 0;
        while ((n = in.read(buf)) > 0) {
            total += n;
            if (total > max) throw new IllegalStateException("too big");
            out.write(buf, 0, n);
        }
        return out.toByteArray();
    }

    private static String readOk(File f) {
        try {
            if (f.exists() && f.length() > 20) {
                String s;
                try (FileInputStream in = new FileInputStream(f)) { s = new String(readAll(in, 256 * 1024 * 1024), StandardCharsets.UTF_8); }
                if (s.startsWith("{") && s.endsWith("}")) return s;
            }
        } catch (Throwable ignored) { }
        return null;
    }

    // ---------- photos ----------

    private File camFile() { File d = new File(getCacheDir(), "cam"); if (!d.exists()) d.mkdirs(); return new File(d, "shot.jpg"); }

    /** A picture from the camera or the gallery, turned the right way up and made no bigger than 1600 pixels,
     *  saved as photos/<id>.jpg. Runs off the main thread. */
    private String keepPhoto(Uri from) {
        try {
            BitmapFactory.Options o = new BitmapFactory.Options();
            o.inJustDecodeBounds = true;
            try (InputStream in = getContentResolver().openInputStream(from)) { BitmapFactory.decodeStream(in, null, o); }
            if (o.outWidth <= 0) return null;
            int side = Math.max(o.outWidth, o.outHeight), sample = 1;
            while (side / (sample * 2) >= 1600) sample *= 2;
            BitmapFactory.Options d = new BitmapFactory.Options();
            d.inSampleSize = sample;
            Bitmap bmp;
            try (InputStream in = getContentResolver().openInputStream(from)) { bmp = BitmapFactory.decodeStream(in, null, d); }
            if (bmp == null) return null;
            int turn = 0;
            try (InputStream in = getContentResolver().openInputStream(from)) {
                int ori = new ExifInterface(in).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL);
                turn = ori == ExifInterface.ORIENTATION_ROTATE_90 ? 90 : ori == ExifInterface.ORIENTATION_ROTATE_180 ? 180 : ori == ExifInterface.ORIENTATION_ROTATE_270 ? 270 : 0;
            } catch (Throwable ignored) { }
            float k = Math.min(1f, 1600f / Math.max(bmp.getWidth(), bmp.getHeight()));
            if (turn != 0 || k < 1f) {
                Matrix m = new Matrix();
                if (k < 1f) m.postScale(k, k);
                if (turn != 0) m.postRotate(turn);
                Bitmap b2 = Bitmap.createBitmap(bmp, 0, 0, bmp.getWidth(), bmp.getHeight(), m, true);
                if (b2 != bmp) bmp.recycle();
                bmp = b2;
            }
            String id = "p" + Long.toString(System.currentTimeMillis(), 36);
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            bmp.compress(Bitmap.CompressFormat.JPEG, 85, out);
            bmp.recycle();
            return write(photo(id), null, out.toByteArray()) ? id : null;
        } catch (Throwable e) {
            return null;
        }
    }

    private void photoArrived(Uri u) {
        final String purpose = photoFor;
        if (u == null) { tell("photo", json("ok", false, "purpose", purpose, "why", "cancel")); return; }
        new Thread(() -> {
            String id = keepPhoto(u);
            tell("photo", id == null ? json("ok", false, "purpose", purpose, "why", "unreadable") : json("ok", true, "id", id, "purpose", purpose));
        }).start();
    }

    // ---------- answers from other apps ----------

    @Override protected void onActivityResult(int code, int res, Intent data) {
        super.onActivityResult(code, res, data);
        Uri u = res == RESULT_OK && data != null ? data.getData() : null;
        if (code == CAMERA) { photoArrived(res == RESULT_OK ? Uri.fromFile(camFile()) : null); return; }
        if (code == GALLERY) { photoArrived(u); return; }
        if (code == SAVE_FILE) {
            final byte[] kept = outgoing;
            outgoing = null;
            final File cache = new File(getCacheDir(), OUTGOING);
            if (u == null) { cache.delete(); tell("saved", "cancel"); return; }
            new Thread(() -> {
                byte[] bytes = kept;
                if (bytes == null) try (FileInputStream in = new FileInputStream(cache)) { bytes = readAll(in, 512 * 1024 * 1024); } catch (Throwable ignored) { }
                cache.delete();
                boolean ok = false;
                if (bytes != null) {
                    try (OutputStream out = getContentResolver().openOutputStream(u, "wt")) {
                        if (out != null) { out.write(bytes); out.flush(); ok = true; }
                    } catch (Throwable ignored) { }
                }
                if (!ok) try { DocumentsContract.deleteDocument(getContentResolver(), u); } catch (Throwable ignored) { }
                tell("saved", ok ? "saved" : "fail");
            }).start();
            return;
        }
        if (code == OPEN_FILE) {
            if (u == null) return;
            new Thread(() -> {
                String s = "";
                try (InputStream in = getContentResolver().openInputStream(u)) {
                    if (in != null) s = new String(readAll(in, 256 * 1024 * 1024), StandardCharsets.UTF_8).trim();
                } catch (Throwable ignored) { s = ""; }
                tell("file", s);
            }).start();
        }
    }

    @Override public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        if (code == MIC) {
            if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) startListening();
            else tell("listen", "denied");
        }
    }

    // ---------- Cook Mode's wave and voice ----------

    /** A hand passing over the top of the phone: near, then far again within a second and a half. */
    private void startWave() {
        if (waver != null) return;
        sensors = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
        final Sensor p = sensors == null ? null : sensors.getDefaultSensor(Sensor.TYPE_PROXIMITY);
        if (p == null) return;
        final float far = p.getMaximumRange();
        waver = new SensorEventListener() {
            long last;
            @Override public void onSensorChanged(SensorEvent e) {
                boolean near = e.values[0] < Math.min(far, 3f);
                long now = System.currentTimeMillis();
                if (near) nearAt = now;
                else if (nearAt > 0 && now - nearAt < 1500 && now - last > 1200) { last = now; nearAt = 0; tell("wave", null); }
            }
            @Override public void onAccuracyChanged(Sensor s, int a) { }
        };
        sensors.registerListener(waver, p, SensorManager.SENSOR_DELAY_UI);
    }

    private void stopWave() {
        if (waver != null && sensors != null) sensors.unregisterListener(waver);
        waver = null;
    }

    private void startListening() {
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { listening = false; tell("listen", "none"); return; }
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, MIC);
            return;
        }
        listening = true;
        if (ears == null) {
            ears = SpeechRecognizer.createSpeechRecognizer(this);
            ears.setRecognitionListener(new RecognitionListener() {
                @Override public void onReadyForSpeech(Bundle p) { }
                @Override public void onBeginningOfSpeech() { }
                @Override public void onRmsChanged(float r) { }
                @Override public void onBufferReceived(byte[] b) { }
                @Override public void onEndOfSpeech() { }
                @Override public void onPartialResults(Bundle p) { }
                @Override public void onEvent(int t, Bundle p) { }
                @Override public void onError(int err) { again(err == SpeechRecognizer.ERROR_RECOGNIZER_BUSY ? 1500 : 400); }
                @Override public void onResults(Bundle r) {
                    ArrayList<String> got = r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    if (got != null && !got.isEmpty()) tell("heard", got.get(0));
                    again(250);
                }
            });
        }
        listenOnce();
    }

    private void listenOnce() {
        if (!listening || ears == null || !front) return;
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        i.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
        try { ears.startListening(i); } catch (Throwable ignored) { }
    }

    /** Listening stops after each phrase; start again while voice is on. */
    private void again(long ms) { if (web != null) web.postDelayed(this::listenOnce, ms); }

    private void stopListening() {
        listening = false;
        if (ears != null) try { ears.cancel(); } catch (Throwable ignored) { }
    }

    private void stopSensors() { stopWave(); stopListening(); }

    // ---------- the system bars ----------

    @SuppressWarnings("deprecation")
    private void lightBars(boolean light) {
        try { lightBarsNow(light); } catch (Throwable ignored) { }
    }

    @SuppressWarnings("deprecation")
    private void lightBarsNow(boolean light) {
        getWindow().getDecorView();
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                int m = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                c.setSystemBarsAppearance(light ? m : 0, m);
            }
        } else {
            View d = getWindow().getDecorView();
            int f = d.getSystemUiVisibility(), m = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            d.setSystemUiVisibility(light ? f | m : f & ~m);
        }
    }

    // ---------- buzzes ----------

    @SuppressWarnings("deprecation")
    private void vibrate(String kind) {
        if (web == null) return;
        if ("alarm".equals(kind)) {
            Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (v != null) try { v.vibrate(VibrationEffect.createWaveform(new long[]{0, 400, 200, 400, 200, 400}, -1)); } catch (Throwable ignored) { }
            return;
        }
        final int sdk = Build.VERSION.SDK_INT;
        int c;
        switch (kind == null ? "tick" : kind) {
            case "seg": c = sdk >= 34 ? HapticFeedbackConstants.SEGMENT_FREQUENT_TICK : HapticFeedbackConstants.CLOCK_TICK; break;
            case "confirm": c = sdk >= 30 ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.LONG_PRESS; break;
            case "reject": c = sdk >= 30 ? HapticFeedbackConstants.REJECT : HapticFeedbackConstants.LONG_PRESS; break;
            case "heavy": c = HapticFeedbackConstants.LONG_PRESS; break;
            case "lift": c = sdk >= 30 ? HapticFeedbackConstants.GESTURE_START : HapticFeedbackConstants.CLOCK_TICK; break;
            case "tick":
            default: c = sdk >= 34 ? HapticFeedbackConstants.CLOCK_TICK : HapticFeedbackConstants.KEYBOARD_TAP; break;
        }
        web.performHapticFeedback(c, HapticFeedbackConstants.FLAG_IGNORE_VIEW_SETTING);
    }

    // ---------- fetching a recipe page ----------

    static final String AGENT = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36";

    /** Open a link, following redirects (also from http to https), and answer with the page. */
    static HttpURLConnection connect(String url) throws Exception {
        String at = url;
        for (int hop = 0; hop < 6; hop++) {
            HttpURLConnection c = (HttpURLConnection) new URL(at).openConnection();
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(15000);
            c.setReadTimeout(20000);
            c.setRequestProperty("User-Agent", AGENT);
            c.setRequestProperty("Accept", "text/html,application/xhtml+xml,application/xml;q=0.9,image/*;q=0.8,*/*;q=0.7");
            c.setRequestProperty("Accept-Language", "en-US,en;q=0.9");
            int code = c.getResponseCode();
            if (code >= 300 && code < 400 && c.getHeaderField("Location") != null) {
                at = new URL(new URL(at), c.getHeaderField("Location")).toString();
                c.disconnect();
                continue;
            }
            return c;
        }
        throw new IllegalStateException("too many redirects");
    }

    private void fetchPage(String url) {
        new Thread(() -> {
            String out = null;
            int code = 0;
            try {
                HttpURLConnection c = connect(url);
                code = c.getResponseCode();
                if (code < 400) {
                    byte[] body;
                    try (InputStream in = c.getInputStream()) { body = readAll(in, 8 * 1024 * 1024); }
                    Charset cs = StandardCharsets.UTF_8;
                    String type = c.getContentType();
                    Matcher m = type == null ? null : Pattern.compile("charset=([\\w-]+)", Pattern.CASE_INSENSITIVE).matcher(type);
                    if (m != null && m.find()) try { cs = Charset.forName(m.group(1)); } catch (Exception ignored) { }
                    String html = new String(body, cs);
                    // A page with no recipe data may be a "checking your browser" page: try the real browser too.
                    if (html.contains("ld+json") || html.contains("recipeIngredient")) out = json("ok", true, "html", html, "url", c.getURL().toString(), "code", code);
                }
                c.disconnect();
            } catch (UnknownHostException e) {
                tell("fetch", json("ok", false, "why", "offline", "url", url));
                return;
            } catch (Throwable ignored) { }
            if (out != null) { tell("fetch", out); return; }
            if (code == 404 || code == 410) { tell("fetch", json("ok", false, "code", code, "url", url)); return; }
            // Many sites turn away anything that isn't a browser. Open the page in a hidden one and read it there.
            final int first = code;
            runOnUiThread(() -> readInBrowser(url, first));
        }).start();
    }

    private WebView reader;
    private int readerRun;

    /** Load the page in a hidden WebView, as a phone browser would, and hand its HTML to the page. */
    @SuppressLint("SetJavaScriptEnabled")
    private void readInBrowser(String url, int firstCode) {
        stopReader();
        final int run = ++readerRun;
        final long started = System.currentTimeMillis();
        reader = new WebView(this);
        WebSettings s = reader.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setLoadsImagesAutomatically(false);
        s.setBlockNetworkImage(true);
        s.setAllowFileAccess(false);
        try { s.setUserAgentString(s.getUserAgentString().replace("; wv", "")); } catch (Throwable ignored) { }
        reader.setVisibility(View.INVISIBLE);
        addContentView(reader, new android.view.ViewGroup.LayoutParams(1, 1));
        final boolean[] loaded = {false};
        final Runnable[] look = new Runnable[1];
        look[0] = () -> {
            if (run != readerRun || reader == null) return;
            final WebView w = reader;
            w.evaluateJavascript("(function(){var h=document.documentElement?document.documentElement.outerHTML:'';return (h.indexOf('ld+json')>=0||h.indexOf('recipeIngredient')>=0?'Y':'N')+h;})()", v -> {
                if (run != readerRun || reader != w) return;
                String h = "";
                try { h = new org.json.JSONArray("[" + v + "]").getString(0); } catch (Throwable ignored) { }
                boolean good = h.startsWith("Y");
                long took = System.currentTimeMillis() - started;
                if (good || (loaded[0] && took > 12000)) {
                    String page = h.length() > 1 ? h.substring(1) : "";
                    String at = w.getUrl() == null ? url : w.getUrl();
                    stopReader();
                    tell("fetch", page.length() > 200 ? json("ok", true, "html", page, "url", at, "code", 200, "how", "browser") : json("ok", false, "code", firstCode, "url", url));
                } else if (took > 25000) {
                    stopReader();
                    tell("fetch", json("ok", false, "code", firstCode, "why", "blocked", "url", url));
                } else if (reader != null) reader.postDelayed(look[0], 1500);
            });
        };
        reader.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView v, String u) { loaded[0] = true; }
        });
        reader.loadUrl(url);
        reader.postDelayed(look[0], 3000);
    }

    private void stopReader() {
        readerRun++;
        if (reader == null) return;
        WebView w = reader;
        reader = null;
        try { ((android.view.ViewGroup) w.getParent()).removeView(w); } catch (Throwable ignored) { }
        try { w.stopLoading(); w.destroy(); } catch (Throwable ignored) { }
    }

    private void callApi(String spec) {
        new Thread(() -> {
            try {
                JSONObject o = new JSONObject(spec);
                String url = o.optString("url", "");
                if (!url.startsWith("https://api.kroger.com/")) { tell("api", json("ok", false, "code", 0, "why", "host")); return; }
                HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
                c.setConnectTimeout(15000);
                c.setReadTimeout(20000);
                String method = o.optString("method", "GET");
                c.setRequestMethod(method);
                JSONObject h = o.optJSONObject("headers");
                if (h != null) { java.util.Iterator<String> it = h.keys(); while (it.hasNext()) { String k = it.next(); c.setRequestProperty(k, h.optString(k)); } }
                String body = o.optString("body", "");
                if (("POST".equals(method) || "PUT".equals(method)) && !body.isEmpty()) {
                    c.setDoOutput(true);
                    try (java.io.OutputStream out = c.getOutputStream()) { out.write(body.getBytes(StandardCharsets.UTF_8)); }
                }
                int code = c.getResponseCode();
                InputStream in = code < 400 ? c.getInputStream() : c.getErrorStream();
                String text = "";
                if (in != null) try (InputStream i2 = in) { text = new String(readAll(i2, 4 * 1024 * 1024), StandardCharsets.UTF_8); }
                c.disconnect();
                tell("api", json("ok", code < 400, "code", code, "text", text));
            } catch (UnknownHostException e) {
                tell("api", json("ok", false, "code", 0, "why", "offline"));
            } catch (Throwable e) {
                tell("api", json("ok", false, "code", 0, "why", "down"));
            }
        }).start();
    }

    /** Kroger sign-in for the cart: Kroger's own page in a window over the app. When Kroger sends it to the redirect
     *  address, the window closes and the app gets that address (with its one-time code) through "krsign". */
    private Dialog krDialog;
    private boolean krDone;
    @SuppressLint("SetJavaScriptEnabled")
    private void openKrSignIn(String url, String redirect) {
        if (krDialog != null) { try { krDialog.dismiss(); } catch (Exception ignored) { } }
        krDone = false;
        Dialog d = new Dialog(this, android.R.style.Theme_DeviceDefault_Light_NoActionBar);
        WebView w = new WebView(this);
        WebSettings ws = w.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        w.setWebViewClient(new WebViewClient() {
            boolean caught(String u) {
                if (u == null || !u.startsWith(redirect)) return false;
                if (!krDone) { krDone = true; tell("krsign", json("ok", true, "url", u)); }
                try { d.dismiss(); } catch (Exception ignored) { }
                return true;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return caught(r.getUrl().toString()); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return caught(u); }
            @Override public void onPageStarted(WebView v, String u, Bitmap f) { if (caught(u)) v.stopLoading(); }
        });
        FrameLayout box = new FrameLayout(this);
        box.addView(w, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        d.setContentView(box);
        d.setOnDismissListener(x -> { if (!krDone) { krDone = true; tell("krsign", json("ok", false)); } try { w.destroy(); } catch (Exception ignored) { } krDialog = null; });
        d.setOnKeyListener((x, key, e) -> {
            if (key == android.view.KeyEvent.KEYCODE_BACK && e.getAction() == android.view.KeyEvent.ACTION_UP) { if (w.canGoBack()) w.goBack(); else d.dismiss(); return true; }
            return false;
        });
        krDialog = d;
        d.show();
        w.loadUrl(url);
    }

    /** A recipe's photo from the web, kept on the phone so the recipe has it offline. */
    private void grabImage(String url) {
        new Thread(() -> {
            String id = null;
            try {
                HttpURLConnection c = connect(url);
                if (c.getResponseCode() < 400) {
                    File tmp = new File(getCacheDir(), "grab.img");
                    try (InputStream in = c.getInputStream()) { write(tmp, null, readAll(in, 20 * 1024 * 1024)); }
                    id = keepPhoto(Uri.fromFile(tmp));
                    tmp.delete();
                }
                c.disconnect();
            } catch (Throwable ignored) { }
            tell("grab", id == null ? json("ok", false, "url", url) : json("ok", true, "id", id, "url", url));
        }).start();
    }

    // ---------- reading the words in a photo ----------

    private void readPhoto(String id) {
        File f = photo(id);
        if (f == null || !f.exists()) { tell("ocr", json("ok", false, "why", "missing")); return; }
        try {
            InputImage img = InputImage.fromFilePath(this, Uri.fromFile(f));
            TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS).process(img)
                    .addOnSuccessListener(t -> tell("ocr", json("ok", true, "text", t.getText())))
                    .addOnFailureListener(e -> tell("ocr", json("ok", false, "why", "failed")));
        } catch (Throwable e) {
            tell("ocr", json("ok", false, "why", "failed"));
        }
    }

    // ---------- printing ----------

    private void printPage(String title, String html) {
        printer = new WebView(this);
        printer.setWebViewClient(new Client(false) {
            @Override public void onPageFinished(WebView v, String url) {
                PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                if (pm == null) return;
                String name = title == null || title.isEmpty() ? "Recipe" : title;
                pm.print(name, v.createPrintDocumentAdapter(name), new PrintAttributes.Builder().build());
            }
        });
        printer.loadDataWithBaseURL(ORIGIN + "/", html, "text/html", "utf-8", null);
    }

    // ---------- the bridge the page calls ----------

    class Bridge {
        /** Save everything. Written to a new file first, so a save cut short never ruins the last good one. */
        @JavascriptInterface public synchronized String save(String json) {
            File dir = getFilesDir(), cur = new File(dir, FILE), bak = new File(dir, BACKUP);
            if (json == null || json.isEmpty()) return "fail";
            return write(cur, bak, json.getBytes(StandardCharsets.UTF_8)) ? "ok" : "fail";
        }

        /** The saved kitchen, or the one before it if the newest can't be read, or nothing. */
        @JavascriptInterface public synchronized String load() {
            for (String name : new String[]{FILE, BACKUP}) {
                String s = readOk(new File(getFilesDir(), name));
                if (s != null) return s;
            }
            return "";
        }

        /** An answer left for the page, once. */
        @JavascriptInterface public String take(String name) {
            String[] got = new String[1];
            synchronized (answers) { got[0] = answers.remove(name); }
            return got[0] == null ? "" : got[0];
        }

        @JavascriptInterface public String takeShared() { String s = shared; shared = null; return s == null ? "" : s; }

        @JavascriptInterface public void speak(String text) { if (text != null && !text.isEmpty()) runOnUiThread(() -> say(text)); }

        @JavascriptInterface public void hush() { runOnUiThread(() -> MainActivity.this.hush()); }

        @JavascriptInterface public void haptic(String kind) { runOnUiThread(() -> vibrate(kind)); }

        @JavascriptInterface public void awake(String on) {
            runOnUiThread(() -> {
                if ("on".equals(on)) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        /** Match the system bars to the page: its colour, and whether the icons on them should be dark. */
        @JavascriptInterface public void bars(String hex, String light) {
            runOnUiThread(() -> {
                try {
                    int c = Color.parseColor(hex);
                    getWindow().setStatusBarColor(c);
                    getWindow().setNavigationBarColor(c);
                    if (web != null) web.setBackgroundColor(c);
                    lightBars("true".equals(light));
                } catch (Exception ignored) { }
            });
        }

        /** The timers running now: [{id, label, end}]. The phone counts them down and rings when the app is closed. */
        @JavascriptInterface public void timers(String json) { Timers.set(MainActivity.this, json); }

        @JavascriptInterface public void wave(String on) { runOnUiThread(() -> { if ("on".equals(on)) startWave(); else stopWave(); }); }

        @JavascriptInterface public void listen(String on) { runOnUiThread(() -> { if ("on".equals(on)) { if (!listening) startListening(); } else stopListening(); }); }

        @JavascriptInterface public void fetch(String url) { if (url != null && url.matches("(?i)https?://.+")) fetchPage(url); else tell("fetch", json("ok", false, "why", "bad link")); }

        /** A request to Kroger's price service: {method, url, headers, body}. Answers cb('api', {ok, code, text}). Only api.kroger.com. */
        @JavascriptInterface public void api(String spec) { callApi(spec); }

        @JavascriptInterface public void watch(String json) { Reminders.setWatch(MainActivity.this, json); }

        @JavascriptInterface public void remind(String json) { Reminders.setPlan(MainActivity.this, json); }

        @JavascriptInterface public void widget(String json) { HomeWidget.set(MainActivity.this, json); }

        @JavascriptInterface public String takeOpen() { String o = opened; opened = null; return o == null ? "" : o; }

        @JavascriptInterface public void autoBackup(String name, String text, String keep) {
            if (name == null || !name.matches("Hearth & Mise backup [0-9-]+\\.json") || text == null) { tell("autobak", json("ok", false, "why", "bad name")); return; }
            int k; try { k = Math.max(1, Integer.parseInt(keep)); } catch (Exception e) { k = 4; }
            backup(name, text, k);
        }

        @JavascriptInterface public void krSignIn(String url, String redirect) {
            if (url != null && url.startsWith("https://api.kroger.com/") && redirect != null && redirect.startsWith("http")) runOnUiThread(() -> openKrSignIn(url, redirect));
            else tell("krsign", json("ok", false));
        }

        @JavascriptInterface public void grab(String url) { if (url != null && url.matches("(?i)https?://.+")) grabImage(url); }

        /** Take a photo (camera) or pick one (gallery). Answers through "photo". */
        @JavascriptInterface public void pickPhoto(String mode, String purpose) {
            runOnUiThread(() -> {
                photoFor = purpose == null ? "" : purpose;
                try {
                    if ("camera".equals(mode)) {
                        File f = camFile();
                        f.delete();
                        Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                        Uri out = Uri.parse("content://" + getPackageName() + ".shots/shot.jpg");
                        i.putExtra(MediaStore.EXTRA_OUTPUT, out);
                        i.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        startActivityForResult(i, CAMERA);
                    } else {
                        Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                        i.setType("image/*");
                        i.addCategory(Intent.CATEGORY_OPENABLE);
                        startActivityForResult(Intent.createChooser(i, "Pick a photo"), GALLERY);
                    }
                } catch (Exception e) {
                    tell("photo", json("ok", false, "purpose", photoFor, "why", "none"));
                }
            });
        }

        @JavascriptInterface public void ocr(String id) { runOnUiThread(() -> readPhoto(id)); }

        @JavascriptInterface public String photoGet(String id) {
            File f = photo(id);
            if (f == null || !f.exists()) return "";
            try (FileInputStream in = new FileInputStream(f)) { return Base64.encodeToString(readAll(in, 40 * 1024 * 1024), Base64.NO_WRAP); } catch (Throwable e) { return ""; }
        }

        @JavascriptInterface public String photoPut(String id, String b64) {
            File f = photo(id);
            if (f == null || b64 == null) return "fail";
            try { return write(f, null, Base64.decode(b64, Base64.DEFAULT)) ? "ok" : "fail"; } catch (Throwable e) { return "fail"; }
        }

        /** Save bytes (a backup, a zip of recipes) to a file picked with the phone's own picker. Answers through "saved". */
        @JavascriptInterface public void saveFile(String name, String mime, String b64) {
            byte[] bytes;
            try { bytes = Base64.decode(b64, Base64.DEFAULT); } catch (Throwable e) { tell("saved", "fail"); return; }
            outgoing = bytes;
            File cache = new File(getCacheDir(), OUTGOING);
            if (!write(cache, null, bytes)) cache.delete();
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType(mime == null || mime.isEmpty() ? "application/octet-stream" : mime);
                    i.putExtra(Intent.EXTRA_TITLE, name);
                    startActivityForResult(i, SAVE_FILE);
                } catch (Exception e) { outgoing = null; tell("saved", "fail"); }
            });
        }

        /** Pick a file to read recipes from. Answers through "file" with its text. */
        @JavascriptInterface public void openFile() {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("*/*");
                    startActivityForResult(i, OPEN_FILE);
                } catch (Exception e) { tell("file", ""); }
            });
        }

        @JavascriptInterface public void share(String text, String subject) {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType("text/plain");
                    i.putExtra(Intent.EXTRA_TEXT, text);
                    if (subject != null) i.putExtra(Intent.EXTRA_SUBJECT, subject);
                    startActivity(Intent.createChooser(i, "Share"));
                } catch (Exception ignored) { }
            });
        }

        /** A recipe card picture to the phone's share menu (Messages, WhatsApp, Photos...). */
        @JavascriptInterface public void shareImage(String b64, String name) {
            byte[] bytes;
            try { bytes = Base64.decode(b64, Base64.DEFAULT); } catch (Throwable e) { return; }
            File d = new File(getCacheDir(), "cam");
            if (!d.exists()) d.mkdirs();
            if (!write(new File(d, "card.png"), null, bytes)) return;
            runOnUiThread(() -> {
                try {
                    Uri u = Uri.parse("content://" + getPackageName() + ".shots/card.png");
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType("image/png");
                    i.putExtra(Intent.EXTRA_STREAM, u);
                    i.setClipData(android.content.ClipData.newRawUri("", u));
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivity(Intent.createChooser(i, "Share the recipe card"));
                } catch (Exception ignored) { }
            });
        }

        @JavascriptInterface public void print(String title, String html) { runOnUiThread(() -> printPage(title, html)); }

        @JavascriptInterface public void openUrl(String url) { if (url != null && url.matches("(?i)https?://.+")) runOnUiThread(() -> open(url)); }

        @JavascriptInterface public String notifAllowed() {
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return "false";
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            return nm == null || nm.areNotificationsEnabled() ? "true" : "false";
        }

        @JavascriptInterface public void askNotif() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, NOTIF);
            });
        }
    }
}
