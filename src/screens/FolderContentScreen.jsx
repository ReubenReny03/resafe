import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, Pressable,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import AppBar from '../components/AppBar';
import ItemRow from '../components/ItemRow';
import DeleteModal from '../components/DeleteModal';
import { colors, gradientCTA } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { useFolderItems } from '../hooks/useVault';

export default function FolderContentScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { folder } = route.params;
  const { items, load, removeItem } = useFolderItems(folder.id);
  const [addSheetVisible, setAddSheetVisible] = useState(false);
  const [menuTarget, setMenuTarget] = useState(null);  // item for context menu
  const [deleteTarget, setDeleteTarget] = useState(null);

  useFocusEffect(
    React.useCallback(() => {
      load();
    }, [load])
  );

  return (
    <View style={styles.root}>
      <AppBar
        title={folder.name}
        onBack={() => navigation.goBack()}
        rightActions={
          <TouchableOpacity style={styles.iconBtn}>
            <MaterialIcons name="search" size={22} color={colors.primary} />
          </TouchableOpacity>
        }
      />

      <FlatList
        data={items}
        keyExtractor={i => i.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 120 }]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.meta}>
            <View>
              <Text style={styles.metaLabel}>DIRECTORY PATH</Text>
              <Text style={styles.metaValue}>Vault / {folder.name}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.metaLabel}>ITEM COUNT</Text>
              <Text style={styles.metaValue}>{items.length} Items</Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialIcons name="inbox" size={52} color={colors.outlineVariant} />
            <Text style={styles.emptyTitle}>Empty folder</Text>
            <Text style={styles.emptyDesc}>Tap + to add cards or documents</Text>
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => (
          <ItemRow
            item={item}
            onPress={() =>
              navigation.navigate(
                item.type === 'card' ? 'ViewCard' : 'ViewDocument',
                { item }
              )
            }
            onMenu={() => setMenuTarget(item)}
          />
        )}
      />

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { bottom: insets.bottom + 80 }]}
        onPress={() => setAddSheetVisible(true)}
        activeOpacity={0.85}
      >
        <LinearGradient colors={gradientCTA} style={styles.fabGradient}>
          <MaterialIcons name="add" size={28} color={colors.onPrimaryFixed} />
        </LinearGradient>
      </TouchableOpacity>

      {/* Add type selector */}
      <Modal
        visible={addSheetVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAddSheetVisible(false)}
      >
        <Pressable style={styles.sheetOverlay} onPress={() => setAddSheetVisible(false)}>
          <Pressable style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]} onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Add Item</Text>
            <TouchableOpacity
              style={styles.sheetOption}
              onPress={() => { setAddSheetVisible(false); navigation.navigate('AddCard', { folderId: folder.id }); }}
            >
              <View style={[styles.sheetOptionIcon, { backgroundColor: colors.surfaceContainerHighest }]}>
                <MaterialIcons name="credit-card" size={24} color={colors.primary} />
              </View>
              <View style={styles.sheetOptionText}>
                <Text style={styles.sheetOptionTitle}>Card</Text>
                <Text style={styles.sheetOptionDesc}>Scan front & back of a card</Text>
              </View>
              <MaterialIcons name="chevron-right" size={20} color={colors.outline} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.sheetOption}
              onPress={() => { setAddSheetVisible(false); navigation.navigate('AddDocument', { folderId: folder.id }); }}
            >
              <View style={[styles.sheetOptionIcon, { backgroundColor: colors.surfaceContainerHighest }]}>
                <MaterialIcons name="description" size={24} color={colors.secondary} />
              </View>
              <View style={styles.sheetOptionText}>
                <Text style={styles.sheetOptionTitle}>Document</Text>
                <Text style={styles.sheetOptionDesc}>Photo, PDF, ZIP or any file</Text>
              </View>
              <MaterialIcons name="chevron-right" size={20} color={colors.outline} />
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Item context menu — Edit / Delete */}
      <Modal
        visible={!!menuTarget}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuTarget(null)}
      >
        <Pressable style={styles.menuOverlay} onPress={() => setMenuTarget(null)}>
          <Pressable style={styles.menu} onPress={() => {}}>
            <Text style={styles.menuHeader} numberOfLines={1}>{menuTarget?.title}</Text>
            <View style={styles.menuDivider} />
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                const item = menuTarget;
                setMenuTarget(null);
                navigation.navigate('EditItem', { item });
              }}
            >
              <View style={styles.menuItemIcon}>
                <MaterialIcons name="edit" size={18} color={colors.primary} />
              </View>
              <Text style={styles.menuItemLabel}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setDeleteTarget(menuTarget);
                setMenuTarget(null);
              }}
            >
              <View style={[styles.menuItemIcon, styles.menuItemIconDanger]}>
                <MaterialIcons name="delete-outline" size={18} color={colors.error} />
              </View>
              <Text style={[styles.menuItemLabel, { color: colors.error }]}>Delete</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      <DeleteModal
        visible={!!deleteTarget}
        title="Delete Item?"
        description={`"${deleteTarget?.title}" will be permanently deleted.`}
        onConfirm={async () => {
          await removeItem(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  iconBtn: { padding: 8, borderRadius: 100 },
  list: { paddingHorizontal: 16, paddingTop: 4 },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    marginTop: 8,
  },
  metaLabel: { ...textStyles.labelSmall, color: colors.onSurfaceVariant, fontSize: 9 },
  metaValue: { ...textStyles.bodyMedium, color: colors.primary, marginTop: 2 },
  empty: { alignItems: 'center', paddingTop: 80, gap: 10 },
  emptyTitle: { ...textStyles.headlineSmall, color: colors.onSurfaceVariant },
  emptyDesc: { ...textStyles.bodyMedium, color: colors.outline },
  fab: { position: 'absolute', right: 20, width: 56, height: 56, borderRadius: 28, overflow: 'hidden' },
  fabGradient: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  // Add sheet
  sheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surfaceContainerHigh,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 20,
    gap: 8,
  },
  sheetHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: colors.outlineVariant, alignSelf: 'center', marginBottom: 16 },
  sheetTitle: { ...textStyles.headlineSmall, color: colors.onSurface, marginBottom: 8 },
  sheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 12,
    padding: 16,
    marginBottom: 2,
  },
  sheetOptionIcon: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  sheetOptionText: { flex: 1 },
  sheetOptionTitle: { ...textStyles.titleMedium, color: colors.onSurface },
  sheetOptionDesc: { ...textStyles.bodyMedium, color: colors.onSurfaceVariant, fontSize: 12, marginTop: 2 },

  // Context menu
  menuOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  menu: {
    width: '100%',
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.outlineVariant + '30',
  },
  menuHeader: {
    ...textStyles.labelSmall,
    color: colors.outline,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 10,
  },
  menuDivider: { height: 1, backgroundColor: colors.outlineVariant + '30' },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant + '20',
  },
  menuItemIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: colors.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuItemIconDanger: { backgroundColor: colors.errorContainer + '30' },
  menuItemLabel: { ...textStyles.titleMedium, color: colors.onSurface },
});
