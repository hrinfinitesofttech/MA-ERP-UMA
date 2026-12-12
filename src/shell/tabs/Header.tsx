import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../theme';

/** Big title on top of a tab, with an optional control on the right. */
export function TabHeader({ title, sub, right, children }: { title: string; sub?: string; right?: React.ReactNode; children?: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[st.wrap, { paddingTop: insets.top + 14 }]}>
      <View style={st.row}>
        <View style={{ flex: 1 }}>
          <Text style={st.title}>{title}</Text>
          {sub ? <Text style={st.sub}>{sub}</Text> : null}
        </View>
        {right}
      </View>
      {children}
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { backgroundColor: C.bg, paddingHorizontal: 18, paddingBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontSize: 28, fontWeight: '800', color: C.ink },
  sub: { fontSize: 13, color: C.muted, marginTop: 2 },
});
