import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Building2, Briefcase, ChevronRight, LogOut, Mail, Phone, ShieldCheck, User } from 'lucide-react-native';
import { displayName, isAdmin, useSession } from '../session';
import { lookOf } from '../icons';
import { Card, Section, Tap, initials } from '../ui';
import { C, R, font } from '../theme';
import type { OpenPage } from '../types';

const VERSION = '2.0.0';

export function ProfileTab({ openPage }: { openPage: (p: OpenPage) => void }) {
  const { user, menu, logout } = useSession();
  const insets = useSafeAreaInsets();
  const name = displayName(user);
  const self = menu?.find((m) => m.id === 'self');

  const rows = [
    { Icon: User, label: 'Username', value: user?.username },
    { Icon: Building2, label: 'Department', value: user?.departmentName || user?.department },
    { Icon: Briefcase, label: 'Designation', value: user?.designation },
    { Icon: Mail, label: 'Email', value: user?.email },
    { Icon: Phone, label: 'Mobile', value: user?.mobile || user?.phone },
    { Icon: ShieldCheck, label: 'Access', value: isAdmin(user) ? 'Admin' : 'Employee' },
  ].filter((r) => r.value);

  const signOut = () =>
    Alert.alert('Sign out?', 'You will need your username and password to sign in again.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: logout },
    ]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 30 }}>
      <View style={[st.hero, { paddingTop: insets.top + 26 }]}>
        <View style={st.avatar}><Text style={st.avatarText}>{initials(name)}</Text></View>
        <Text style={st.name}>{name}</Text>
        <Text style={st.role}>{[user?.designation, user?.departmentName || user?.department].filter(Boolean).join(' · ') || user?.username}</Text>
      </View>

      <View style={{ paddingHorizontal: 16, marginTop: -26 }}>
        <Card style={{ paddingVertical: 4 }}>
          {rows.map((r, i) => (
            <View key={r.label} style={[st.row, i > 0 && st.line]}>
              <r.Icon size={18} color={C.navy} />
              <Text style={st.rowLabel}>{r.label}</Text>
              <Text style={st.rowValue} numberOfLines={1}>{String(r.value)}</Text>
            </View>
          ))}
        </Card>

        {self && (
          <Section title="My HR">
            <Card style={{ paddingVertical: 4 }}>
              {self.pages.map((p, i) => {
                const look = lookOf('self');
                return (
                  <Tap key={p.href} onPress={() => openPage({ href: p.href, label: p.label, module: 'self' })} style={[st.row, i > 0 && st.line]}>
                    <look.Icon size={18} color={look.color} />
                    <Text style={[st.rowLabel, { flex: 1, color: C.ink }]}>{p.label}</Text>
                    <ChevronRight size={17} color={C.muted} />
                  </Tap>
                );
              })}
            </Card>
          </Section>
        )}

        <Tap onPress={signOut} style={st.logout}>
          <LogOut size={19} color={C.red} />
          <Text style={st.logoutText}>Sign out</Text>
        </Tap>
        <Text style={[font.small, { textAlign: 'center', marginTop: 16 }]}>UMA Techno Fab ERP · App {VERSION}</Text>
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  hero: { backgroundColor: C.navy, alignItems: 'center', paddingBottom: 48, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  avatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: C.orange, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'rgba(255,255,255,0.6)' },
  avatarText: { color: '#fff', fontSize: 30, fontWeight: '800' },
  name: { color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 12 },
  role: { color: 'rgba(255,255,255,0.75)', fontSize: 13.5, marginTop: 3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  line: { borderTopWidth: 1, borderTopColor: C.line },
  rowLabel: { fontSize: 14, color: C.muted, fontWeight: '600' },
  rowValue: { flex: 1, textAlign: 'right', fontSize: 14, color: C.ink, fontWeight: '600' },
  logout: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 22, height: 52, borderRadius: R.md, backgroundColor: C.redSoft },
  logoutText: { color: C.red, fontSize: 15, fontWeight: '700' },
});
