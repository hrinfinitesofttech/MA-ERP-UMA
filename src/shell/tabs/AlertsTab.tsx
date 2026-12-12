import React, { useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Bell, CheckCheck, CircleCheck, Info, TriangleAlert } from 'lucide-react-native';
import { shellApi } from '../api';
import { Empty, Skeleton, Tap } from '../ui';
import { C, R, font } from '../theme';
import { TabHeader } from './Header';
import type { OpenPage } from '../types';

interface Props { items: any[] | null; reload: () => Promise<void>; openPage: (p: OpenPage) => void }

const lookOf = (n: any) => {
  const t = String(n.type || '').toLowerCase();
  const p = String(n.priority || '').toLowerCase();
  if (t.includes('alert') || t.includes('warn') || p === 'high' || p === 'urgent') return { Icon: TriangleAlert, color: C.red };
  if (t.includes('success')) return { Icon: CircleCheck, color: C.green };
  if (t.includes('approval')) return { Icon: CheckCheck, color: C.orange };
  return { Icon: Info, color: C.blue };
};

const when = (n: any) => {
  const d = new Date(n.timestamp || n.createdAt || '');
  if (isNaN(d.getTime())) return '';
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  if (mins < 1440) return `${Math.round(mins / 60)} h ago`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

export function AlertsTab({ items, reload, openPage }: Props) {
  const [refreshing, setRefreshing] = useState(false);
  const unread = (items || []).filter((n) => !(n.isRead ?? n.is_read)).length;

  const refresh = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };

  const open = async (n: any) => {
    if (!(n.isRead ?? n.is_read)) {
      await shellApi.markRead(n.id).catch(() => {});
      reload();
    }
    const link = String(n.linkUrl || n.link_url || '');
    if (link.startsWith('/')) openPage({ href: link, label: n.title });
  };

  const readAll = async () => {
    await shellApi.markAllRead().catch(() => {});
    reload();
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <TabHeader
        title="Alerts"
        sub={items ? `${unread} unread` : 'Loading…'}
        right={unread > 0 ? <Tap onPress={readAll} style={st.readAll}><Text style={st.readAllText}>Mark all read</Text></Tap> : null}
      />
      <FlatList
        data={items || []}
        keyExtractor={(n) => String(n.id)}
        contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 8, flexGrow: 1 }}
        initialNumToRender={12}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[C.navy]} />}
        ListEmptyComponent={items ? <Empty Icon={Bell} title="No alerts" text="ERP updates for you will appear here." /> : (
          <View style={{ gap: 8 }}>{[0, 1, 2, 3].map((i) => <Skeleton key={i} height={74} radius={16} />)}</View>
        )}
        renderItem={({ item: n }) => {
          const look = lookOf(n);
          const read = n.isRead ?? n.is_read;
          return (
            <Tap onPress={() => open(n)} style={[st.row, !read && st.unread]}>
              <View style={[st.icon, { backgroundColor: look.color + '16' }]}><look.Icon size={18} color={look.color} /></View>
              <View style={{ flex: 1 }}>
                <View style={st.titleRow}>
                  <Text style={[font.h3, { flex: 1, fontWeight: read ? '600' : '800' }]} numberOfLines={1}>{n.title}</Text>
                  <Text style={font.small}>{when(n)}</Text>
                </View>
                <Text style={[font.body, { fontSize: 13, marginTop: 2 }]} numberOfLines={3}>{n.message}</Text>
              </View>
              {!read && <View style={st.dot} />}
            </Tap>
          );
        }}
      />
    </View>
  );
}

const st = StyleSheet.create({
  readAll: { backgroundColor: C.soft, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  readAllText: { color: C.navy, fontWeight: '700', fontSize: 12.5 },
  row: { flexDirection: 'row', gap: 12, backgroundColor: '#fff', borderRadius: R.md, padding: 13, alignItems: 'flex-start' },
  unread: { backgroundColor: '#F7FAFF', borderWidth: 1, borderColor: '#DCE7F8' },
  icon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.orange, marginTop: 6 },
});
