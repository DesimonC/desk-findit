package com.deskapps.findit;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.text.InputFilter;
import android.text.InputType;
import android.util.Base64;
import android.view.Gravity;
import android.widget.*;
import com.google.android.play.core.integrity.IntegrityManagerFactory;
import com.google.android.play.core.integrity.StandardIntegrityManager.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

public final class HostAccessActivity extends Activity {
    private Button check;
    private TextView message;
    private EditText date;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        ScrollView scroll = new ScrollView(this);
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        int pad = Math.round(24 * getResources().getDisplayMetrics().density);
        box.setPadding(pad, pad*2, pad, pad);
        box.setGravity(Gravity.CENTER_HORIZONTAL);
        scroll.addView(box);
        setContentView(scroll);
        TextView title = new TextView(this);
        title.setText("Find It!  •  Host a game");
        title.setTextSize(25);
        box.addView(title);
        TextView info = new TextView(this);
        info.setText("Enter your date of birth to check hosting eligibility. Your date stays on this screen and is discarded after the check. Google Play checks the app and licence. Guests can join without entering a date.");
        info.setTextSize(17);
        info.setPadding(0,pad,0,pad);
        box.addView(info);
        date = new EditText(this);
        date.setHint("DDMMYYYY");
        date.setInputType(InputType.TYPE_CLASS_NUMBER);
        date.setFilters(new InputFilter[]{new InputFilter.LengthFilter(8)});
        date.setSaveEnabled(false);
        if (Build.VERSION.SDK_INT >= 26) date.setImportantForAutofill(android.view.View.IMPORTANT_FOR_AUTOFILL_NO);
        box.addView(date);
        check = new Button(this);
        check.setText("Continue as host");
        check.setOnClickListener(v -> verify());
        box.addView(check);
        Button guest = new Button(this);
        guest.setText("Join a game");
        guest.setOnClickListener(v -> openGame(null));
        box.addView(guest);
        message = new TextView(this);
        message.setAccessibilityLiveRegion(android.view.View.ACCESSIBILITY_LIVE_REGION_POLITE);
        box.addView(message);
    }

    private void openGame(String token) {
        if (isFinishing() || isDestroyed()) return;
        Uri.Builder url = Uri.parse("https://find-it2.netlify.app/").buildUpon();
        if (token != null) url.encodedFragment("playHost=" + Uri.encode(token));
        startActivity(new Intent(this, LauncherActivity.class).setAction(Intent.ACTION_VIEW).setData(url.build()));
        finish();
    }

    private void failed() {
        check.setEnabled(true);
        message.setText("Could not confirm Google Play access. Check your connection and Play installation or join as a guest.");
    }

    private void verify() {
        String digits = date.getText().toString();
        date.setText("");
        Calendar dob = new GregorianCalendar(Locale.UK);
        dob.clear();
        dob.setLenient(false);
        Calendar now = new GregorianCalendar(Locale.UK);
        try {
            if (!digits.matches("[0-9]{8}")) throw new IllegalArgumentException();
            dob.set(Integer.parseInt(digits.substring(4)), Integer.parseInt(digits.substring(2,4))-1,
                    Integer.parseInt(digits.substring(0,2)));
            if (dob.getTimeInMillis() > now.getTimeInMillis() || dob.get(Calendar.YEAR)<1900)
                throw new IllegalArgumentException();
        } catch (IllegalArgumentException invalid) {
            message.setText("Enter a valid date in DDMMYYYY format.");
            return;
        }
        now.add(Calendar.YEAR,-16);
        if (dob.after(now)) {
            check.setEnabled(false);
            message.setText("Please join an invited game with a parent or carer instead.");
            return;
        }
        check.setEnabled(false);
        message.setText("Checking Google Play…");
        try {
            String installer = Build.VERSION.SDK_INT >= 30
                ? getPackageManager().getInstallSourceInfo(getPackageName()).getInstallingPackageName()
                : getPackageManager().getInstallerPackageName(getPackageName());
            long project = Long.parseLong(getString(R.string.playProjectNumber));
            if (!"com.android.vending".equals(installer) || project <= 0) { failed(); return; }
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(
                "findit-host-16-v1".getBytes(StandardCharsets.UTF_8));
            String hash = Base64.encodeToString(digest, Base64.NO_WRAP | Base64.NO_PADDING | Base64.URL_SAFE);
            IntegrityManagerFactory.createStandard(getApplicationContext())
                .prepareIntegrityToken(PrepareIntegrityTokenRequest.builder().setCloudProjectNumber(project).build())
                .onSuccessTask(provider -> provider.request(StandardIntegrityTokenRequest.builder()
                    .setRequestHash(hash).build()))
                .addOnSuccessListener(result -> openGame(result.token()))
                .addOnFailureListener(error -> failed());
        } catch (Exception error) { failed(); }
    }
}
