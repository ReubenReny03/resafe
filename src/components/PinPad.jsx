import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';

const KEYS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', 'back'],
];

export default function PinPad({ onComplete, pinLength = 4 }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleKey = async (key) => {
    if (key === 'back') {
      setPin(p => p.slice(0, -1));
      setError(false);
      return;
    }
    if (!key) return;
    const newPin = pin + key;
    setPin(newPin);
    if (newPin.length === pinLength) {
      const ok = await onComplete(newPin);
      if (ok === false) {
        setError(true);
        setTimeout(() => { setPin(''); setError(false); }, 600);
      } else {
        setPin('');
      }
    }
  };

  return (
    <View style={styles.container}>
      {/* Dots */}
      <View style={styles.dots}>
        {Array.from({ length: pinLength }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i < pin.length && styles.dotFilled,
              error && styles.dotError,
            ]}
          />
        ))}
      </View>
      {error && <Text style={styles.errorText}>Incorrect PIN</Text>}

      {/* Keys */}
      <View style={styles.grid}>
        {KEYS.map((row, ri) => (
          <View key={ri} style={styles.row}>
            {row.map((key, ki) => (
              <TouchableOpacity
                key={ki}
                style={[styles.key, !key && styles.keyEmpty]}
                onPress={() => handleKey(key)}
                activeOpacity={key ? 0.7 : 1}
                disabled={!key}
              >
                {key === 'back' ? (
                  <MaterialIcons name="backspace" size={22} color={colors.onSurfaceVariant} />
                ) : key ? (
                  <Text style={styles.keyLabel}>{key}</Text>
                ) : null}
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 32,
  },
  dots: {
    flexDirection: 'row',
    gap: 16,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.outline,
    backgroundColor: 'transparent',
  },
  dotFilled: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dotError: {
    backgroundColor: colors.error,
    borderColor: colors.error,
  },
  errorText: {
    ...textStyles.labelSmall,
    color: colors.error,
    marginTop: -20,
  },
  grid: {
    gap: 12,
    width: '100%',
    maxWidth: 280,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  key: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyEmpty: {
    backgroundColor: 'transparent',
  },
  keyLabel: {
    ...textStyles.headlineLarge,
    color: colors.onSurface,
    fontSize: 26,
  },
});
