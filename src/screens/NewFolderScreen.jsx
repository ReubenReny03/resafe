import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppBar from '../components/AppBar';
import GradientButton from '../components/GradientButton';
import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { useFolders } from '../hooks/useVault';

const ICON_OPTIONS = [
  { key: 'folder', name: 'folder' },
  { key: 'account_balance', name: 'account-balance' },
  { key: 'vpn_key', name: 'vpn-key' },
  { key: 'work', name: 'work' },
  { key: 'person', name: 'person' },
  { key: 'home', name: 'home' },
  { key: 'star', name: 'star' },
  { key: 'favorite', name: 'favorite' },
  { key: 'lock', name: 'lock' },
  { key: 'description', name: 'description' },
  { key: 'credit_card', name: 'credit-card' },
  { key: 'photo', name: 'photo' },
  { key: 'medical-services', name: 'medical-services' },
  { key: 'school', name: 'school' },
  { key: 'directions-car', name: 'directions-car' },
  { key: 'flight', name: 'flight' },
];

export default function NewFolderScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { addFolder } = useFolders();
  const [name, setName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('folder');

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please enter a folder name.');
      return;
    }
    await addFolder(name.trim(), selectedIcon);
    navigation.goBack();
  };

  return (
    <View style={styles.root}>
      <AppBar title="New Folder" onBack={() => navigation.goBack()} />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionLabel}>FOLDER NAME</Text>
        <View style={styles.inputCard}>
          <TextInput
            style={styles.input}
            placeholder="e.g. Financial Docs"
            placeholderTextColor={colors.outlineVariant}
            value={name}
            onChangeText={setName}
            autoFocus
            maxLength={40}
          />
        </View>

        <Text style={[styles.sectionLabel, { marginTop: 24 }]}>ICON</Text>
        <View style={styles.iconGrid}>
          {ICON_OPTIONS.map(opt => (
            <TouchableOpacity
              key={opt.key}
              style={[styles.iconBtn, selectedIcon === opt.key && styles.iconBtnSelected]}
              onPress={() => setSelectedIcon(opt.key)}
              activeOpacity={0.7}
            >
              <MaterialIcons
                name={opt.name}
                size={24}
                color={selectedIcon === opt.key ? colors.onPrimaryFixed : colors.onSurfaceVariant}
              />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.cta, { paddingBottom: insets.bottom + 16 }]}>
        <GradientButton label="Create Folder" icon="create-new-folder" onPress={handleCreate} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  sectionLabel: {
    ...textStyles.labelSmall,
    color: colors.outline,
    marginBottom: 8,
  },
  inputCard: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  input: {
    ...textStyles.titleMedium,
    color: colors.onSurface,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant + '40',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  iconBtn: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  iconBtnSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  cta: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 16,
    backgroundColor: colors.background + 'E0',
  },
});
