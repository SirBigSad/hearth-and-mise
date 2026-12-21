package com.sirbigsad.hearth;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.util.Base64;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Calendar;

/** Notifications planned by the page while the app is closed.
 *  1. Reminders: the page sends [{id, at, title, text}] (thaw tonight, dinner time); each gets an alarm and a notification.
 *  2. Price watch: the page sends its Kroger codes, store and the watched products; once a day the phone asks Kroger
 *     for their prices and tells you when one is on sale (once per sale price).
 *  Both are put back after the phone restarts. */
public class Reminders extends BroadcastReceiver {
    static final String PREFS = "reminders", CH_PLAN = "plan", CH_SALE = "sales";
    static final String FIRE = "com.sirbigsad.hearth.REMIND", WATCH = "com.sirbigsad.hearth.WATCH";

    static void channels(Context c) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        NotificationChannel p = new NotificationChannel(CH_PLAN, "Meal reminders", NotificationManager.IMPORTANCE_DEFAULT);
        p.setDescription("Thaw reminders and when to start dinner");
        nm.createNotificationChannel(p);
        NotificationChannel s = new NotificationChannel(CH_SALE, "Sales you watch", NotificationManager.IMPORTANCE_DEFAULT);
        s.setDescription("When a food you watch is on sale at your Kroger store");
        nm.createNotificationChannel(s);
    }

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    // ---------- reminders ----------
    static void setPlan(Context c, String json) {
        SharedPreferences sp = prefs(c);
        JSONArray old = arr(sp.getString("plan", "[]"));
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        for (int i = 0; i < old.length(); i++) { JSONObject r = old.optJSONObject(i); if (r != null && am != null) am.cancel(fire(c, r)); }
        sp.edit().putString("plan", json == null ? "[]" : json).apply();
        schedulePlan(c);
    }
    static void schedulePlan(Context c) {
        JSONArray a = arr(prefs(c).getString("plan", "[]"));
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        long now = System.currentTimeMillis();
        for (int i = 0; i < a.length(); i++) {
            JSONObject r = a.optJSONObject(i);
            if (r == null || r.optLong("at") <= now) continue;
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, r.optLong("at"), fire(c, r));
        }
    }
    private static PendingIntent fire(Context c, JSONObject r) {
        Intent i = new Intent(c, Reminders.class).setAction(FIRE).putExtra("id", r.optString("id")).putExtra("title", r.optString("title")).putExtra("text", r.optString("text"));
        return PendingIntent.getBroadcast(c, Timers.idOf("r" + r.optString("id")), i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    // ---------- price watch ----------
    static void setWatch(Context c, String json) {
        JSONObject o = obj(json);
        prefs(c).edit().putString("watch", o.toString()).apply();
        scheduleWatch(c);
    }
    static void scheduleWatch(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent i = new Intent(c, Reminders.class).setAction(WATCH);
        PendingIntent pi = PendingIntent.getBroadcast(c, 7711, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.cancel(pi);
        JSONArray items = obj(prefs(c).getString("watch", "{}")).optJSONArray("items");
        if (items == null || items.length() == 0) return;
        Calendar at = Calendar.getInstance();
        at.set(Calendar.HOUR_OF_DAY, 10); at.set(Calendar.MINUTE, 15); at.set(Calendar.SECOND, 0);
        if (at.getTimeInMillis() < System.currentTimeMillis() + 60000) at.add(Calendar.DAY_OF_YEAR, 1);
        am.setInexactRepeating(AlarmManager.RTC_WAKEUP, at.getTimeInMillis(), AlarmManager.INTERVAL_DAY, pi);
    }
    private static void checkSales(Context c) {
        JSONObject w = obj(prefs(c).getString("watch", "{}"));
        JSONArray items = w.optJSONArray("items");
        String id = w.optString("id"), secret = w.optString("secret"), loc = w.optString("loc");
        if (items == null || items.length() == 0 || id.isEmpty() || secret.isEmpty() || loc.isEmpty()) return;
        try {
            String token = obj(http("POST", "https://api.kroger.com/v1/connect/oauth2/token", "Basic " + Base64.encodeToString((id.trim() + ":" + secret.trim()).getBytes(StandardCharsets.UTF_8), Base64.NO_WRAP),
                    "application/x-www-form-urlencoded", "grant_type=client_credentials&scope=product.compact")).optString("access_token");
            if (token.isEmpty()) return;
            StringBuilder ids = new StringBuilder();
            for (int i = 0; i < items.length() && i < 50; i++) { if (i > 0) ids.append(','); ids.append(items.optJSONObject(i).optString("upc")); }
            JSONArray data = obj(http("GET", "https://api.kroger.com/v1/products?filter.productId=" + URLEncoder.encode(ids.toString(), "UTF-8") + "&filter.locationId=" + URLEncoder.encode(loc, "UTF-8"),
                    "Bearer " + token, null, null)).optJSONArray("data");
            if (data == null) return;
            SharedPreferences sp = prefs(c);
            String told = sp.getString("told", "");
            StringBuilder now = new StringBuilder();
            for (int i = 0; i < data.length(); i++) {
                JSONObject p = data.optJSONObject(i);
                JSONArray its = p == null ? null : p.optJSONArray("items");
                JSONObject pr = its != null && its.length() > 0 ? its.optJSONObject(0).optJSONObject("price") : null;
                if (pr == null) continue;
                double reg = pr.optDouble("regular", 0), promo = pr.optDouble("promo", 0);
                String upc = p.optString("productId"), key = upc + "@" + promo;
                if (promo > 0 && reg > 0 && promo < reg) {
                    now.append(key).append(';');
                    if (!told.contains(key + ";")) notify(c, Timers.idOf("sale" + upc), CH_SALE, nameOf(items, upc) + " is on sale",
                            String.format(java.util.Locale.US, "$%.2f, was $%.2f at %s", promo, reg, w.optString("store", "your Kroger").split(",")[0]));
                }
            }
            sp.edit().putString("told", now.toString()).apply();
        } catch (Throwable ignored) { }
    }
    private static String nameOf(JSONArray items, String upc) {
        for (int i = 0; i < items.length(); i++) { JSONObject o = items.optJSONObject(i); if (o != null && upc.equals(o.optString("upc"))) { String n = o.optString("name"); return n.isEmpty() ? "Something you watch" : n.substring(0, 1).toUpperCase() + n.substring(1); } }
        return "Something you watch";
    }
    private static String http(String method, String url, String auth, String type, String body) throws Exception {
        HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
        h.setConnectTimeout(15000); h.setReadTimeout(20000); h.setRequestMethod(method);
        h.setRequestProperty("Accept", "application/json");
        h.setRequestProperty("Authorization", auth);
        if (body != null) {
            h.setRequestProperty("Content-Type", type);
            h.setDoOutput(true);
            try (OutputStream out = h.getOutputStream()) { out.write(body.getBytes(StandardCharsets.UTF_8)); }
        }
        int code = h.getResponseCode();
        if (code >= 300) { h.disconnect(); return "{}"; }
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        try (InputStream in = h.getInputStream()) { byte[] buf = new byte[8192]; int n; while ((n = in.read(buf)) > 0 && b.size() < 4 * 1024 * 1024) b.write(buf, 0, n); }
        h.disconnect();
        return new String(b.toByteArray(), StandardCharsets.UTF_8);
    }

    // ---------- shared ----------
    static void notify(Context c, int id, String channel, String title, String text) {
        channels(c);
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, id, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification n = new Notification.Builder(c, channel).setSmallIcon(R.drawable.ic_note).setContentTitle(title).setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text)).setContentIntent(pi).setAutoCancel(true).build();
        try { nm.notify(id, n); } catch (SecurityException ignored) { }
    }
    static JSONArray arr(String s) { try { return new JSONArray(s); } catch (Exception e) { return new JSONArray(); } }
    static JSONObject obj(String s) { try { return new JSONObject(s); } catch (Exception e) { return new JSONObject(); } }

    @Override public void onReceive(Context c, Intent in) {
        String a = in.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) { channels(c); schedulePlan(c); scheduleWatch(c); return; }
        if (FIRE.equals(a)) { notify(c, Timers.idOf("r" + in.getStringExtra("id")), CH_PLAN, in.getStringExtra("title"), in.getStringExtra("text")); return; }
        if (WATCH.equals(a)) {
            PendingResult r = goAsync();
            new Thread(() -> { try { checkSales(c); } finally { r.finish(); } }).start();
        }
    }
}
