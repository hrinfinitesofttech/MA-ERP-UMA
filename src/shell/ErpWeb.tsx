import React, { forwardRef, useCallback, useImperativeHandle, useRef } from 'react';
import { Alert, Linking } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { BRIDGE_SCRIPT } from './bridge';
import type { MenuModule } from './types';

/** The live web ERP. The app's own header, tabs and menu replace the web ones (see AppBridge.tsx in the web code). */
export const WEB_URL = 'https://umatechnofab.nirghos.com';
const OWN_HOSTS = ['umatechnofab.nirghos.com', 'fe-test-6.vercel.app', 'erpuma.pythonanywhere.com'];
const hostOf = (url: string) => (url.match(/^https?:\/\/([^/?#:]+)/i)?.[1] || '').toLowerCase();

/** The app's sign-in is handed to the web page, so nobody signs in twice. */
function sessionScript(access: string, refresh: string, user: any) {
  const data = JSON.stringify({ access, refresh, user });
  return `(function(){try{var d=${data};
  if(localStorage.getItem('uma_app_token')!==d.access){
    localStorage.setItem('access_token',d.access);
    if(d.refresh)localStorage.setItem('refresh_token',d.refresh);
    localStorage.setItem('UMA_ERP_currentUser',JSON.stringify(d.user));
    localStorage.setItem('uma_app_token',d.access);
  }}catch(e){}})();true;`;
}

async function saveFile(name: string, mime: string, data: string) {
  const file = new File(Paths.cache, name.replace(/[\\/:*?"<>|]+/g, '_'));
  file.create({ overwrite: true });
  file.write(data, { encoding: 'base64' });
  await Sharing.shareAsync(file.uri, { mimeType: mime || undefined, dialogTitle: name });
}

export interface ErpWebHandle {
  go: (href: string) => void;
  back: () => void;
  reload: () => void;
}

interface Props {
  access: string;
  refresh: string;
  user: any;
  onMenu: (m: MenuModule[]) => void;
  onRoute: (path: string) => void;
  onBackState: (canGoBack: boolean) => void;
  onFailed: () => void;
}

export const ErpWeb = forwardRef<ErpWebHandle, Props>(function ErpWeb({ access, refresh, user, onMenu, onRoute, onBackState, onFailed }, ref) {
  const web = useRef<WebView<object>>(null);

  useImperativeHandle(ref, () => ({
    // the page is opened inside the running site (no reload); before the site is up, the address is loaded
    go: (href) => web.current?.injectJavaScript(
      `(function(){var h=${JSON.stringify(href)};if(window.__umaGo){window.__umaGo(h)}else{location.href=h}})();true;`
    ),
    back: () => web.current?.goBack(),
    reload: () => web.current?.reload(),
  }), []);

  const onMessage = useCallback(async (event: WebViewMessageEvent) => {
    if (!OWN_HOSTS.includes(hostOf(event.nativeEvent.url))) return;
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'menu' && Array.isArray(msg.modules)) onMenu(msg.modules);
      else if (msg.type === 'route') onRoute(String(msg.path || '/'));
      else if (msg.type === 'file') await saveFile(String(msg.name), String(msg.mime || ''), String(msg.data));
      else if (msg.type === 'print') await Print.printAsync({ html: String(msg.html) });
      else if (msg.type === 'error') Alert.alert('UMA ERP', String(msg.text));
    } catch (e: any) {
      if (!/print|cancel|did not complete/i.test(String(e?.message))) Alert.alert('UMA ERP', 'This could not be completed.');
    }
  }, [onMenu, onRoute]);

  return (
    <WebView<object>
      ref={web}
      source={{ uri: WEB_URL + '/' }}
      style={{ flex: 1, backgroundColor: '#F4F6FB' }}
      applicationNameForUserAgent="UMAERPShell"
      injectedJavaScriptBeforeContentLoaded={sessionScript(access, refresh, user) + BRIDGE_SCRIPT}
      onMessage={onMessage}
      originWhitelist={['*']}
      onShouldStartLoadWithRequest={({ url }) => {
        if (/^(about|blob|data):/i.test(url) || OWN_HOSTS.includes(hostOf(url))) return true;
        Linking.openURL(url).catch(() => Alert.alert('UMA ERP', 'No app on this phone can open that link.'));
        return false;
      }}
      onNavigationStateChange={(st) => onBackState(st.canGoBack)}
      setSupportMultipleWindows={false}
      domStorageEnabled
      javaScriptEnabled
      allowFileAccess
      textZoom={100}
      overScrollMode="never"
      onError={onFailed}
      onRenderProcessGone={() => web.current?.reload()}
    />
  );
});
