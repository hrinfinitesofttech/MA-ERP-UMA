import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, CheckCheck, ChevronRight, Clock, FolderKanban, History, ListTodo, TriangleAlert } from 'lucide-react-native';
import { displayName, isAdmin, useSession } from '../session';
import { shellApi } from '../api';
import { lookOf } from '../icons';
import { Badge, Card, Pill, Section, Skeleton, Tap, initials } from '../ui';
import { C, R, font, shadow } from '../theme';
import type { OpenPage } from '../types';

interface Props {
  approvals: number;
  unread: number;
  openPage: (p: OpenPage) => void;
  goTab: (t: string) => void;
  openModule: (id: string) => void;
}

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

const today = () => new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

const statusColor = (s: string) => {
  const v = s.toLowerCase();
  if (v.includes('complete') || v.includes('done')) return C.green;
  if (v.includes('progress') || v.includes('accept')) return C.blue;
  if (v.includes('hold') || v.includes('pending')) return C.amber;
  return C.muted;
};

export function HomeTab({ approvals, unread, openPage, goTab, openModule }: Props) {
  const { user, menu, recent } = useSession();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const tileW = Math.floor((width - 32 - 10) / 2);
  const cellW = Math.floor((width - 32) / 4);
  const admin = isAdmin(user);
  const [mine, setMine] = useState<any>(null);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [a, b] = await Promise.allSettled([shellApi.myDashboard(), admin ? shellApi.projectsSummary() : Promise.resolve(null)]);
    if (a.status === 'fulfilled') setMine(a.value);
    if (b.status === 'fulfilled') setSummary(b.value);
    setLoading(false);
  }, [admin]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- first load of the screen's data
  useEffect(() => { load(); }, [load]);

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const att = mine?.todayAttendance;
  const month = mine?.monthlySummary;
  const tasks = mine?.tasksSummary;
  const name = displayName(user);
  const role = [user?.designation, user?.departmentName || user?.department].filter(Boolean).join(' · ');

  const tiles = [
    { label: 'Approvals', value: approvals, Icon: CheckCheck, color: C.orange, onPress: () => goTab('approvals') },
    { label: 'Unread alerts', value: unread, Icon: Bell, color: C.blue, onPress: () => goTab('alerts') },
    ...(admin
      ? [
          { label: 'Projects', value: summary ? summary.total_projects_count ?? summary.totalProjectsCount : undefined, Icon: FolderKanban, color: '#7C3AED', onPress: () => openPage({ href: '/projects/list', label: 'Projects', module: 'projects' }) },
          { label: 'Project delays', value: summary ? summary.delays_count ?? summary.delaysCount : undefined, Icon: TriangleAlert, color: C.red, onPress: () => openPage({ href: '/projects/dashboard', label: 'Project Dashboard', module: 'projects' }) },
        ]
      : [
          { label: 'My open tasks', value: tasks ? tasks.totalAssigned - tasks.completed : undefined, Icon: ListTodo, color: '#7C3AED', onPress: () => openPage({ href: '/projects/tasks', label: 'Task Management', module: 'projects' }) },
          { label: 'Overdue tasks', value: tasks?.overdue, Icon: TriangleAlert, color: C.red, onPress: () => openPage({ href: '/projects/tasks', label: 'Task Management', module: 'projects' }) },
        ]),
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ paddingBottom: 30 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[C.navy]} progressViewOffset={insets.top} />}
    >
      <View style={[st.hero, { paddingTop: insets.top + 18 }]}>
        <View style={[st.ring, { width: 260, height: 260, top: -110, right: -90 }]} />
        <View style={st.heroRow}>
          <View style={{ flex: 1 }}>
            <Text style={st.hello}>{greeting()},</Text>
            <Text style={st.name} numberOfLines={1}>{name}</Text>
            {role ? <Text style={st.role} numberOfLines={1}>{role}</Text> : null}
          </View>
          <Tap onPress={() => goTab('alerts')} style={st.bell} hitSlop={8}>
            <Bell size={21} color="#fff" />
            <Badge count={unread} />
          </Tap>
          <Tap onPress={() => goTab('profile')} style={st.avatar}>
            <Text style={st.avatarText}>{initials(name)}</Text>
          </Tap>
        </View>
        <Text style={st.date}>{today()}</Text>
      </View>

      <View style={{ paddingHorizontal: 16, marginTop: -34 }}>
        <View style={st.tiles}>
          {tiles.map((t) => (
            <Tap key={t.label} onPress={t.onPress} style={[st.tile, { width: tileW }]}>
              <View style={[st.tileIcon, { backgroundColor: t.color + '16' }]}>
                <t.Icon size={19} color={t.color} />
              </View>
              {t.value === undefined || t.value === null ? (
                loading ? <Skeleton height={24} width={44} style={{ marginTop: 12 }} /> : <Text style={st.tileValue}>–</Text>
              ) : (
                <Text style={st.tileValue}>{t.value}</Text>
              )}
              <Text style={st.tileLabel} numberOfLines={1}>{t.label}</Text>
            </Tap>
          ))}
        </View>

        {!admin && (
          <Section title="Today's attendance" action="Open" onAction={() => openPage({ href: '/my/attendance', label: 'My Attendance', module: 'self' })}>
            <Card>
              {loading && !att ? <Skeleton height={60} /> : (
                <>
                  <View style={st.attRow}>
                    <View style={st.attIcon}><Clock size={20} color={C.navy} /></View>
                    <View style={{ flex: 1 }}>
                      <Text style={font.h3}>{att?.status || 'Not punched today'}</Text>
                      <Text style={font.small}>{att?.shiftName || ''}</Text>
                    </View>
                  </View>
                  <View style={st.attGrid}>
                    {[
                      ['In', att?.checkIn || '--:--'],
                      ['Out', att?.checkOut || '--:--'],
                      ['Present', month ? `${month.presentDays} days` : '–'],
                      ['Late', month ? `${month.lateDays} days` : '–'],
                    ].map(([k, v]) => (
                      <View key={k} style={st.attCell}>
                        <Text style={font.label}>{k}</Text>
                        <Text style={st.attValue}>{v}</Text>
                      </View>
                    ))}
                  </View>
                </>
              )}
            </Card>
          </Section>
        )}

        {recent.length > 0 && (
          <Section title="Continue where you left off">
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingRight: 8 }}>
              {recent.map((p) => {
                const look = lookOf(p.module || '');
                return (
                  <Tap key={p.href} onPress={() => openPage(p)} style={st.recent}>
                    <View style={[st.recentIcon, { backgroundColor: look.color + '16' }]}>
                      <look.Icon size={17} color={look.color} />
                    </View>
                    <Text style={st.recentText} numberOfLines={2}>{p.label}</Text>
                  </Tap>
                );
              })}
            </ScrollView>
          </Section>
        )}

        <Section title="Your modules" action="See all" onAction={() => goTab('modules')}>
          {menu ? (
            <View style={st.grid}>
              {menu.slice(0, 8).map((m) => {
                const look = lookOf(m.id);
                return (
                  <Tap key={m.id} onPress={() => openModule(m.id)} style={[st.gridItem, { width: cellW }]}>
                    <View style={[st.gridIcon, { backgroundColor: look.color }]}>
                      <look.Icon size={22} color="#fff" />
                    </View>
                    <Text style={st.gridText} numberOfLines={2}>{m.name.split(' & ')[0]}</Text>
                  </Tap>
                );
              })}
            </View>
          ) : (
            <View style={st.grid}>
              {Array.from({ length: 8 }).map((_, i) => (
                <View key={i} style={[st.gridItem, { width: cellW }]}>
                  <Skeleton height={52} width={52} radius={16} />
                  <Skeleton height={10} width={50} style={{ marginTop: 8 }} />
                </View>
              ))}
            </View>
          )}
        </Section>

        {tasks?.recentTasks?.length > 0 && (
          <Section title="My tasks" action="All tasks" onAction={() => openPage({ href: '/projects/tasks', label: 'Task Management', module: 'projects' })}>
            <Card style={{ paddingVertical: 4 }}>
              {tasks.recentTasks.slice(0, 5).map((t: any, i: number) => (
                <Tap key={t.id} onPress={() => openPage({ href: '/projects/tasks', label: 'Task Management', module: 'projects' })} style={[st.task, i > 0 && st.taskLine]}>
                  <View style={{ flex: 1 }}>
                    <Text style={font.h3} numberOfLines={1}>{t.title}</Text>
                    <Text style={font.small}>{[t.taskNumber, t.dueDate && `Due ${t.dueDate}`].filter(Boolean).join(' · ')}</Text>
                  </View>
                  <Pill text={t.isOverdue ? 'Overdue' : t.status} color={t.isOverdue ? C.red : statusColor(String(t.status || ''))} />
                </Tap>
              ))}
            </Card>
          </Section>
        )}

        {recent.length === 0 && (
          <View style={st.hint}>
            <History size={16} color={C.muted} />
            <Text style={[font.small, { flex: 1 }]}>Pages you open will show up here for quick access.</Text>
            <ChevronRight size={16} color={C.muted} />
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  hero: { backgroundColor: C.navy, paddingHorizontal: 20, paddingBottom: 54, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, overflow: 'hidden' },
  ring: { position: 'absolute', borderRadius: 999, borderWidth: 30, borderColor: 'rgba(255,255,255,0.06)' },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hello: { color: 'rgba(255,255,255,0.75)', fontSize: 14 },
  name: { color: '#fff', fontSize: 23, fontWeight: '800', marginTop: 2 },
  role: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 3 },
  date: { color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 14, letterSpacing: 0.3 },
  bell: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.orange, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)' },
  avatarText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { backgroundColor: '#fff', borderRadius: R.lg, padding: 14, ...shadow },
  tileIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tileValue: { fontSize: 24, fontWeight: '800', color: C.ink, marginTop: 10 },
  tileLabel: { fontSize: 12.5, color: C.muted, fontWeight: '600', marginTop: 1 },
  attRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  attIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  attGrid: { flexDirection: 'row', marginTop: 14, backgroundColor: C.bg, borderRadius: R.md, paddingVertical: 10 },
  attCell: { flex: 1, alignItems: 'center' },
  attValue: { fontSize: 14, fontWeight: '700', color: C.ink, marginTop: 3 },
  recent: { width: 124, backgroundColor: '#fff', borderRadius: R.md, padding: 12, ...shadow },
  recentIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  recentText: { fontSize: 13, fontWeight: '700', color: C.ink, marginTop: 8, minHeight: 34 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: '#fff', borderRadius: R.lg, paddingVertical: 10, ...shadow },
  gridItem: { alignItems: 'center', paddingVertical: 10, paddingHorizontal: 4 },
  gridIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  gridText: { fontSize: 11.5, fontWeight: '600', color: C.text, marginTop: 7, textAlign: 'center' },
  task: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  taskLine: { borderTopWidth: 1, borderTopColor: C.line },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 22, padding: 14, borderRadius: R.md, borderWidth: 1, borderColor: C.line, borderStyle: 'dashed' },
});
