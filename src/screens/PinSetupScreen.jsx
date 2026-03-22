import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PinPad from '../components/PinPad';
import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { useAuth } from '../hooks/useAuth';

export default function PinSetupScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { setup } = useAuth();
  const [step, setStep] = useState('create'); // 'create' | 'confirm'
  const [firstPin, setFirstPin] = useState('');

  const handleCreate = async (pin) => {
    setFirstPin(pin);
    setStep('confirm');
    return true;
  };

  const handleConfirm = async (pin) => {
    if (pin !== firstPin) {
      return false;
    }
    await setup(pin);
    navigation.replace('Main');
    return true;
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {step === 'confirm' && (
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => setStep('create')}
        >
          <MaterialIcons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
      )}

      <View style={styles.content}>
        <View style={styles.iconWrap}>
          <MaterialIcons name="lock-outline" size={40} color={colors.primary} />
        </View>

        <Text style={styles.title}>
          {step === 'create' ? 'Create PIN' : 'Confirm PIN'}
        </Text>
        <Text style={styles.subtitle}>
          {step === 'create'
            ? 'Choose a 4-digit PIN to secure your vault'
            : 'Enter your PIN again to confirm'}
        </Text>

        <PinPad
          key={step}
          onComplete={step === 'create' ? handleCreate : handleConfirm}
          pinLength={4}
        />
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.privacyRow}>
          <MaterialIcons name="lock" size={12} color={colors.outline} />
          <Text style={styles.privacyText}>PIN stored locally and never transmitted</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  backBtn: {
    margin: 16,
    padding: 8,
    borderRadius: 100,
    alignSelf: 'flex-start',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 16,
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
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
    lineHeight: 20,
    marginBottom: 16,
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  privacyText: {
    ...textStyles.labelSmall,
    color: colors.outline,
    fontSize: 10,
  },
});
