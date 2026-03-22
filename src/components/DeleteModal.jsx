import React from 'react';
import {
  Modal, View, Text, TouchableOpacity, StyleSheet, Pressable,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';

export default function DeleteModal({ visible, title, description, onConfirm, onCancel }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <Pressable style={styles.overlay} onPress={onCancel}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          {/* accent line */}
          <View style={styles.accentLine} />
          <View style={styles.content}>
            <View style={styles.header}>
              <View style={styles.iconWrap}>
                <MaterialIcons name="warning" size={24} color={colors.error} />
              </View>
              <Text style={styles.title}>{title || 'Delete?'}</Text>
            </View>
            <Text style={styles.description}>{description}</Text>
            <View style={styles.actions}>
              <TouchableOpacity style={styles.dangerBtn} onPress={onConfirm} activeOpacity={0.85}>
                <MaterialIcons name="delete-forever" size={18} color={colors.onErrorContainer} />
                <Text style={styles.dangerLabel}>DELETE</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={onCancel} activeOpacity={0.85}>
                <Text style={styles.cancelLabel}>CANCEL</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(16,19,26,0.8)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  sheet: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 24,
    overflow: 'hidden',
  },
  accentLine: {
    height: 3,
    backgroundColor: colors.error,
    opacity: 0.7,
  },
  content: {
    padding: 28,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.errorContainer + '40',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...textStyles.headlineMedium,
    color: colors.onSurface,
  },
  description: {
    ...textStyles.bodyLarge,
    color: colors.onSurfaceVariant,
    lineHeight: 24,
    marginBottom: 28,
  },
  actions: {
    gap: 10,
  },
  dangerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 12,
    backgroundColor: colors.errorContainer,
  },
  dangerLabel: {
    ...textStyles.labelSmall,
    color: colors.onErrorContainer,
    fontSize: 13,
  },
  cancelBtn: {
    paddingVertical: 15,
    borderRadius: 12,
    backgroundColor: colors.secondaryContainer,
    alignItems: 'center',
  },
  cancelLabel: {
    ...textStyles.labelSmall,
    color: colors.onSecondaryContainer,
    fontSize: 13,
  },
});
