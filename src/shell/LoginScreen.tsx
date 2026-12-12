import React, { useRef, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AlertTriangle, Eye, EyeOff, Lock, User } from 'lucide-react-native';
import { useSession } from './session';
import { errorText } from './api';
import { Button } from './ui';
import { C, R, shadow } from './theme';

const LOGO = require('../../assets/logo.png');

export function LoginScreen() {
  const { login } = useSession();
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [focus, setFocus] = useState<'u' | 'p' | null>(null);
  const passRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const submit = async () => {
    if (!username.trim() || !password) {
      setError('Enter your username and password.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await login(username, password);
    } catch (e: any) {
      const status = e?.response?.status;
      setError(status === 400 || status === 401 ? 'Wrong username or password.' : errorText(e));
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.navyDeep }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" bounces={false}>
        <View style={[st.hero, { paddingTop: insets.top + 36 }]}>
          <View style={[st.ring, { width: 320, height: 320, top: -120, right: -120 }]} />
          <View style={[st.ring, { width: 200, height: 200, top: 120, left: -90, borderColor: 'rgba(237,125,49,0.35)' }]} />
          <View style={st.logoCard}>
            <Image source={LOGO} style={{ width: 150, height: 100 }} resizeMode="contain" />
          </View>
          <Text style={st.brand}>UMA Techno Fab ERP</Text>
          <Text style={st.tag}>Manufacturing · Projects · Accounts</Text>
        </View>

        <View style={[st.sheet, { paddingBottom: insets.bottom + 28 }]}>
          <Text style={st.welcome}>Welcome back</Text>
          <Text style={st.sub}>Sign in with your ERP account</Text>

          <Text style={st.label}>Username</Text>
          <View style={[st.field, focus === 'u' && st.fieldOn]}>
            <User size={19} color={focus === 'u' ? C.navy : C.muted} />
            <TextInput
              style={st.input}
              value={username}
              onChangeText={setUsername}
              placeholder="e.g. admin.hardikmanvar"
              placeholderTextColor="#A6B0C0"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              onFocus={() => setFocus('u')}
              onBlur={() => setFocus(null)}
              onSubmitEditing={() => passRef.current?.focus()}
            />
          </View>

          <Text style={st.label}>Password</Text>
          <View style={[st.field, focus === 'p' && st.fieldOn]}>
            <Lock size={19} color={focus === 'p' ? C.navy : C.muted} />
            <TextInput
              ref={passRef}
              style={st.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Your password"
              placeholderTextColor="#A6B0C0"
              secureTextEntry={!show}
              autoCapitalize="none"
              returnKeyType="go"
              onFocus={() => setFocus('p')}
              onBlur={() => setFocus(null)}
              onSubmitEditing={submit}
            />
            <Pressable onPress={() => setShow((v) => !v)} hitSlop={12} accessibilityLabel={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff size={19} color={C.muted} /> : <Eye size={19} color={C.muted} />}
            </Pressable>
          </View>

          {error ? (
            <View style={st.error}>
              <AlertTriangle size={16} color={C.red} />
              <Text style={st.errorText}>{error}</Text>
            </View>
          ) : null}

          <Button title="Sign in" onPress={submit} busy={busy} style={{ marginTop: 22, height: 54 }} />
          <Text style={st.foot}>Same account as the web ERP. Your access is set by your admin.</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  hero: { alignItems: 'center', paddingBottom: 46, overflow: 'hidden' },
  ring: { position: 'absolute', borderRadius: 999, borderWidth: 34, borderColor: 'rgba(255,255,255,0.05)' },
  logoCard: { backgroundColor: '#fff', borderRadius: 26, paddingHorizontal: 22, paddingVertical: 14, ...shadow, shadowOpacity: 0.3 },
  brand: { color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 20 },
  tag: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 4, letterSpacing: 0.3 },
  sheet: { flex: 1, backgroundColor: C.bg, borderTopLeftRadius: R.xl + 4, borderTopRightRadius: R.xl + 4, paddingHorizontal: 24, paddingTop: 30 },
  welcome: { fontSize: 26, fontWeight: '800', color: C.ink },
  sub: { fontSize: 14, color: C.muted, marginTop: 4, marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '700', color: C.text, marginTop: 14, marginBottom: 7 },
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 54, borderRadius: R.md, backgroundColor: '#fff', borderWidth: 1.5, borderColor: C.line, paddingHorizontal: 14 },
  fieldOn: { borderColor: C.navy },
  input: { flex: 1, fontSize: 15, color: C.ink, paddingVertical: 0 },
  error: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, backgroundColor: C.redSoft, borderRadius: R.sm, padding: 12 },
  errorText: { color: C.red, fontSize: 13, fontWeight: '600', flex: 1 },
  foot: { textAlign: 'center', color: C.muted, fontSize: 12, marginTop: 18 },
});
