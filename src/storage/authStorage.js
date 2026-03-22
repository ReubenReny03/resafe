import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';

const PIN_KEY = 'resafe_pin_hash';

async function hashPin(pin) {
  const digest = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    pin + 'resafe_salt_v1'
  );
  return digest;
}

export async function hasPin() {
  const stored = await SecureStore.getItemAsync(PIN_KEY);
  return stored !== null;
}

export async function setupPin(pin) {
  const hash = await hashPin(pin);
  await SecureStore.setItemAsync(PIN_KEY, hash);
}

export async function verifyPin(pin) {
  const stored = await SecureStore.getItemAsync(PIN_KEY);
  if (!stored) return false;
  const hash = await hashPin(pin);
  return hash === stored;
}

export async function clearPin() {
  await SecureStore.deleteItemAsync(PIN_KEY);
}
