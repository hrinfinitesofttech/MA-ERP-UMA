import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '../api/auth';
import { getStoredTokens } from '../api/client';
import { shellApi } from './api';
import type { MenuModule, OpenPage } from './types';

const MENU_KEY = 'UMA_SHELL_MENU';
const RECENT_KEY = 'UMA_SHELL_RECENT';

interface Session {
  ready: boolean;
  user: any | null;
  tokens: { access: string | null; refresh: string | null };
  menu: MenuModule[] | null;
  recent: OpenPage[];
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setMenu: (m: MenuModule[]) => void;
  remember: (p: OpenPage) => void;
  refreshTokens: () => Promise<void>;
}

const Ctx = createContext<Session | null>(null);
export const useSession = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error('useSession outside SessionProvider');
  return s;
};

export const isAdmin = (u: any) => {
  const t = String(u?.roleType || u?.role_type || '').toLowerCase();
  return Boolean(u?.isSuperuser || u?.is_superuser) || t === 'super_admin' || t === 'admin';
};

export const displayName = (u: any) =>
  String(u?.name || `${u?.firstName || ''} ${u?.lastName || ''}`.trim() || u?.username || 'User');

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<any | null>(null);
  const [tokens, setTokens] = useState<{ access: string | null; refresh: string | null }>({ access: null, refresh: null });
  const [menu, setMenuState] = useState<MenuModule[] | null>(null);
  const [recent, setRecent] = useState<OpenPage[]>([]);

  const refreshTokens = useCallback(async () => setTokens(await getStoredTokens()), []);

  useEffect(() => {
    (async () => {
      const [t, u, m, r] = await Promise.all([
        getStoredTokens(),
        authApi.getStoredUser(),
        AsyncStorage.getItem(MENU_KEY),
        AsyncStorage.getItem(RECENT_KEY),
      ]);
      if (t.access && u) {
        setTokens(t);
        setUser(u);
        try { if (m) setMenuState(JSON.parse(m)); } catch {}
        try { if (r) setRecent(JSON.parse(r)); } catch {}
      }
      setReady(true);
    })();
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    await AsyncStorage.multiRemove([MENU_KEY, RECENT_KEY]);
    setUser(null);
    setTokens({ access: null, refresh: null });
    setMenuState(null);
    setRecent([]);
  }, []);

  // The saved sign-in is checked once per start: access changed on the web reaches the app, a closed account signs out.
  useEffect(() => {
    if (!user) return;
    shellApi.me()
      .then(async (fresh) => {
        if (fresh?.username) {
          setUser(fresh);
          await AsyncStorage.setItem('UMA_ERP_CURRENT_USER', JSON.stringify(fresh));
        }
        setTokens(await getStoredTokens());
      })
      .catch((e) => { if (e?.response?.status === 401) logout(); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.username]);

  const login = useCallback(async (username: string, password: string) => {
    const res = await authApi.login(username, password);
    if (!res?.access || !res?.user) throw new Error('The server did not sign you in.');
    setTokens(await getStoredTokens());
    setUser(res.user);
  }, []);

  const setMenu = useCallback((m: MenuModule[]) => {
    setMenuState(m);
    AsyncStorage.setItem(MENU_KEY, JSON.stringify(m)).catch(() => {});
  }, []);

  const remember = useCallback((p: OpenPage) => {
    setRecent((list) => {
      const next = [p, ...list.filter((x) => x.href !== p.href)].slice(0, 8);
      AsyncStorage.setItem(RECENT_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ ready, user, tokens, menu, recent, login, logout, setMenu, remember, refreshTokens }),
    [ready, user, tokens, menu, recent, login, logout, setMenu, remember, refreshTokens]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
