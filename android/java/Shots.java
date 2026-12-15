package com.sirbigsad.hearth;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;

/** The one place the camera app may write a photo to: cache/cam/shot.jpg, offered as content://<package>.shots/shot.jpg.
 *  Also the recipe card picture being shared, cache/cam/card.png. Only reachable by an app this one hands the link to
 *  (grantUriPermissions), and only those two files. */
public class Shots extends ContentProvider {
    @Override public boolean onCreate() { return true; }

    private static String name(Uri uri) { return "card.png".equals(uri.getLastPathSegment()) ? "card.png" : "shot.jpg"; }

    private File file(String name) {
        File d = new File(getContext().getCacheDir(), "cam");
        if (!d.exists()) d.mkdirs();
        return new File(d, name);
    }

    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        String seg = uri.getLastPathSegment();
        if ("card.png".equals(seg)) return ParcelFileDescriptor.open(file("card.png"), ParcelFileDescriptor.MODE_READ_ONLY);
        if (!"shot.jpg".equals(seg)) throw new FileNotFoundException("only the shot or the card");
        return ParcelFileDescriptor.open(file("shot.jpg"), ParcelFileDescriptor.parseMode(mode));
    }

    @Override public String getType(Uri uri) { return "card.png".equals(uri.getLastPathSegment()) ? "image/png" : "image/jpeg"; }

    @Override public Cursor query(Uri uri, String[] p, String s, String[] a, String o) {
        MatrixCursor c = new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
        String n = name(uri);
        File f = file(n);
        c.addRow(new Object[]{n, f.exists() ? f.length() : 0L});
        return c;
    }

    @Override public Uri insert(Uri uri, ContentValues v) { return null; }

    @Override public int delete(Uri uri, String s, String[] a) { return 0; }

    @Override public int update(Uri uri, ContentValues v, String s, String[] a) { return 0; }
}
