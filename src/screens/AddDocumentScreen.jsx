import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Image, Alert, ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import AppBar from '../components/AppBar';
import { colors, gradientCTA } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { useFolderItems } from '../hooks/useVault';
import { registerFieldCallback } from '../utils/fieldCallback';

function getFileIcon(mimeType) {
  if (!mimeType) return 'insert-drive-file';
  if (mimeType.includes('pdf')) return 'picture-as-pdf';
  if (mimeType.includes('zip') || mimeType.includes('compressed')) return 'folder-zip';
  if (mimeType.includes('word') || mimeType.includes('document')) return 'article';
  if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return 'table-chart';
  if (mimeType.includes('text')) return 'description';
  return 'insert-drive-file';
}

async function pickImageFromSource(source) {
  if (source === 'camera') {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow camera access.');
      return null;
    }
    const result = await ImagePicker.launchCameraAsync({ allowsEditing: true, quality: 0.85 });
    return result.canceled ? null : { uri: result.assets[0].uri, type: 'image', name: `photo_${Date.now()}.jpg`, mimeType: 'image/jpeg' };
  } else {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow photo access.');
      return null;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, quality: 0.85 });
    return result.canceled ? null : { uri: result.assets[0].uri, type: 'image', name: `image_${Date.now()}.jpg`, mimeType: 'image/jpeg' };
  }
}

function showImageSourcePicker(onPick) {
  Alert.alert('Add Image', 'Choose a source', [
    {
      text: 'Take Photo', onPress: async () => {
        const f = await pickImageFromSource('camera');
        if (f) onPick(f);
      }
    },
    {
      text: 'Choose from Gallery', onPress: async () => {
        const f = await pickImageFromSource('gallery');
        if (f) onPick(f);
      }
    },
    { text: 'Cancel', style: 'cancel' },
  ]);
}

export default function AddDocumentScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { folderId } = route.params;
  const { addItem } = useFolderItems(folderId);

  const [title, setTitle] = useState('');
  const [files, setFiles] = useState([]); // [{ uri, type: 'image'|'file', name, mimeType }]
  const [fields, setFields] = useState([]);
  const [saving, setSaving] = useState(false);

  const isDirty = title.length > 0 || files.length > 0 || fields.length > 0;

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


  const addFile = async () => {
    Alert.alert('Add File', 'Choose type', [
      {
        text: 'Image (Camera/Gallery)', onPress: () => showImageSourcePicker((f) => setFiles(prev => [...prev, f]))
      },
      {
        text: 'File (PDF, ZIP, etc.)', onPress: async () => {
          const result = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
          if (!result.canceled) {
            const a = result.assets[0];
            setFiles(prev => [...prev, {
              uri: a.uri,
              type: 'file',
              name: a.name,
              mimeType: a.mimeType || 'application/octet-stream',
            }]);
          }
        }
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Title required', 'Please enter a title for this document.');
      return;
    }
    setSaving(true);
    try {
      // Keep imageUris for backward compat
      const imageUris = files.filter(f => f.type === 'image').map(f => f.uri);
      await addItem({
        type: 'document',
        title: title.trim(),
        imageUris,
        files,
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
        title="Add Document"
        onBack={() => navigation.goBack()}
        rightActions={
          <MaterialIcons name="verified-user" size={22} color={colors.tertiary} />
        }
      />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 120 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Add Document</Text>

        {/* Files */}
        <Text style={styles.sectionLabel}>FILES</Text>
        <View style={styles.filesGrid}>
          {files.map((f, idx) => (
            <View key={idx} style={f.type === 'image' ? styles.thumbWrap : styles.fileWrap}>
              {f.type === 'image' ? (
                <Image source={{ uri: f.uri }} style={styles.thumb} resizeMode="cover" />
              ) : (
                <View style={styles.fileIconWrap}>
                  <MaterialIcons name={getFileIcon(f.mimeType)} size={28} color={colors.primary} />
                  <Text style={styles.fileName} numberOfLines={2}>{f.name}</Text>
                </View>
              )}
              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => setFiles(prev => prev.filter((_, i) => i !== idx))}
              >
                <MaterialIcons name="close" size={14} color={colors.onSurface} />
              </TouchableOpacity>
            </View>
          ))}
          <TouchableOpacity style={styles.addFileBtn} onPress={addFile}>
            <MaterialIcons name="add" size={26} color={colors.primary} />
            <Text style={styles.addFileBtnText}>Add File</Text>
          </TouchableOpacity>
        </View>

        {/* Title */}
        <Text style={[styles.sectionLabel, { marginTop: 24 }]}>DOCUMENT DETAILS</Text>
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
            <Text style={styles.emptyFieldsText}>Organize your document with custom fields.</Text>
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
          <Text style={styles.addFieldBtnLabel}>Add Custom Field</Text>
        </TouchableOpacity>
      </ScrollView>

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
  filesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  thumbWrap: { width: 96, height: 96, borderRadius: 10, overflow: 'hidden' },
  thumb: { width: '100%', height: '100%' },
  fileWrap: {
    width: 96,
    height: 96,
    borderRadius: 10,
    backgroundColor: colors.surfaceContainerLow,
    overflow: 'hidden',
  },
  fileIconWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    gap: 4,
  },
  fileName: { ...textStyles.labelSmall, color: colors.onSurfaceVariant, fontSize: 9, textAlign: 'center' },
  removeBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.surfaceContainerHighest + 'CC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addFileBtn: {
    width: 96,
    height: 96,
    borderRadius: 10,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.outlineVariant + '60',
    backgroundColor: colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  addFileBtnText: { ...textStyles.labelSmall, color: colors.onSurfaceVariant, fontSize: 10 },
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
  addFieldBtnLabel: {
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
