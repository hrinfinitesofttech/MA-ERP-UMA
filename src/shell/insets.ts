import { useEffect } from 'react';
import { Dimensions, Platform, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Room to leave at the bottom for the phone's own navigation buttons.
 * Some Android phones (and the "taskbar" style navigation) report 0 to the app although the buttons
 * are drawn over it; then the room is worked out from the screen and window sizes.
 */
export function useBottomInset() {
  const insets = useSafeAreaInsets();
  const screen = Dimensions.get('screen').height;
  const window = Dimensions.get('window').height;
  const bar = StatusBar.currentHeight || 0;
  const guess = Platform.OS === 'android' ? Math.max(0, Math.round(screen - window - bar)) : 0;
  useEffect(() => {
    console.log('UMA insets', JSON.stringify({ insets, screen, window, bar, guess }));
  }, [insets, screen, window, bar, guess]);
  return insets.bottom > 0 ? insets.bottom : guess;
}
