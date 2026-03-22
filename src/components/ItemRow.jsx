import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';

const ITEM_ICONS = {
  card: 'credit-card',
  document: 'description',
};

export default function ItemRow({ item, onPress, onMenu }) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.iconWrap}>
        <MaterialIcons
          name={ITEM_ICONS[item.type] || 'insert-drive-file'}
          size={22}
          color={colors.primary}
        />
      </View>
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.type}>{item.type?.toUpperCase()}</Text>
      </View>
      <TouchableOpacity
        style={styles.menuBtn}
        onPress={onMenu}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <MaterialIcons name="more-vert" size={20} color={colors.onSurfaceVariant} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 12,
    padding: 14,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: colors.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: 3,
  },
  title: {
    ...textStyles.titleMedium,
    color: colors.onSurface,
  },
  type: {
    ...textStyles.labelSmall,
    color: colors.outline,
  },
  menuBtn: {
    padding: 6,
    borderRadius: 8,
  },
});
