import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, gradientCTA } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { importBackup } from '../storage/backupStorage';

export default function OnboardingScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [restoring, setRestoring] = useState(false);

  const handleRestore = async () => {
    setRestoring(true);
    try {
      const result = await importBackup();
      if (!result) {
        setRestoring(false);
        return; // user cancelled
      }
      Alert.alert(
        'Vault Restored',
        `${result.folderCount} folder(s) and ${result.itemCount} item(s) restored. Set a PIN to continue.`,
        [{ text: 'Set PIN', onPress: () => navigation.navigate('PinSetup') }]
      );
    } catch (e) {
      Alert.alert('Restore failed', e.message || 'Invalid or corrupted backup file.');
    } finally {
      setRestoring(false);
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.iconCircle}>
            <MaterialIcons name="folder-special" size={56} color={colors.primary} />
          </View>
          <Text style={styles.appName}>Resafe</Text>
          <Text style={styles.tagline}>PERSONAL ORGANIZATION</Text>
        </View>

        {/* Bento features */}
        <View style={styles.bento}>
          <View style={styles.bentoFull}>
            <View style={styles.bentoIconWrap}>
              <MaterialIcons name="inventory" size={22} color={colors.primary} />
            </View>
            <View style={styles.bentoText}>
              <Text style={styles.bentoTitle}>Private Organization</Text>
              <Text style={styles.bentoDesc}>
                Keep your private items in one place. Items stored here won't show up in your main gallery or system files.
              </Text>
            </View>
          </View>

          <View style={styles.bentoRow}>
            <View style={styles.bentoHalf}>
              <View style={[styles.bentoSmallIcon, { backgroundColor: colors.tertiaryContainer }]}>
                <MaterialIcons name="sd-storage" size={18} color={colors.tertiary} />
              </View>
              <Text style={styles.bentoTitle}>Local Storage</Text>
              <Text style={styles.bentoDescSmall}>Everything stays on your device. No cloud uploads, no external servers.</Text>
            </View>
            <View style={styles.bentoHalf}>
              <View style={[styles.bentoSmallIcon, { backgroundColor: colors.secondaryContainer }]}>
                <MaterialIcons name="visibility-off" size={18} color={colors.secondary} />
              </View>
              <Text style={styles.bentoTitle}>Discrete</Text>
              <Text style={styles.bentoDescSmall}>Designed to be unobtrusive and blend into your daily digital routine.</Text>
            </View>
          </View>

          <View style={styles.statusBar}>
            <View style={styles.statusLeft}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>SYSTEM STATUS: READY</Text>
            </View>
            <View style={styles.statusRight}>
              <MaterialIcons name="home" size={14} color={colors.outline} />
              <Text style={styles.statusText}>OFFLINE ENVIRONMENT</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.disclaimer}>
            By continuing, you acknowledge that Resafe is a local-only tool. Your data is stored exclusively on this device and cannot be recovered if deleted.
          </Text>

          <TouchableOpacity
            onPress={() => navigation.navigate('PinSetup')}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={gradientCTA}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.ctaBtn}
            >
              <Text style={styles.ctaLabel}>Get Started</Text>
              <MaterialIcons name="arrow-forward" size={20} color={colors.onPrimaryFixed} />
            </LinearGradient>
          </TouchableOpacity>

          {/* Restore from backup */}
          <TouchableOpacity
            style={styles.restoreBtn}
            onPress={handleRestore}
            activeOpacity={0.75}
            disabled={restoring}
          >
            {restoring ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <>
                <MaterialIcons name="restore" size={16} color={colors.onSurfaceVariant} />
                <Text style={styles.restoreLabel}>Restore from backup</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.links}>
            <Text style={styles.link}>Privacy Policy</Text>
            <View style={styles.linkDot} />
            <Text style={styles.link}>Documentation</Text>
          </View>
        </View>
      </ScrollView>

      {/* background glows */}
      <View style={[styles.glow, styles.glowTR]} pointerEvents="none" />
      <View style={[styles.glow, styles.glowBL]} pointerEvents="none" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 32 },
  header: { alignItems: 'center', paddingTop: 32, marginBottom: 40 },
  iconCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  appName: { ...textStyles.displayLarge, color: colors.onSurface, marginBottom: 6 },
  tagline: { ...textStyles.labelSmall, color: colors.outline },
  bento: { gap: 12, marginBottom: 32 },
  bentoFull: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 14,
    backgroundColor: colors.surfaceContainerLow, borderRadius: 12, padding: 18,
  },
  bentoIconWrap: {
    width: 44, height: 44, borderRadius: 10,
    backgroundColor: colors.surfaceContainerHighest, alignItems: 'center', justifyContent: 'center',
  },
  bentoText: { flex: 1, gap: 4 },
  bentoTitle: { ...textStyles.titleMedium, color: colors.onSurface },
  bentoDesc: { ...textStyles.bodyMedium, color: colors.onSurfaceVariant, lineHeight: 20 },
  bentoRow: { flexDirection: 'row', gap: 12 },
  bentoHalf: {
    flex: 1, backgroundColor: colors.surfaceContainerLow,
    borderRadius: 12, padding: 16, gap: 10,
  },
  bentoSmallIcon: { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  bentoDescSmall: { ...textStyles.bodyMedium, color: colors.onSurfaceVariant, fontSize: 11, lineHeight: 16 },
  statusBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.surfaceContainerLow, borderRadius: 10, paddingVertical: 12, paddingHorizontal: 16,
  },
  statusLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.primary },
  statusText: { ...textStyles.labelSmall, color: colors.onSurfaceVariant, fontSize: 9 },
  footer: { marginTop: 'auto', gap: 16 },
  disclaimer: {
    ...textStyles.bodyMedium, color: colors.onSurfaceVariant,
    textAlign: 'center', lineHeight: 20, fontSize: 12,
  },
  ctaBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 16, borderRadius: 100,
  },
  ctaLabel: { ...textStyles.headlineSmall, color: colors.onPrimaryFixed, fontSize: 16 },
  restoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 100,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant + '40',
    minHeight: 46,
  },
  restoreLabel: { ...textStyles.bodyMedium, color: colors.onSurfaceVariant, fontSize: 14 },
  links: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  link: { ...textStyles.labelSmall, color: colors.outline, fontSize: 9 },
  linkDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: colors.surfaceVariant },
  glow: { position: 'absolute', borderRadius: 300, zIndex: -1 },
  glowTR: { top: -80, right: -40, width: 240, height: 160, backgroundColor: colors.primary + '08' },
  glowBL: { bottom: -40, left: -40, width: 200, height: 120, backgroundColor: colors.secondary + '08' },
});
