import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PinPad from '../components/PinPad';
import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { useAuth } from '../hooks/useAuth';

export default function PinEntryScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { unlock } = useAuth();

  const handlePin = async (pin) => {
    const ok = await unlock(pin);
    if (ok) {
      navigation.replace('Main');
      return true;
    }
    return false;
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.content}>
        <View style={styles.logoRow}>
          <MaterialIcons name="lock" size={20} color={colors.primary} />
          <Text style={styles.brand}>Resafe</Text>
        </View>

        <View style={styles.iconWrap}>
          <MaterialIcons name="fingerprint" size={48} color={colors.primary} />
        </View>

        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Enter your PIN to unlock the vault</Text>

        <PinPad onComplete={handlePin} pinLength={4} />
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.statusRow}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>PRIVACY MODE ACTIVE · LOCAL STORAGE ONLY</Text>
        </View>
      </View>

      {/* bg glows */}
      <View style={styles.glowTR} pointerEvents="none" />
      <View style={styles.glowBL} pointerEvents="none" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 14,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  brand: {
    ...textStyles.headlineSmall,
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...textStyles.headlineLarge,
    color: colors.onSurface,
    textAlign: 'center',
  },
  subtitle: {
    ...textStyles.bodyMedium,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginBottom: 12,
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  statusText: {
    ...textStyles.labelSmall,
    color: colors.outline,
    fontSize: 9,
  },
  glowTR: {
    position: 'absolute',
    top: -60,
    right: -30,
    width: 200,
    height: 140,
    borderRadius: 200,
    backgroundColor: colors.primary + '08',
    zIndex: -1,
  },
  glowBL: {
    position: 'absolute',
    bottom: -30,
    left: -30,
    width: 180,
    height: 120,
    borderRadius: 200,
    backgroundColor: colors.secondary + '08',
    zIndex: -1,
  },
});
