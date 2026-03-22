import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppBar from '../components/AppBar';
import DeleteModal from '../components/DeleteModal';
import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { clearPin } from '../storage/authStorage';
import { clearVault } from '../storage/vaultStorage';
import { exportBackup, importBackup } from '../storage/backupStorage';

const APP_VERSION = '1.0.0';

function SettingsRow({ icon, label, subtitle, onPress, danger, loading }) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.75} disabled={loading}>
      <View style={[styles.rowIcon, danger && styles.rowIconDanger]}>
        {loading
          ? <ActivityIndicator size="small" color={danger ? colors.error : colors.primary} />
          : <MaterialIcons name={icon} size={20} color={danger ? colors.error : colors.primary} />
        }
      </View>
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, danger && { color: colors.error }]}>{label}</Text>
        {subtitle && <Text style={styles.rowSubtitle}>{subtitle}</Text>}
      </View>
      {!loading && <MaterialIcons name="chevron-right" size={18} color={colors.outline} />}
    </TouchableOpacity>
  );
}

export default function SettingsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [clearVaultVisible, setClearVaultVisible] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [importLoading, setImportLoading] = useState(false);

  const handleChangePIN = () => {
    navigation.navigate('PinSetup', { mode: 'change' });
  };

  const handleClearVault = async () => {
    await clearVault();
    await clearPin();
    setClearVaultVisible(false);
    // Reset to Onboarding: go up 2 parents (Settings tab → Main tab navigator → root stack)
    const root = navigation.getParent()?.getParent();
    if (root) {
      root.reset({ index: 0, routes: [{ name: 'Onboarding' }] });
    }
  };

  const handleExport = async () => {
    setExportLoading(true);
    try {
      await exportBackup();
    } catch (e) {
      Alert.alert('Export failed', e.message);
    } finally {
      setExportLoading(false);
    }
  };

  const handleImport = async () => {
    Alert.alert(
      'Restore from Backup',
      'This will replace your current vault data with the backup. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore',
          style: 'destructive',
          onPress: async () => {
            setImportLoading(true);
            try {
              const result = await importBackup();
              if (!result) return;
              Alert.alert(
                'Restored',
                `Vault restored: ${result.folderCount} folder(s), ${result.itemCount} item(s).`
              );
            } catch (e) {
              Alert.alert('Restore failed', e.message || 'Invalid backup file.');
            } finally {
              setImportLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.root}>
      <AppBar />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Settings</Text>

        {/* Security */}
        <Text style={styles.sectionLabel}>SECURITY</Text>
        <View style={styles.group}>
          <SettingsRow
            icon="lock"
            label="Change PIN"
            subtitle="Update your vault unlock PIN"
            onPress={handleChangePIN}
          />
        </View>

        {/* Backup */}
        <Text style={[styles.sectionLabel, { marginTop: 24 }]}>BACKUP</Text>
        <View style={styles.group}>
          <SettingsRow
            icon="upload"
            label="Export Backup"
            subtitle="Save vault to a .resafe backup file"
            onPress={handleExport}
            loading={exportLoading}
          />
          <View style={styles.divider} />
          <SettingsRow
            icon="download"
            label="Restore from Backup"
            subtitle="Import a .resafe backup file"
            onPress={handleImport}
            loading={importLoading}
          />
        </View>

        {/* Privacy */}
        <Text style={[styles.sectionLabel, { marginTop: 24 }]}>PRIVACY</Text>
        <View style={styles.group}>
          <SettingsRow
            icon="storage"
            label="Storage"
            subtitle="All data stored locally on this device"
            onPress={() => {}}
          />
          <View style={styles.divider} />
          <SettingsRow
            icon="visibility-off"
            label="Privacy Mode"
            subtitle="Always active — items hidden from system"
            onPress={() => {}}
          />
        </View>

        {/* Danger zone */}
        <Text style={[styles.sectionLabel, { marginTop: 24 }]}>DANGER ZONE</Text>
        <View style={styles.group}>
          <SettingsRow
            icon="delete-sweep"
            label="Clear Vault"
            subtitle="Permanently delete all folders, items and PIN"
            onPress={() => setClearVaultVisible(true)}
            danger
          />
        </View>

        {/* About */}
        <View style={styles.about}>
          <MaterialIcons name="folder-special" size={32} color={colors.outlineVariant} />
          <Text style={styles.aboutName}>Resafe</Text>
          <Text style={styles.aboutVersion}>Version {APP_VERSION}</Text>
          <Text style={styles.aboutDesc}>
            A local-only private vault. No accounts, no cloud, no tracking.
          </Text>
        </View>
      </ScrollView>

      <DeleteModal
        visible={clearVaultVisible}
        title="Clear Vault?"
        description="All folders, items and your PIN will be permanently deleted. This cannot be undone."
        onConfirm={handleClearVault}
        onCancel={() => setClearVaultVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: 20, paddingTop: 4 },
  pageTitle: { ...textStyles.headlineLarge, color: colors.onSurface, marginBottom: 24 },
  sectionLabel: { ...textStyles.labelSmall, color: colors.outline, marginBottom: 8 },
  group: { backgroundColor: colors.surfaceContainerLow, borderRadius: 12, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14 },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconDanger: { backgroundColor: colors.errorContainer + '30' },
  rowText: { flex: 1, gap: 2 },
  rowLabel: { ...textStyles.titleMedium, color: colors.onSurface },
  rowSubtitle: { ...textStyles.bodyMedium, color: colors.onSurfaceVariant, fontSize: 12 },
  divider: { height: 1, backgroundColor: colors.outlineVariant + '30', marginLeft: 70 },
  about: { alignItems: 'center', paddingTop: 48, gap: 6 },
  aboutName: { ...textStyles.headlineSmall, color: colors.onSurfaceVariant },
  aboutVersion: { ...textStyles.labelSmall, color: colors.outline },
  aboutDesc: { ...textStyles.bodyMedium, color: colors.outline, textAlign: 'center', lineHeight: 20, marginTop: 6, paddingHorizontal: 32 },
});
