import React, { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, LayoutAnimation, StyleSheet, Text, TextInput, View } from 'react-native';
import { ChevronDown, ChevronRight, Search, X } from 'lucide-react-native';
import { useSession } from '../session';
import { lookOf } from '../icons';
import { Card, Empty, Tap } from '../ui';
import { C, R, font, shadow } from '../theme';
import { TabHeader } from './Header';
import type { OpenPage } from '../types';

export function ModulesTab({ openPage, focusModule }: { openPage: (p: OpenPage) => void; focusModule: string | null }) {
  const { menu } = useSession();
  const [query, setQuery] = useState('');
  // the module chosen on Home opens straight away (the tab is mounted fresh each time it is shown)
  const [open, setOpen] = useState<string | null>(focusModule);

  const q = query.trim().toLowerCase();
  const hits = useMemo(() => {
    if (!q || !menu) return [];
    return menu.flatMap((m) => m.pages.filter((p) => p.label.toLowerCase().includes(q) || m.name.toLowerCase().includes(q)).map((p) => ({ ...p, module: m.id, moduleName: m.name })));
  }, [q, menu]);

  const total = menu?.reduce((n, m) => n + m.pages.length, 0) || 0;

  const toggle = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen((o) => (o === id ? null : id));
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <TabHeader title="Modules" sub={menu ? `${menu.length} modules · ${total} pages you can open` : 'Loading your access…'}>
        <View style={st.search}>
          <Search size={18} color={C.muted} />
          <TextInput style={st.searchInput} value={query} onChangeText={setQuery} placeholder="Search any page…" placeholderTextColor="#A6B0C0" />
          {query ? <Tap onPress={() => setQuery('')} hitSlop={10}><X size={18} color={C.muted} /></Tap> : null}
        </View>
      </TabHeader>

      {!menu ? (
        <View style={{ alignItems: 'center', marginTop: 60 }}>
          <ActivityIndicator color={C.navy} size="large" />
          <Text style={[font.small, { marginTop: 12 }]}>Getting the pages your account can open…</Text>
        </View>
      ) : q ? (
        <FlatList
          data={hits}
          keyExtractor={(p) => p.module + p.href}
          contentContainerStyle={{ padding: 16, paddingTop: 6 }}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={<Empty Icon={Search} title="No page found" text={`Nothing matches "${query}".`} />}
          renderItem={({ item }) => {
            const look = lookOf(item.module);
            return (
              <Tap onPress={() => openPage({ href: item.href, label: item.label, module: item.module })} style={st.hit}>
                <View style={[st.icon, { backgroundColor: look.color + '16' }]}><look.Icon size={18} color={look.color} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={font.h3}>{item.label}</Text>
                  <Text style={font.small}>{item.moduleName}</Text>
                </View>
                <ChevronRight size={18} color={C.muted} />
              </Tap>
            );
          }}
        />
      ) : (
        <FlatList
          data={menu}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ padding: 16, paddingTop: 6, gap: 10 }}
          ListEmptyComponent={<Empty Icon={Search} title="No pages yet" text="Your admin has not given this account any page. Ask them to set your access." />}
          renderItem={({ item: m }) => {
            const look = lookOf(m.id);
            const isOpen = open === m.id;
            return (
              <Card style={{ padding: 0, overflow: 'hidden' }}>
                <Tap onPress={() => toggle(m.id)} style={st.modHead}>
                  <View style={[st.modIcon, { backgroundColor: look.color }]}><look.Icon size={21} color="#fff" /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={font.h3}>{m.name}</Text>
                    <Text style={font.small}>{m.pages.length} page{m.pages.length === 1 ? '' : 's'}</Text>
                  </View>
                  {isOpen ? <ChevronDown size={20} color={C.navy} /> : <ChevronRight size={20} color={C.muted} />}
                </Tap>
                {isOpen && (
                  <View style={st.pages}>
                    {m.pages.map((p, i) => (
                      <Tap key={p.href} onPress={() => openPage({ href: p.href, label: p.label, module: m.id })} style={[st.page, i > 0 && st.pageLine]}>
                        <View style={[st.dot, { backgroundColor: look.color }]} />
                        <Text style={st.pageText}>{p.label}</Text>
                        <ChevronRight size={16} color={C.muted} />
                      </Tap>
                    ))}
                  </View>
                )}
              </Card>
            );
          }}
        />
      )}
    </View>
  );
}

const st = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, height: 48, borderRadius: R.md, backgroundColor: '#fff', paddingHorizontal: 14, ...shadow, shadowOpacity: 0.05 },
  searchInput: { flex: 1, fontSize: 15, color: C.ink, paddingVertical: 0 },
  hit: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: R.md, padding: 12, marginBottom: 8 },
  icon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  modHead: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  modIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  pages: { borderTopWidth: 1, borderTopColor: C.line, backgroundColor: '#FAFBFE', paddingHorizontal: 14 },
  page: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  pageLine: { borderTopWidth: 1, borderTopColor: C.line },
  dot: { width: 7, height: 7, borderRadius: 4 },
  pageText: { flex: 1, fontSize: 14.5, fontWeight: '600', color: C.ink },
});
