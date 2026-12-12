import React, { useState } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AnimatedSplash } from './src/components/common/AnimatedSplash';
import { WebAppScreen } from './src/features/web/WebAppScreen';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
        <SafeAreaView style={{ flex: 1 }}>
          <WebAppScreen />
        </SafeAreaView>
        <StatusBar style="dark" />
        {showSplash && <AnimatedSplash onFinish={() => setShowSplash(false)} />}
      </View>
    </SafeAreaProvider>
  );
}
