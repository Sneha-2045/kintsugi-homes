package com.rylestate.app;

import android.content.Intent;
import android.net.Uri;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (!Intent.ACTION_VIEW.equals(intent.getAction()) || getBridge() == null) return;
        Uri uri = intent.getData();
        if (uri == null || !"https".equals(uri.getScheme()) || !"www.rylestate.com".equals(uri.getHost())) return;
        String path = uri.getEncodedPath();
        if (path == null || !(path.startsWith("/property/") || path.startsWith("/properties/"))) return;
        String query = uri.getEncodedQuery();
        String localUrl = Uri.parse(getBridge().getAppUrl()).buildUpon()
            .encodedPath(path).encodedQuery(query).build().toString();
        getBridge().getWebView().loadUrl(localUrl);
    }
}
