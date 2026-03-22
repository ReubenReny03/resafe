import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Image, Alert, ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import AppBar from '../components/AppBar';
import { colors, gradientCTA } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { useFolderItems } from '../hooks/useVault';
import { registerFieldCallback } from '../utils/fieldCallback';

async function pickImage(source) {
  if (source === 'camera') {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow camera access to take photos.');
      return null;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [16, 10],
      quality: 0.85,
    });
    return result.canceled ? null : result.assets[0].uri;
  } else {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow photo access.');
      return null;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 10],
      quality: 0.85,
    });
    return result.canceled ? null : result.assets[0].uri;
  }
}

function showImageSourcePicker(onPick) {
  Alert.alert('Add Photo', 'Choose a source', [
    { text: 'Take Photo', onPress: async () => { const uri = await pickImage('camera'); if (uri) onPick(uri); } },
    { text: 'Choose from Gallery', onPress: async () => { const uri = await pickImage('gallery'); if (uri) onPick(uri); } },
    { text: 'Cancel', style: 'cancel' },
  ]);
}

export default function AddCardScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { folderId } = route.params;
  const { addItem } = useFolderItems(folderId);

  const [title, setTitle] = useState('');
  const [frontUri, setFrontUri] = useState(null);
  const [backUri, setBackUri] = useState(null);
  const [fields, setFields] = useState([]);
  const [saving, setSaving] = useState(false);

  const isDirty = title.length > 0 || !!frontUri || !!backUri || fields.length > 0;

  // ── Back guard ──────────────────────────────────────────────
  useEffect(() => {
    const unsub = navigation.addListener('beforeRemove', (e) => {
      if (!isDirty || saving) return;
      e.preventDefault();
      Alert.alert(
        'Discard changes?',
        'You have unsaved changes. Are you sure you want to go back?',
        [
          { text: 'Keep editing', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => navigation.dispatch(e.data.action) },
        ]
      );
    });
    return unsub;
  }, [navigation, isDirty, saving]);


  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Title required', 'Please enter a title for this card.');
      return;
    }
    setSaving(true);
    try {
      await addItem({
        type: 'card',
        title: title.trim(),
        frontImageUri: frontUri,
        backImageUri: backUri,
        fields,
      });
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.root}>
      <AppBar
        title="Add Card"
        onBack={() => navigation.goBack()}
        rightActions={
          <MaterialIcons name="verified-user" size={22} color={colors.tertiary} />
        }
      />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 120 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Add New Card</Text>

        {/* Front image */}
        <Text style={styles.sectionLabel}>CARD FRONT</Text>
        <TouchableOpacity
          style={styles.imageSlot}
          onPress={() => showImageSourcePicker(setFrontUri)}
          activeOpacity={0.8}
        >
          {frontUri ? (
            <>
              <Image source={{ uri: frontUri }} style={styles.cardImage} resizeMode="cover" />
              <TouchableOpacity
                style={styles.changeImageBtn}
                onPress={() => showImageSourcePicker(setFrontUri)}
              >
                <MaterialIcons name="edit" size={16} color={colors.onSurface} />
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.imagePlaceholder}>
              <View style={styles.addPhotoIcon}>
                <MaterialIcons name="add-a-photo" size={24} color={colors.primary} />
              </View>
              <Text style={styles.imagePlaceholderText}>Tap to add front</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Back image */}
        <Text style={[styles.sectionLabel, { marginTop: 16 }]}>CARD BACK</Text>
        <TouchableOpacity
          style={styles.imageSlot}
          onPress={() => showImageSourcePicker(setBackUri)}
          activeOpacity={0.8}
        >
          {backUri ? (
            <>
              <Image source={{ uri: backUri }} style={styles.cardImage} resizeMode="cover" />
              <TouchableOpacity
                style={styles.changeImageBtn}
                onPress={() => showImageSourcePicker(setBackUri)}
              >
                <MaterialIcons name="edit" size={16} color={colors.onSurface} />
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.imagePlaceholder}>
              <View style={styles.addPhotoIcon}>
                <MaterialIcons name="flip" size={24} color={colors.primary} />
              </View>
              <Text style={styles.imagePlaceholderText}>Tap to add back</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Details */}
        <Text style={[styles.sectionLabel, { marginTop: 24 }]}>CARD DETAILS</Text>
        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>TITLE</Text>
          <TextInput
            style={styles.input}
            placeholder="Write title here"
            placeholderTextColor={colors.outlineVariant}
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {/* Custom fields */}
        {fields.length > 0 && (
          <View style={styles.fieldsList}>
            {fields.map(f => (
              <View key={f.id} style={styles.fieldRow}>
                <View style={styles.fieldInfo}>
                  <Text style={styles.fieldLabel}>{f.label}</Text>
                  <Text style={styles.fieldValue}>{f.value}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => setFields(prev => prev.filter(x => x.id !== f.id))}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <MaterialIcons name="close" size={18} color={colors.outline} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {fields.length === 0 && (
          <View style={styles.emptyFields}>
            <MaterialIcons name="list-alt" size={22} color={colors.outlineVariant} />
            <Text style={styles.emptyFieldsText}>Organize your card with custom fields.</Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.addFieldBtn}
          onPress={() => {
            registerFieldCallback((field) => setFields(prev => [...prev, field]));
            navigation.navigate('AddCustomField', {});
          }}
          activeOpacity={0.8}
        >
          <MaterialIcons name="add-circle-outline" size={22} color={colors.onSurfaceVariant} />
          <Text style={styles.addFieldLabel}>Add Custom Field</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Sticky save button */}
      <View style={[styles.cta, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity
          onPress={handleSave}
          activeOpacity={0.85}
          disabled={saving}
          style={styles.saveBtnWrap}
        >
          <LinearGradient
            colors={gradientCTA}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.saveBtn, saving && { opacity: 0.7 }]}
          >
            {saving ? (
              <ActivityIndicator size="small" color={colors.onPrimaryFixed} />
            ) : (
              <>
                <MaterialIcons name="lock" size={20} color={colors.onPrimaryFixed} />
                <Text style={styles.saveBtnLabel}>Save to Vault</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: 20, paddingTop: 4 },
  pageTitle: { ...textStyles.headlineLarge, color: colors.onSurface, marginBottom: 20 },
  sectionLabel: { ...textStyles.labelSmall, color: colors.onSurfaceVariant, marginBottom: 8 },
  imageSlot: {
    aspectRatio: 1.58,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.outlineVariant + '50',
  },
  cardImage: { width: '100%', height: '100%' },
  changeImageBtn: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.surfaceContainerHighest + 'CC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addPhotoIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholderText: { ...textStyles.bodyMedium, color: colors.onSurfaceVariant },
  inputCard: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  inputLabel: { ...textStyles.labelSmall, color: colors.outline, marginBottom: 4 },
  input: {
    ...textStyles.bodyLarge,
    color: colors.onSurface,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant + '40',
  },
  emptyFields: {
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.outlineVariant + '50',
    paddingVertical: 24,
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  emptyFieldsText: { ...textStyles.bodyMedium, color: colors.onSurfaceVariant },
  fieldsList: { gap: 8, marginBottom: 12 },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 10,
    padding: 12,
    gap: 12,
  },
  fieldInfo: { flex: 1 },
  fieldLabel: { ...textStyles.labelSmall, color: colors.outline },
  fieldValue: { ...textStyles.bodyMedium, color: colors.onSurface, marginTop: 2 },
  addFieldBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant + '30',
  },
  addFieldLabel: {
    ...textStyles.bodyMedium,
    color: colors.onSurfaceVariant,
    fontFamily: 'Manrope_700Bold',
  },
  cta: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colors.surfaceContainerHigh + 'CC',
  },
  saveBtnWrap: { borderRadius: 100, overflow: 'hidden' },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
    minHeight: 56,
  },
  saveBtnLabel: { ...textStyles.headlineSmall, color: colors.onPrimaryFixed, fontSize: 16 },
});
