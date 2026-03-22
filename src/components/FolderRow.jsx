import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Modal, Pressable,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';

const FOLDER_ICONS = {
  folder: 'folder',
  account_balance: 'account-balance',
  vpn_key: 'vpn-key',
  work: 'work',
  person: 'person',
  home: 'home',
  star: 'star',
  favorite: 'favorite',
  lock: 'lock',
  description: 'description',
  credit_card: 'credit-card',
  photo: 'photo',
};

export function getFolderIconName(icon) {
  return FOLDER_ICONS[icon] || 'folder';
}

export default function FolderRow({ folder, itemCount, onPress, onEdit, onDelete }) {
  const [menuVisible, setMenuVisible] = useState(false);

  return (
    <>
      <TouchableOpacity
        style={styles.row}
        onPress={onPress}
        activeOpacity={0.75}
      >
        <View style={styles.iconWrap}>
          <MaterialIcons
            name={getFolderIconName(folder.icon)}
            size={24}
            color={colors.primary}
          />
        </View>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{folder.name}</Text>
          <Text style={styles.meta}>
            {itemCount} {itemCount === 1 ? 'ITEM' : 'ITEMS'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.menuBtn}
          onPress={() => setMenuVisible(true)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <MaterialIcons name="more-vert" size={20} color={colors.outline} />
        </TouchableOpacity>
      </TouchableOpacity>

      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setMenuVisible(false)}>
          <View style={styles.menu}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => { setMenuVisible(false); onEdit?.(); }}
            >
              <MaterialIcons name="edit" size={16} color={colors.outline} />
              <Text style={styles.menuLabel}>Edit</Text>
            </TouchableOpacity>
            <View style={styles.menuDivider} />
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => { setMenuVisible(false); onDelete?.(); }}
            >
              <MaterialIcons name="delete-outline" size={16} color={colors.error} />
              <Text style={[styles.menuLabel, { color: colors.error }]}>Delete</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 12,
    padding: 16,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: 3,
  },
  name: {
    ...textStyles.titleMedium,
    color: colors.onSurface,
  },
  meta: {
    ...textStyles.labelSmall,
    color: colors.outline,
  },
  menuBtn: {
    padding: 6,
    borderRadius: 8,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menu: {
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 12,
    minWidth: 160,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.outlineVariant + '40',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  menuLabel: {
    ...textStyles.bodyMedium,
    color: colors.onSurfaceVariant,
  },
  menuDivider: {
    height: 1,
    backgroundColor: colors.outlineVariant + '30',
  },
});
