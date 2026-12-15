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
 *  Only reachable by an app this one hands the link to (grantUriPermissions), and only that one file. */
public class Shots extends ContentProvider {
    @Override public boolean onCreate() { return true; }

    private File file() {
        File d = new File(getContext().getCacheDir(), "cam");
        if (!d.exists()) d.mkdirs();
        return new File(d, "shot.jpg");
    }

    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        if (!"shot.jpg".equals(uri.getLastPathSegment())) throw new FileNotFoundException("only the shot");
        return ParcelFileDescriptor.open(file(), ParcelFileDescriptor.parseMode(mode));
    }

    @Override public String getType(Uri uri) { return "image/jpeg"; }

    @Override public Cursor query(Uri uri, String[] p, String s, String[] a, String o) {
        MatrixCursor c = new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
        File f = file();
        c.addRow(new Object[]{"shot.jpg", f.exists() ? f.length() : 0L});
        return c;
    }

    @Override public Uri insert(Uri uri, ContentValues v) { return null; }

    @Override public int delete(Uri uri, String s, String[] a) { return 0; }

    @Override public int update(Uri uri, ContentValues v, String s, String[] a) { return 0; }
}
