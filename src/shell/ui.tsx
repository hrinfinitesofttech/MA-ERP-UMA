import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { C, R, font, shadow } from './theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Pressable that gently shrinks under the finger. The style (flex, width...) is on the pressable itself. */
export function Tap({ onPress, style, children, disabled, hitSlop }: {
  onPress?: () => void; style?: StyleProp<ViewStyle>; children: React.ReactNode; disabled?: boolean; hitSlop?: number;
}) {
  const [scale] = useState(() => new Animated.Value(1));
  const to = (v: number) => Animated.spring(scale, { toValue: v, speed: 40, bounciness: 0, useNativeDriver: true }).start();
  return (
    <AnimatedPressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={hitSlop}
      onPressIn={() => to(0.97)}
      onPressOut={() => to(1)}
      style={[style, { transform: [{ scale }] }, disabled && { opacity: 0.5 }]}
    >
      {children}
    </AnimatedPressable>
  );
}

export const Card = ({ style, children }: { style?: StyleProp<ViewStyle>; children: React.ReactNode }) => (
  <View style={[s.card, style]}>{children}</View>
);

export const Section = ({ title, action, onAction, children }: {
  title: string; action?: string; onAction?: () => void; children: React.ReactNode;
}) => (
  <View style={{ marginTop: 22 }}>
    <View style={s.sectionHead}>
      <Text style={font.h3}>{title}</Text>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10}>
          <Text style={s.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
    {children}
  </View>
);

export const Pill = ({ text, color = C.blue, bg }: { text: string; color?: string; bg?: string }) => (
  <View style={[s.pill, { backgroundColor: bg || color + '18' }]}>
    <Text style={[s.pillText, { color }]} numberOfLines={1}>{text}</Text>
  </View>
);

export const Badge = ({ count }: { count: number }) =>
  count > 0 ? (
    <View style={s.badge}>
      <Text style={s.badgeText}>{count > 99 ? '99+' : count}</Text>
    </View>
  ) : null;

export function Empty({ Icon, title, text }: { Icon: any; title: string; text?: string }) {
  return (
    <View style={s.empty}>
      <View style={s.emptyIcon}><Icon size={30} color={C.navy} /></View>
      <Text style={[font.h3, { marginTop: 14 }]}>{title}</Text>
      {text ? <Text style={[font.small, { marginTop: 4, textAlign: 'center' }]}>{text}</Text> : null}
    </View>
  );
}

/** Grey shimmering blocks while the first data comes in. */
export function Skeleton({ height = 16, width = '100%', radius = 8, style }: {
  height?: number; width?: number | `${number}%`; radius?: number; style?: StyleProp<ViewStyle>;
}) {
  const [o] = useState(() => new Animated.Value(0.5));
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(o, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(o, { toValue: 0.5, duration: 700, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [o]);
  return <Animated.View style={[{ height, width, borderRadius: radius, backgroundColor: '#E3E8F1', opacity: o }, style]} />;
}

export function Button({ title, onPress, kind = 'primary', busy, disabled, Icon, style }: {
  title: string; onPress: () => void; kind?: 'primary' | 'ghost' | 'danger' | 'success'; busy?: boolean; disabled?: boolean; Icon?: any; style?: StyleProp<ViewStyle>;
}) {
  const bg = { primary: C.navy, ghost: C.soft, danger: C.redSoft, success: C.green }[kind];
  const fg = { primary: '#fff', ghost: C.navy, danger: C.red, success: '#fff' }[kind];
  return (
    <Tap onPress={onPress} disabled={disabled || busy} style={[s.button, { backgroundColor: bg }, style]}>
      {busy ? <ActivityIndicator color={fg} /> : (
        <>
          {Icon ? <Icon size={18} color={fg} /> : null}
          <Text style={[s.buttonText, { color: fg }]}>{title}</Text>
        </>
      )}
    </Tap>
  );
}

export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || 'U';

export const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: R.lg, padding: 16, ...shadow },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionAction: { color: C.blue, fontWeight: '700', fontSize: 13 },
  pill: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3, maxWidth: 200 },
  pillText: { fontSize: 11, fontWeight: '700' },
  badge: { position: 'absolute', top: -5, right: -10, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: C.orange, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, borderWidth: 2, borderColor: '#fff' },
  badgeText: { color: '#fff', fontSize: 9.5, fontWeight: '800' },
  empty: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: 30 },
  emptyIcon: { width: 68, height: 68, borderRadius: 34, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  button: { height: 48, borderRadius: R.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 18 },
  buttonText: { fontSize: 15, fontWeight: '700' },
});
