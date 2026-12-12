import React, { useState } from 'react';
import { ActivityIndicator, Platform, UIManager, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AnimatedSplash } from './src/components/common/AnimatedSplash';
import { SessionProvider, useSession } from './src/shell/session';
import { LoginScreen } from './src/shell/LoginScreen';
import { MainScreen } from './src/shell/MainScreen';
import { C } from './src/shell/theme';

if (Platform.OS === 'android') UIManager.setLayoutAnimationEnabledExperimental?.(true);

function Root() {
  const { ready, user } = useSession();
  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg }}>
        <ActivityIndicator color={C.navy} />
      </View>
    );
  }
  return user ? <MainScreen /> : (
    <>
      <StatusBar style="light" />
      <LoginScreen />
    </>
  );
}

export default function App() {
  const [splash, setSplash] = useState(true);
  return (
    <SafeAreaProvider>
      <SessionProvider>
        <View style={{ flex: 1, backgroundColor: C.bg }}>
          <Root />
          {splash && <AnimatedSplash onFinish={() => setSplash(false)} />}
        </View>
      </SessionProvider>
    </SafeAreaProvider>
  );
}
