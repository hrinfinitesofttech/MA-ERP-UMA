import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, AppState, BackHandler, Dimensions, Easing, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Bell, CheckCheck, House, LayoutGrid, RotateCw, User, WifiOff } from 'lucide-react-native';
import { useSession } from './session';
import { shellApi } from './api';
import { lookOf } from './icons';
import { useBottomInset } from './insets';
import { ErpWeb, ErpWebHandle } from './ErpWeb';
import { Badge, Button, Tap } from './ui';
import { C } from './theme';
import { HomeTab } from './tabs/HomeTab';
import { ModulesTab } from './tabs/ModulesTab';
import { ApprovalsTab } from './tabs/ApprovalsTab';
import { AlertsTab } from './tabs/AlertsTab';
import { ProfileTab } from './tabs/ProfileTab';
import type { MenuModule, OpenPage } from './types';

type TabId = 'home' | 'modules' | 'approvals' | 'alerts' | 'profile';
const TABS: { id: TabId; label: string; Icon: any }[] = [
  { id: 'home', label: 'Home', Icon: House },
  { id: 'modules', label: 'Modules', Icon: LayoutGrid },
  { id: 'approvals', label: 'Approvals', Icon: CheckCheck },
  { id: 'alerts', label: 'Alerts', Icon: Bell },
  { id: 'profile', label: 'Profile', Icon: User },
];

const WIDTH = Dimensions.get('window').width;
const pathOf = (href: string) => href.split(/[?#]/)[0];

export function MainScreen() {
  const { user, tokens, menu, setMenu, remember, logout } = useSession();
  const insets = useSafeAreaInsets();
  const bottom = useBottomInset();
  const [tab, setTab] = useState<TabId>('home');
  const [focusModule, setFocusModule] = useState<string | null>(null);

  // ── counts and lists shown in the tabs ──
  const [approvals, setApprovals] = useState<any[] | null>(null);
  const [alerts, setAlerts] = useState<any[] | null>(null);
  const loadApprovals = useCallback(async () => {
    try { setApprovals((await shellApi.approvals()).items || []); } catch { setApprovals((a) => a || []); }
  }, []);
  const loadAlerts = useCallback(async () => {
    try { setAlerts((await shellApi.notifications()).slice(0, 100)); } catch { setAlerts((a) => a || []); }
  }, []);
  useEffect(() => {
    const all = () => { loadApprovals(); loadAlerts(); };
    all();
    const timer = setInterval(all, 60000);
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') all(); });
    return () => { clearInterval(timer); sub.remove(); };
  }, [loadApprovals, loadAlerts]);
  const unread = (alerts || []).filter((n) => !(n.isRead ?? n.is_read)).length;

  // ── the ERP page layer ──
  const web = useRef<ErpWebHandle>(null);
  const [slide] = useState(() => new Animated.Value(WIDTH));
  const [page, setPage] = useState<OpenPage | null>(null);
  const [pageOpen, setPageOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const route = useRef('');
  const target = useRef('');
  const webReady = useRef(false);
  const pending = useRef<string | null>(null);
  const canGoBack = useRef(false);
  const loadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopLoading = useCallback((after = 0) => {
    if (loadTimer.current) clearTimeout(loadTimer.current);
    loadTimer.current = setTimeout(() => setLoading(false), after);
  }, []);

  const openPage = useCallback((p: OpenPage) => {
    setPage(p);
    setPageOpen(true);
    remember(p);
    target.current = pathOf(p.href);
    if (route.current !== target.current) {
      setLoading(true);
      stopLoading(15000); // never spin for ever
    }
    if (webReady.current) web.current?.go(p.href);
    else pending.current = p.href;
    Animated.timing(slide, { toValue: 0, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [remember, slide, stopLoading]);

  const closePage = useCallback(() => {
    Animated.timing(slide, { toValue: WIDTH, duration: 220, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(() => setPageOpen(false));
  }, [slide]);

  const onRoute = useCallback((path: string) => {
    route.current = path;
    if (path === '/login') {
      Alert.alert('Signed out', 'Your session has ended. Please sign in again.');
      logout();
      return;
    }
    if (!webReady.current) {
      webReady.current = true;
      if (pending.current) {
        const href = pending.current;
        pending.current = null;
        if (pathOf(href) !== path) web.current?.go(href);
        else stopLoading(600);
      }
      return;
    }
    if (path === target.current) stopLoading(500);
    else if (target.current && path !== target.current) {
      // a link inside the page went somewhere else: follow it
      target.current = path;
      stopLoading(500);
    }
  }, [logout, stopLoading]);

  const onMenu = useCallback((m: MenuModule[]) => setMenu(m), [setMenu]);

  // ── Android back button ──
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (pageOpen) {
        if (page && route.current !== pathOf(page.href) && canGoBack.current) web.current?.back();
        else closePage();
        return true;
      }
      if (tab !== 'home') {
        setTab('home');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [pageOpen, page, tab, closePage]);

  const goTab = (t: string) => setTab(t as TabId);
  const openModule = (id: string) => { setFocusModule(id); setTab('modules'); };
  const look = lookOf(page?.module || '');
  const moduleName = menu?.find((m) => m.id === page?.module)?.name;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style={pageOpen || tab === 'modules' || tab === 'approvals' || tab === 'alerts' ? 'dark' : 'light'} />

      <View style={{ flex: 1 }}>
        {tab === 'home' && <HomeTab approvals={approvals?.length || 0} unread={unread} openPage={openPage} goTab={goTab} openModule={openModule} />}
        {tab === 'modules' && <ModulesTab openPage={openPage} focusModule={focusModule} />}
        {tab === 'approvals' && <ApprovalsTab items={approvals} reload={loadApprovals} />}
        {tab === 'alerts' && <AlertsTab items={alerts} reload={loadAlerts} openPage={openPage} />}
        {tab === 'profile' && <ProfileTab openPage={openPage} />}
      </View>

      <View style={[st.tabbar, { paddingBottom: Math.max(bottom, 8) }]}>
        {TABS.map((t) => {
          const on = tab === t.id;
          const count = t.id === 'approvals' ? approvals?.length || 0 : t.id === 'alerts' ? unread : 0;
          return (
            <Tap key={t.id} onPress={() => setTab(t.id)} style={st.tabItem}>
              <View style={[st.tabIcon, on && st.tabIconOn]}>
                <t.Icon size={21} color={on ? C.navy : '#8B97AA'} strokeWidth={on ? 2.4 : 2} />
                <Badge count={count} />
              </View>
              <Text style={[st.tabText, on && st.tabTextOn]}>{t.label}</Text>
            </Tap>
          );
        })}
      </View>

      {/* the ERP pages: always loaded (so opening a page is quick), slid off screen when not in use */}
      <Animated.View
        style={[StyleSheet.absoluteFill, st.layer, { transform: [{ translateX: slide }] }]}
        pointerEvents={pageOpen ? 'auto' : 'none'}
      >
        <View style={[st.pageHead, { paddingTop: insets.top + 6 }]}>
          <Tap onPress={closePage} style={st.headBtn} hitSlop={8}>
            <ArrowLeft size={22} color={C.ink} />
          </Tap>
          <View style={[st.headIcon, { backgroundColor: look.color + '18' }]}><look.Icon size={17} color={look.color} /></View>
          <View style={{ flex: 1 }}>
            <Text style={st.headTitle} numberOfLines={1}>{page?.label || ''}</Text>
            {moduleName ? <Text style={st.headSub} numberOfLines={1}>{moduleName}</Text> : null}
          </View>
          <Tap onPress={() => { setFailed(false); setLoading(true); stopLoading(8000); web.current?.reload(); }} style={st.headBtn} hitSlop={8}>
            <RotateCw size={19} color={C.text} />
          </Tap>
        </View>
        <View style={{ flex: 1, paddingBottom: bottom }}>
          {tokens.access && (
            <ErpWeb
              ref={web}
              key={user?.username}
              access={tokens.access}
              refresh={tokens.refresh || ''}
              user={user}
              onMenu={onMenu}
              onRoute={onRoute}
              onBackState={(b) => { canGoBack.current = b; }}
              onFailed={() => setFailed(true)}
            />
          )}
          {loading && !failed && (
            <View style={st.cover}>
              <ActivityIndicator size="large" color={C.navy} />
              <Text style={st.coverText}>Opening {page?.label}…</Text>
            </View>
          )}
          {failed && (
            <View style={st.cover}>
              <WifiOff size={40} color={C.muted} />
              <Text style={[st.coverText, { fontSize: 17, fontWeight: '700', color: C.ink }]}>No connection</Text>
              <Text style={st.coverText}>Check the internet on this phone and try again.</Text>
              <Button title="Try again" onPress={() => { setFailed(false); web.current?.reload(); }} style={{ marginTop: 18, paddingHorizontal: 30 }} />
            </View>
          )}
        </View>
      </Animated.View>
    </View>
  );
}

const st = StyleSheet.create({
  tabbar: { flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.line, paddingTop: 7, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, elevation: 12 },
  tabItem: { flex: 1, alignItems: 'center' },
  tabIcon: { width: 54, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  tabIconOn: { backgroundColor: C.soft },
  tabText: { fontSize: 11, color: '#8B97AA', fontWeight: '600', marginTop: 3 },
  tabTextOn: { color: C.navy, fontWeight: '800' },
  layer: { backgroundColor: C.bg, elevation: 20 },
  pageHead: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', paddingHorizontal: 10, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: C.line },
  headBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  headIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  headTitle: { fontSize: 16.5, fontWeight: '800', color: C.ink },
  headSub: { fontSize: 12, color: C.muted, marginTop: 1 },
  cover: { ...StyleSheet.absoluteFill, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', padding: 30 },
  coverText: { color: C.muted, marginTop: 12, fontSize: 13.5, textAlign: 'center' },
});
