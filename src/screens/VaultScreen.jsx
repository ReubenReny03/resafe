import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import AppBar from '../components/AppBar';
import FolderRow from '../components/FolderRow';
import DeleteModal from '../components/DeleteModal';
import { colors, gradientCTA } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { useFolders } from '../hooks/useVault';

export default function VaultScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { folders, itemCounts, load, removeFolder } = useFolders();
  const [deleteTarget, setDeleteTarget] = useState(null);

  useFocusEffect(
    React.useCallback(() => {
      load();
    }, [load])
  );

  const handleDelete = async () => {
    if (deleteTarget) {
      await removeFolder(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  return (
    <View style={styles.root}>
      <AppBar
        rightActions={
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => navigation.navigate('Search')}
          >
            <MaterialIcons name="search" size={24} color={colors.primary} />
          </TouchableOpacity>
        }
      />

      <FlatList
        data={folders}
        keyExtractor={f => f.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* New Folder CTA */}
            <TouchableOpacity
              onPress={() => navigation.navigate('NewFolder')}
              activeOpacity={0.85}
              style={styles.newFolderBtn}
            >
              <LinearGradient
                colors={gradientCTA}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.newFolderGradient}
              >
                <View style={styles.newFolderLeft}>
                  <View style={styles.newFolderIcon}>
                    <MaterialIcons name="create-new-folder" size={22} color={colors.onPrimaryFixed} />
                  </View>
                  <Text style={styles.newFolderLabel}>New Folder</Text>
                </View>
                <MaterialIcons name="chevron-right" size={22} color={colors.onPrimaryFixed + '99'} />
              </LinearGradient>
            </TouchableOpacity>

            {/* Section header */}
            {folders.length > 0 && (
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>ASSETS</Text>
                <Text style={styles.sectionCount}>
                  {folders.length} {folders.length === 1 ? 'FOLDER' : 'FOLDERS'}
                </Text>
              </View>
            )}
          </>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialIcons name="folder-open" size={52} color={colors.outlineVariant} />
            <Text style={styles.emptyTitle}>No folders yet</Text>
            <Text style={styles.emptyDesc}>Create a folder to start organizing your private items</Text>
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => (
          <FolderRow
            folder={item}
            itemCount={itemCounts[item.id] ?? 0}
            onPress={() => navigation.navigate('FolderContent', { folder: item })}
            onEdit={() => navigation.navigate('EditFolder', { folder: item })}
            onDelete={() => setDeleteTarget(item)}
          />
        )}
      />

      {/* Privacy footer */}
      <View style={[styles.privacyFooter, { bottom: insets.bottom + 72 }]}>
        <MaterialIcons name="lock-person" size={13} color={colors.outline + '80'} />
        <Text style={styles.privacyText}>PRIVACY MODE ACTIVE</Text>
      </View>

      <DeleteModal
        visible={!!deleteTarget}
        title="Delete Folder?"
        description={`This folder contains ${itemCounts[deleteTarget?.id] ?? 0} items. All of these will be permanently deleted.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 10,
  },
  iconBtn: {
    padding: 8,
    borderRadius: 100,
  },
  newFolderBtn: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 8,
  },
  newFolderGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  newFolderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  newFolderIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  newFolderLabel: {
    ...textStyles.headlineSmall,
    color: colors.onPrimaryFixed,
    fontSize: 17,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
    marginTop: 8,
  },
  sectionTitle: {
    ...textStyles.labelSmall,
    color: colors.outline,
  },
  sectionCount: {
    ...textStyles.labelSmall,
    color: colors.outline,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: 32,
    gap: 12,
  },
  emptyTitle: {
    ...textStyles.headlineSmall,
    color: colors.onSurfaceVariant,
  },
  emptyDesc: {
    ...textStyles.bodyMedium,
    color: colors.outline,
    textAlign: 'center',
    lineHeight: 20,
  },
  privacyFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  privacyText: {
    ...textStyles.labelSmall,
    color: colors.outline + '80',
    fontSize: 9,
  },
});
