import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, Pressable,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradientCTA } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { consumeFieldCallback } from '../utils/fieldCallback';

export default function AddCustomFieldScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();

  const [label, setLabel] = useState('');
  const [value, setValue] = useState('');

  const canAdd = label.trim().length > 0 && value.trim().length > 0;

  const handleAdd = () => {
    if (!canAdd) return;
    const cb = consumeFieldCallback();
    if (cb) {
      cb({
        id: Date.now().toString(),
        label: label.trim(),
        value: value.trim(),
      });
    }
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Pressable style={styles.backdrop} onPress={() => navigation.goBack()} />

      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.handle} />

        <View style={styles.titleRow}>
          <MaterialIcons name="tune" size={20} color={colors.primary} />
          <Text style={styles.title}>Add Custom Field</Text>
        </View>

        <Text style={styles.label}>FIELD LABEL</Text>
        <View style={styles.inputWrap}>
          <TextInput
            style={styles.input}
            placeholder="e.g. Card Number, Expiry, Notes…"
            placeholderTextColor={colors.outlineVariant}
            value={label}
            onChangeText={setLabel}
            autoFocus
            returnKeyType="next"
          />
        </View>

        <Text style={[styles.label, { marginTop: 16 }]}>VALUE</Text>
        <View style={styles.inputWrap}>
          <TextInput
            style={styles.input}
            placeholder="Enter value"
            placeholderTextColor={colors.outlineVariant}
            value={value}
            onChangeText={setValue}
            returnKeyType="done"
            onSubmitEditing={handleAdd}
          />
        </View>

        <TouchableOpacity
          onPress={handleAdd}
          activeOpacity={0.85}
          style={styles.btnWrap}
          disabled={!canAdd}
        >
          <LinearGradient
            colors={gradientCTA}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.btn, !canAdd && { opacity: 0.45 }]}
          >
            <MaterialIcons name="add" size={20} color={colors.onPrimaryFixed} />
            <Text style={styles.btnLabel}>Add Field</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheet: {
    backgroundColor: colors.surfaceContainerHigh,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 20,
    gap: 8,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.outlineVariant,
    alignSelf: 'center',
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  title: {
    ...textStyles.headlineSmall,
    color: colors.onSurface,
  },
  label: {
    ...textStyles.labelSmall,
    color: colors.outline,
    marginBottom: 6,
  },
  inputWrap: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 10,
    paddingHorizontal: 14,
  },
  input: {
    ...textStyles.bodyLarge,
    color: colors.onSurface,
    paddingVertical: 13,
  },
  btnWrap: {
    marginTop: 20,
    borderRadius: 100,
    overflow: 'hidden',
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  btnLabel: {
    ...textStyles.headlineSmall,
    color: colors.onPrimaryFixed,
    fontSize: 16,
  },
});
