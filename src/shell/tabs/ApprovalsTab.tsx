import React, { useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Modal, Platform, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { Check, CheckCheck, Clock, User, X } from 'lucide-react-native';
import { errorText, shellApi } from '../api';
import { Button, Card, Empty, Pill, Skeleton } from '../ui';
import { C, R, font } from '../theme';
import { TabHeader } from './Header';

interface Props { items: any[] | null; reload: () => Promise<void> }

export function ApprovalsTab({ items, reload }: Props) {
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<any>(null);
  const [reason, setReason] = useState('');

  const refresh = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };

  // the module's own endpoint makes the decision and checks who may make it
  const decide = async (item: any, path: string, body: object, done: string) => {
    setBusy(item.key);
    try {
      await shellApi.decide(path, body);
      await reload();
      Alert.alert('Done', done);
    } catch (e) {
      Alert.alert('Could not save', errorText(e));
    }
    setBusy(null);
  };

  const approve = (item: any) =>
    Alert.alert('Accept this request?', `${item.label}: ${item.title}`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Accept', onPress: () => decide(item, item.approve, {}, `Accepted: ${item.title}`) },
    ]);

  const sendReject = () => {
    const why = reason.trim();
    if (!why || !rejecting) return;
    const item = rejecting;
    setRejecting(null);
    setReason('');
    decide(item, item.reject, { reason: why, remarks: why, rejectionReason: why, rejectedReason: why, notes: why }, `Rejected: ${item.title}`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <TabHeader title="Approvals" sub={items ? (items.length ? `${items.length} waiting for your decision` : 'Nothing is waiting for you') : 'Loading…'} />
      <FlatList
        data={items || []}
        keyExtractor={(i) => i.key}
        contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 12, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[C.navy]} />}
        ListEmptyComponent={items ? (
          <Empty Icon={CheckCheck} title="All caught up" text="Requests that need your decision (leave, purchase, design, nesting…) appear here." />
        ) : (
          <View style={{ gap: 12 }}>{[0, 1, 2].map((i) => <Skeleton key={i} height={130} radius={20} />)}</View>
        )}
        renderItem={({ item }) => (
          <Card>
            <View style={st.top}>
              <Pill text={item.label} color={C.orange} />
              {item.ref ? <Text style={st.ref} numberOfLines={1}>{item.ref}</Text> : null}
            </View>
            <Text style={[font.h3, { marginTop: 10 }]}>{item.title}</Text>
            {item.detail ? <Text style={[font.body, { marginTop: 4 }]} numberOfLines={4}>{item.detail}</Text> : null}
            <View style={st.meta}>
              {item.requestedBy || item.requested_by ? (
                <View style={st.metaItem}><User size={13} color={C.muted} /><Text style={font.small}>{item.requestedBy || item.requested_by}</Text></View>
              ) : null}
              {item.date ? <View style={st.metaItem}><Clock size={13} color={C.muted} /><Text style={font.small}>{item.date}</Text></View> : null}
            </View>
            <View style={st.actions}>
              {item.reject ? (
                <Button title="Reject" kind="danger" Icon={X} onPress={() => setRejecting(item)} disabled={busy === item.key} style={{ flex: 1, height: 44 }} />
              ) : null}
              <Button title="Accept" kind="success" Icon={Check} onPress={() => approve(item)} busy={busy === item.key} style={{ flex: 1, height: 44 }} />
            </View>
          </Card>
        )}
      />

      <Modal visible={!!rejecting} transparent animationType="slide" onRequestClose={() => setRejecting(null)}>
        <KeyboardAvoidingView style={st.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={st.sheet}>
            <Text style={font.h2}>Reject request</Text>
            <Text style={[font.small, { marginTop: 4 }]} numberOfLines={2}>{rejecting?.title}</Text>
            <TextInput
              style={st.input}
              value={reason}
              onChangeText={setReason}
              placeholder="Why is it rejected?"
              placeholderTextColor="#A6B0C0"
              multiline
              autoFocus
            />
            <View style={st.actions}>
              <Button title="Cancel" kind="ghost" onPress={() => { setRejecting(null); setReason(''); }} style={{ flex: 1 }} />
              <Button title="Reject" kind="primary" onPress={sendReject} disabled={!reason.trim()} style={{ flex: 1, backgroundColor: C.red }} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  ref: { fontSize: 12, fontWeight: '700', color: C.muted, flexShrink: 1 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 14 },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15,23,42,0.45)' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, padding: 22, paddingBottom: 30 },
  input: { marginTop: 16, minHeight: 96, borderRadius: R.md, borderWidth: 1.5, borderColor: C.line, padding: 12, fontSize: 15, color: C.ink, textAlignVertical: 'top' },
});
