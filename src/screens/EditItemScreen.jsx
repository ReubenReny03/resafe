import React, { useState } from 'react';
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
  return 'insert-drive-file';
}

async function pickImageFromSource(source) {
  if (source === 'camera') {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission needed', 'Allow camera access.'); return null; }
    const r = await ImagePicker.launchCameraAsync({ allowsEditing: true, quality: 0.85 });
    return r.canceled ? null : r.assets[0].uri;
  } else {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission needed', 'Allow photo access.'); return null; }
    const r = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, quality: 0.85 });
    return r.canceled ? null : r.assets[0].uri;
  }
}

function showImageSourcePicker(onPick) {
  Alert.alert('Replace Image', 'Choose a source', [
    { text: 'Take Photo', onPress: async () => { const u = await pickImageFromSource('camera'); if (u) onPick(u); } },
    { text: 'Choose from Gallery', onPress: async () => { const u = await pickImageFromSource('gallery'); if (u) onPick(u); } },
    { text: 'Cancel', style: 'cancel' },
  ]);
}

export default function EditItemScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { item } = route.params;
  const { editItem } = useFolderItems(item.folderId);

  const [title, setTitle] = useState(item.title || '');
  const [fields, setFields] = useState(item.fields ? [...item.fields] : []);
  const [saving, setSaving] = useState(false);

  // Card-specific
  const [frontUri, setFrontUri] = useState(item.frontImageUri || null);
  const [backUri, setBackUri] = useState(item.backImageUri || null);

  // Document-specific
  const initialFiles = item.files?.length
    ? [...item.files]
    : (item.imageUris || []).map((uri, i) => ({ uri, type: 'image', name: `Image ${i + 1}`, mimeType: 'image/jpeg' }));
  const [files, setFiles] = useState(initialFiles);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Title required', 'Please enter a title.');
      return;
    }
    setSaving(true);
    try {
      const updates = { title: title.trim(), fields };
      if (item.type === 'card') {
        updates.frontImageUri = frontUri;
        updates.backImageUri = backUri;
      } else {
        updates.files = files;
        updates.imageUris = files.filter(f => f.type === 'image').map(f => f.uri);
      }
      await editItem(item.id, updates);
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  const addDocFile = () => {
    Alert.alert('Add File', 'Choose type', [
      {
        text: 'Image (Camera/Gallery)',
        onPress: () => Alert.alert('Image', 'Source?', [
          { text: 'Camera', onPress: async () => { const u = await pickImageFromSource('camera'); if (u) setFiles(prev => [...prev, { uri: u, type: 'image', name: `photo_${Date.now()}.jpg`, mimeType: 'image/jpeg' }]); } },
          { text: 'Gallery', onPress: async () => { const u = await pickImageFromSource('gallery'); if (u) setFiles(prev => [...prev, { uri: u, type: 'image', name: `image_${Date.now()}.jpg`, mimeType: 'image/jpeg' }]); } },
          { text: 'Cancel', style: 'cancel' },
        ])
      },
      {
        text: 'File (PDF, ZIP, etc.)',
        onPress: async () => {
          const r = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
          if (!r.canceled) {
            const a = r.assets[0];
            setFiles(prev => [...prev, { uri: a.uri, type: 'file', name: a.name, mimeType: a.mimeType || 'application/octet-stream' }]);
          }
        }
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <View style={styles.root}>
      <AppBar title={`Edit ${item.type === 'card' ? 'Card' : 'Document'}`} onBack={() => navigation.goBack()} />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 120 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        <Text style={styles.sectionLabel}>TITLE</Text>
        <View style={styles.inputCard}>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            autoFocus
          />
        </View>

        {/* Card images */}
        {item.type === 'card' && (
          <>
            <Text style={[styles.sectionLabel, { marginTop: 20 }]}>CARD IMAGES</Text>
            <View style={styles.cardImages}>
              {/* Front */}
              <TouchableOpacity
                style={styles.cardImageSlot}
                onPress={() => showImageSourcePicker(setFrontUri)}
                activeOpacity={0.8}
              >
                {frontUri
                  ? <Image source={{ uri: frontUri }} style={styles.cardImg} resizeMode="cover" />
                  : <View style={styles.cardImgPlaceholder}>
                      <MaterialIcons name="add-a-photo" size={22} color={colors.outline} />
                      <Text style={styles.cardImgText}>Front</Text>
                    </View>
                }
                <View style={styles.editOverlay}>
                  <MaterialIcons name="edit" size={14} color={colors.onSurface} />
                </View>
              </TouchableOpacity>
              {/* Back */}
              <TouchableOpacity
                style={styles.cardImageSlot}
                onPress={() => showImageSourcePicker(setBackUri)}
                activeOpacity={0.8}
              >
                {backUri
                  ? <Image source={{ uri: backUri }} style={styles.cardImg} resizeMode="cover" />
                  : <View style={styles.cardImgPlaceholder}>
                      <MaterialIcons name="flip" size={22} color={colors.outline} />
                      <Text style={styles.cardImgText}>Back</Text>
                    </View>
                }
                <View style={styles.editOverlay}>
                  <MaterialIcons name="edit" size={14} color={colors.onSurface} />
                </View>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* Document files */}
        {item.type === 'document' && (
          <>
            <Text style={[styles.sectionLabel, { marginTop: 20 }]}>FILES</Text>
            <View style={styles.filesGrid}>
              {files.map((f, idx) => (
                <View key={idx} style={f.type === 'image' ? styles.thumbWrap : styles.fileWrap}>
                  {f.type === 'image'
                    ? <Image source={{ uri: f.uri }} style={styles.thumb} resizeMode="cover" />
                    : <View style={styles.fileIconWrap}>
                        <MaterialIcons name={getFileIcon(f.mimeType)} size={24} color={colors.primary} />
                        <Text style={styles.fileName} numberOfLines={2}>{f.name}</Text>
                      </View>
                  }
                  <TouchableOpacity
                    style={styles.removeBtn}
                    onPress={() => setFiles(prev => prev.filter((_, i) => i !== idx))}
                  >
                    <MaterialIcons name="close" size={14} color={colors.onSurface} />
                  </TouchableOpacity>
                </View>
              ))}
              <TouchableOpacity style={styles.addFileBtn} onPress={addDocFile}>
                <MaterialIcons name="add" size={24} color={colors.primary} />
                <Text style={styles.addFileBtnText}>Add</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* Custom fields */}
        <Text style={[styles.sectionLabel, { marginTop: 20 }]}>CUSTOM FIELDS</Text>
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

      <View style={[styles.cta, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity onPress={handleSave} activeOpacity={0.85} disabled={saving} style={styles.saveBtnWrap}>
          <LinearGradient colors={gradientCTA} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.saveBtn, saving && { opacity: 0.7 }]}>
            {saving
              ? <ActivityIndicator size="small" color={colors.onPrimaryFixed} />
              : <>
                  <MaterialIcons name="save" size={20} color={colors.onPrimaryFixed} />
                  <Text style={styles.saveBtnLabel}>Save Changes</Text>
                </>
            }
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: 20, paddingTop: 8 },
  sectionLabel: { ...textStyles.labelSmall, color: colors.outline, marginBottom: 8 },
  inputCard: { backgroundColor: colors.surfaceContainerLow, borderRadius: 12, padding: 16, marginBottom: 8 },
  input: { ...textStyles.titleMedium, color: colors.onSurface, paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: colors.outlineVariant + '40' },
  cardImages: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  cardImageSlot: { flex: 1, aspectRatio: 1.58, borderRadius: 10, overflow: 'hidden', backgroundColor: colors.surfaceContainerLow, borderWidth: 1, borderColor: colors.outlineVariant + '40' },
  cardImg: { width: '100%', height: '100%' },
  cardImgPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 },
  cardImgText: { ...textStyles.labelSmall, color: colors.outline },
  editOverlay: { position: 'absolute', bottom: 6, right: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: colors.surfaceContainerHighest + 'CC', alignItems: 'center', justifyContent: 'center' },
  filesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 8 },
  thumbWrap: { width: 80, height: 80, borderRadius: 10, overflow: 'hidden' },
  thumb: { width: '100%', height: '100%' },
  fileWrap: { width: 80, height: 80, borderRadius: 10, backgroundColor: colors.surfaceContainerLow, overflow: 'hidden' },
  fileIconWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 4, gap: 2 },
  fileName: { ...textStyles.labelSmall, color: colors.onSurfaceVariant, fontSize: 8, textAlign: 'center' },
  removeBtn: { position: 'absolute', top: 3, right: 3, width: 18, height: 18, borderRadius: 9, backgroundColor: colors.surfaceContainerHighest + 'CC', alignItems: 'center', justifyContent: 'center' },
  addFileBtn: { width: 80, height: 80, borderRadius: 10, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.outlineVariant + '60', backgroundColor: colors.surfaceContainerLow, alignItems: 'center', justifyContent: 'center', gap: 2 },
  addFileBtnText: { ...textStyles.labelSmall, color: colors.onSurfaceVariant, fontSize: 9 },
  fieldsList: { gap: 8, marginBottom: 8 },
  fieldRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceContainerLow, borderRadius: 10, padding: 12, gap: 12 },
  fieldInfo: { flex: 1 },
  fieldLabel: { ...textStyles.labelSmall, color: colors.outline },
  fieldValue: { ...textStyles.bodyMedium, color: colors.onSurface, marginTop: 2 },
  addFieldBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 14, borderRadius: 12, backgroundColor: colors.surfaceContainerLow, borderWidth: 1, borderColor: colors.outlineVariant + '30', marginBottom: 8 },
  addFieldLabel: { ...textStyles.bodyMedium, color: colors.onSurfaceVariant, fontFamily: 'Manrope_700Bold' },
  cta: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingTop: 12, backgroundColor: colors.surfaceContainerHigh + 'CC' },
  saveBtnWrap: { borderRadius: 100, overflow: 'hidden' },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, gap: 8, minHeight: 56 },
  saveBtnLabel: { ...textStyles.headlineSmall, color: colors.onPrimaryFixed, fontSize: 16 },
});
