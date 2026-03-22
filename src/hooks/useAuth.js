import { useState, useCallback } from 'react';
import { hasPin, setupPin, verifyPin, clearPin } from '../storage/authStorage';

export function useAuth() {
  const [isLocked, setIsLocked] = useState(true);
  const [pinExists, setPinExists] = useState(null);

  const checkPin = useCallback(async () => {
    const exists = await hasPin();
    setPinExists(exists);
    return exists;
  }, []);

  const setup = useCallback(async (pin) => {
    await setupPin(pin);
    setPinExists(true);
    setIsLocked(false);
  }, []);

  const unlock = useCallback(async (pin) => {
    const valid = await verifyPin(pin);
    if (valid) setIsLocked(false);
    return valid;
  }, []);

  const lock = useCallback(() => {
    setIsLocked(true);
  }, []);

  const changePin = useCallback(async (newPin) => {
    await setupPin(newPin);
  }, []);

  const resetPin = useCallback(async () => {
    await clearPin();
    setPinExists(false);
    setIsLocked(true);
  }, []);

  return { isLocked, pinExists, checkPin, setup, unlock, lock, changePin, resetPin };
}
