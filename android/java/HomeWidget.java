package com.sirbigsad.hearth;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * The home screen widget. The app sends what to show (Native.widget) as JSON when it goes to the background and
 * whenever timers change; this draws it. Taps open the app on the plan, the grocery list or the timers.
 */
public class HomeWidget extends AppWidgetProvider {
    static final String PREFS = "widget";
    static final String OPEN = "hm_open";

    /** Keep what the app sent and redraw every widget. */
    static void set(Context c, String json) {
        c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("data", json == null ? "" : json).apply();
        refresh(c);
    }

    static void refresh(Context c) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            int[] ids = m.getAppWidgetIds(new ComponentName(c, HomeWidget.class));
            if (ids != null && ids.length > 0) draw(c, m, ids);
        } catch (Throwable e) { /* no widgets, or the launcher said no: nothing to do */ }
    }

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { draw(c, m, ids); }

    private static PendingIntent open(Context c, String what, int code) {
        Intent i = new Intent(c, MainActivity.class).putExtra(OPEN, what)
            .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(c, 7100 + code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void draw(Context c, AppWidgetManager m, int[] ids) {
        JSONObject d;
        try { d = new JSONObject(c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("data", "{}")); }
        catch (Throwable e) { d = new JSONObject(); }
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        String title = d.optString("tonight", "");
        v.setTextViewText(R.id.w_title, title.isEmpty() ? "Hearth & Mise" : title);
        v.setTextViewText(R.id.w_sub, title.isEmpty() ? "Open the app once to fill this in" : d.optString("sub", ""));
        int n = d.optInt("groc", 0);
        v.setTextViewText(R.id.w_groc, n > 0 ? n + " to buy" : "List");

        // The first running timer, counting down on its own.
        JSONArray ts = d.optJSONArray("timers");
        JSONObject t = null;
        long now = System.currentTimeMillis();
        if (ts != null) for (int i = 0; i < ts.length() && t == null; i++) {
            JSONObject x = ts.optJSONObject(i);
            if (x != null && (x.has("left") || x.optLong("end") > now)) t = x;
        }
        if (t != null) {
            v.setViewVisibility(R.id.w_timer, View.VISIBLE);
            boolean paused = t.has("left");
            long left = paused ? t.optLong("left") : t.optLong("end") - now;
            v.setChronometer(R.id.w_clock, SystemClock.elapsedRealtime() + left, null, !paused);
            v.setChronometerCountDown(R.id.w_clock, true);
            int more = ts.length() - 1;
            v.setTextViewText(R.id.w_tlabel, t.optString("label") + (paused ? " (paused)" : "") + (more > 0 ? "  +" + more : ""));
        } else v.setViewVisibility(R.id.w_timer, View.GONE);

        String left = d.optString("left", "");
        v.setViewVisibility(R.id.w_left, left.isEmpty() ? View.GONE : View.VISIBLE);
        v.setTextViewText(R.id.w_left, left);

        v.setOnClickPendingIntent(R.id.w_root, open(c, "plan", 1));
        v.setOnClickPendingIntent(R.id.w_groc, open(c, "groc", 2));
        v.setOnClickPendingIntent(R.id.w_timer, open(c, "timers", 3));
        m.updateAppWidget(ids, v);
    }
}
