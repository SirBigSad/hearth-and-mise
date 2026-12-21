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
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

/** Kitchen timers outside the app. The page sends the running timers ([{id, label, end}]); this keeps them, sets an
 *  alarm for each end, shows them counting down in notifications while the app is in the background, and rings with
 *  the alarm sound when one ends and the app is not on screen. Also puts the alarms back after the phone restarts. */
public class Timers extends BroadcastReceiver {
    static final String RUNNING = "running", DONE = "done", PREFS = "timers";
    static final String RING = "com.sirbigsad.hearth.RING", STOP = "com.sirbigsad.hearth.STOP";

    static void channels(Context c) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        NotificationChannel run = new NotificationChannel(RUNNING, "Running timers", NotificationManager.IMPORTANCE_LOW);
        run.setDescription("Timers counting down while you are away from the app");
        run.setSound(null, null);
        run.setShowBadge(false);
        nm.createNotificationChannel(run);
        NotificationChannel done = new NotificationChannel(DONE, "Timer done", NotificationManager.IMPORTANCE_HIGH);
        done.setDescription("Rings when a kitchen timer ends");
        Uri alarm = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
        if (alarm == null) alarm = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
        done.setSound(alarm, new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
        done.enableVibration(true);
        done.setVibrationPattern(new long[]{0, 500, 250, 500, 250, 500});
        done.setBypassDnd(false);
        nm.createNotificationChannel(done);
    }

    static JSONArray list(Context c) {
        try { return new JSONArray(c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("list", "[]")); } catch (Exception e) { return new JSONArray(); }
    }

    static int idOf(String id) { return (id == null ? 0 : id.hashCode() & 0x3fffffff) | 1; }

    private static PendingIntent ringIntent(Context c, JSONObject t) {
        Intent i = new Intent(c, Timers.class).setAction(RING)
                .putExtra("id", t.optString("id")).putExtra("label", t.optString("label"));
        return PendingIntent.getBroadcast(c, idOf(t.optString("id")), i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static PendingIntent openApp(Context c, int code) {
        Intent i = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(c, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** The page's new list of running timers. Old alarms are cleared and the new ones set. */
    static synchronized void set(Context c, String json) {
        JSONArray old = list(c), now;
        try { now = new JSONArray(json == null ? "[]" : json); } catch (Exception e) { now = new JSONArray(); }
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        for (int i = 0; i < old.length(); i++) {
            JSONObject t = old.optJSONObject(i);
            if (t != null && am != null) am.cancel(ringIntent(c, t));
        }
        c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("list", now.toString()).apply();
        schedule(c);
        if (!MainActivity.front) showRunning(c); else hideAll(c);
    }

    static void schedule(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        JSONArray l = list(c);
        long now = System.currentTimeMillis();
        for (int i = 0; i < l.length(); i++) {
            JSONObject t = l.optJSONObject(i);
            if (t == null) continue;
            long end = Math.max(now + 500, t.optLong("end"));
            PendingIntent pi = ringIntent(c, t);
            try {
                if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, end, pi);
                else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, end, pi);
            } catch (SecurityException e) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, end, pi);
            }
        }
    }

    /** One quiet notification per running timer, counting down on its own. */
    static void showRunning(Context c) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        JSONArray l = list(c);
        long now = System.currentTimeMillis();
        for (int i = 0; i < l.length(); i++) {
            JSONObject t = l.optJSONObject(i);
            if (t == null || t.optLong("end") <= now) continue;
            Notification n = new Notification.Builder(c, RUNNING)
                    .setSmallIcon(R.drawable.ic_note)
                    .setContentTitle(t.optString("label", "Timer"))
                    .setContentText("Counting down")
                    .setWhen(t.optLong("end"))
                    .setShowWhen(true)
                    .setUsesChronometer(true)
                    .setChronometerCountDown(true)
                    .setOngoing(true)
                    .setOnlyAlertOnce(true)
                    .setCategory(Notification.CATEGORY_PROGRESS)
                    .setContentIntent(openApp(c, idOf(t.optString("id"))))
                    .build();
            try { nm.notify(idOf(t.optString("id")), n); } catch (SecurityException ignored) { }
        }
    }

    /** Back in the app: it shows and rings the timers itself. */
    static void hideAll(Context c) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancelAll();
    }

    @Override public void onReceive(Context c, Intent in) {
        String a = in.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) { channels(c); schedule(c); return; }
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (STOP.equals(a)) { if (nm != null) nm.cancel(in.getIntExtra("n", 0)); return; }
        if (!RING.equals(a)) return;
        String id = in.getStringExtra("id"), label = in.getStringExtra("label");
        // This timer is over: forget it, so a restart doesn't set it again.
        synchronized (Timers.class) {
            JSONArray l = list(c), keep = new JSONArray();
            for (int i = 0; i < l.length(); i++) { JSONObject t = l.optJSONObject(i); if (t != null && !t.optString("id").equals(id)) keep.put(t); }
            c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("list", keep.toString()).apply();
        }
        HomeWidget.refresh(c);
        if (nm == null) return;
        int n = idOf(id);
        nm.cancel(n);
        if (MainActivity.front) return;
        channels(c);
        Intent stop = new Intent(c, Timers.class).setAction(STOP).putExtra("n", n + 1);
        PendingIntent stopPi = PendingIntent.getBroadcast(c, n + 1, stop, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification note = new Notification.Builder(c, DONE)
                .setSmallIcon(R.drawable.ic_note)
                .setContentTitle("Time's up")
                .setContentText(label == null || label.isEmpty() ? "Your timer is done" : label)
                .setCategory(Notification.CATEGORY_ALARM)
                .setAutoCancel(true)
                .setContentIntent(openApp(c, n + 1))
                .addAction(new Notification.Action.Builder((android.graphics.drawable.Icon) null, "Stop", stopPi).build())
                .build();
        // Rings until it is tapped, stopped or swiped away.
        note.flags |= Notification.FLAG_INSISTENT;
        try { nm.notify(n + 1, note); } catch (SecurityException ignored) { }
    }
}
