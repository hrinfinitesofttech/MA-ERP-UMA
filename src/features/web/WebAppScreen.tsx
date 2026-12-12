import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { BRIDGE_SCRIPT } from './bridge';

/** The live web ERP: the app shows exactly the same pages, so a web change reaches the phone with no new APK. */
export const WEB_URL = 'https://umatechnofab.nirghos.com';
/** Pages of these hosts stay inside the app (the second one serves the design files). */
const OWN_HOSTS = ['umatechnofab.nirghos.com', 'fe-test-6.vercel.app', 'erpuma.pythonanywhere.com'];
const BRAND = '#0B67C9';

const hostOf = (url: string) => (url.match(/^https?:\/\/([^/?#:]+)/i)?.[1] || '').toLowerCase();

async function handleFile(name: string, mime: string, data: string) {
  const file = new File(Paths.cache, name.replace(/[\\/:*?"<>|]+/g, '_'));
  file.create({ overwrite: true });
  file.write(data, { encoding: 'base64' });
  await Sharing.shareAsync(file.uri, { mimeType: mime || undefined, dialogTitle: name });
}

export function WebAppScreen() {
  const web = useRef<WebView<object>>(null);
  const canGoBack = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!canGoBack.current) return false;
      web.current?.goBack();
      return true;
    });
    return () => sub.remove();
  }, []);

  const onMessage = useCallback(async (event: WebViewMessageEvent) => {
    // only our own pages may ask the app to save or print
    if (!OWN_HOSTS.includes(hostOf(event.nativeEvent.url))) return;
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'file') await handleFile(String(msg.name), String(msg.mime || ''), String(msg.data));
      else if (msg.type === 'print') await Print.printAsync({ html: String(msg.html) });
      else if (msg.type === 'error') Alert.alert('UMA ERP', String(msg.text));
    } catch (e: any) {
      // closing the print dialog is reported as an error by Android: nothing to tell the user
      if (!/print|cancel|did not complete/i.test(String(e?.message))) Alert.alert('UMA ERP', 'This could not be completed.');
    }
  }, []);

  const loader = (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={BRAND} />
    </View>
  );

  if (failed) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>No connection</Text>
        <Text style={styles.hint}>Check the internet on this phone and try again.</Text>
        <TouchableOpacity style={styles.button} onPress={() => setFailed(false)}>
          <Text style={styles.buttonText}>Try again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <WebView<object>
      ref={web}
      source={{ uri: WEB_URL }}
      style={styles.web}
      applicationNameForUserAgent="UMAERPApp"
      injectedJavaScriptBeforeContentLoaded={BRIDGE_SCRIPT}
      onMessage={onMessage}
      originWhitelist={['*']}
      onShouldStartLoadWithRequest={({ url }) => {
        if (/^(about|blob|data):/i.test(url) || OWN_HOSTS.includes(hostOf(url))) return true;
        // phone, mail, WhatsApp and outside sites open in their own app
        Linking.openURL(url).catch(() => Alert.alert('UMA ERP', 'No app on this phone can open that link.'));
        return false;
      }}
      onNavigationStateChange={(state) => { canGoBack.current = state.canGoBack; }}
      setSupportMultipleWindows={false}
      domStorageEnabled
      javaScriptEnabled
      allowFileAccess
      textZoom={100}
      startInLoadingState
      renderLoading={() => loader}
      onError={() => setFailed(true)}
      onRenderProcessGone={() => web.current?.reload()}
    />
  );
}

const styles = StyleSheet.create({
  web: { flex: 1, backgroundColor: '#FFFFFF' },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', padding: 24 },
  title: { fontSize: 18, fontWeight: '700', color: '#14202B' },
  hint: { marginTop: 6, color: '#44536A', textAlign: 'center' },
  button: { marginTop: 16, backgroundColor: BRAND, borderRadius: 10, paddingHorizontal: 24, paddingVertical: 12 },
  buttonText: { color: '#FFFFFF', fontWeight: '700' },
});
