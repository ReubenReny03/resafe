import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import * as Clipboard from 'expo-clipboard';
import AppBar from '../components/AppBar';
import DeleteModal from '../components/DeleteModal';
import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { useFolderItems } from '../hooks/useVault';

function getFileIcon(mimeType) {
  if (!mimeType) return 'insert-drive-file';
  if (mimeType.includes('pdf')) return 'picture-as-pdf';
  if (mimeType.includes('zip') || mimeType.includes('compressed')) return 'folder-zip';
  if (mimeType.includes('word') || mimeType.includes('document')) return 'article';
  if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return 'table-chart';
  if (mimeType.includes('text')) return 'description';
  return 'insert-drive-file';
}

function FileRow({ file, index }) {
  const [sharing, setSharing] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleShare = async () => {
    setSharing(true);
    try {
      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) { Alert.alert('Not available', 'Sharing is not supported on this device.'); return; }
      await Sharing.shareAsync(file.uri, { dialogTitle: file.name || 'Share file' });
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setSharing(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (file.type === 'image') {
        const { status } = await MediaLibrary.requestPermissionsAsync(false, ['photo']);
        if (status !== 'granted') {
          Alert.alert('Permission needed', 'Please allow photo library access to save images.');
          return;
        }
        await MediaLibrary.saveToLibraryAsync(file.uri);
        Alert.alert('Saved', 'Image saved to your gallery.');
      } else {
        // For non-image files, share is the best "save" option on mobile
        const canShare = await Sharing.isAvailableAsync();
        if (!canShare) { Alert.alert('Not available', 'Sharing is not supported on this device.'); return; }
        await Sharing.shareAsync(file.uri, { dialogTitle: 'Save ' + (file.name || 'file') });
      }
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={fileStyles.row}>
      <View style={fileStyles.iconWrap}>
        <MaterialIcons name={getFileIcon(file.mimeType)} size={24} color={colors.primary} />
      </View>
      <View style={fileStyles.info}>
        <Text style={fileStyles.name} numberOfLines={1}>{file.name || `File ${index + 1}`}</Text>
        <Text style={fileStyles.meta}>{file.mimeType || 'Unknown type'}</Text>
      </View>
      <TouchableOpacity style={fileStyles.actionBtn} onPress={handleShare} disabled={sharing}>
        {sharing
          ? <ActivityIndicator size="small" color={colors.primary} />
          : <MaterialIcons name="share" size={18} color={colors.onSurfaceVariant} />
        }
      </TouchableOpacity>
      <TouchableOpacity style={fileStyles.actionBtn} onPress={handleSave} disabled={saving}>
        {saving
          ? <ActivityIndicator size="small" color={colors.primary} />
          : <MaterialIcons name="download" size={18} color={colors.onSurfaceVariant} />
        }
      </TouchableOpacity>
    </View>
  );
}

function ImageThumb({ file, index }) {
  const handlePress = () => {
    Alert.alert(file.name || `Image ${index + 1}`, null, [
      {
        text: 'Share',
        onPress: async () => {
          try {
            await Sharing.shareAsync(file.uri);
          } catch (e) {
            Alert.alert('Error', e.message);
          }
        },
      },
      {
        text: 'Save to Gallery',
        onPress: async () => {
          try {
            const { status } = await MediaLibrary.requestPermissionsAsync(false, ['photo']);
            if (status !== 'granted') {
              Alert.alert('Permission needed', 'Please allow photo library access.');
              return;
            }
            await MediaLibrary.saveToLibraryAsync(file.uri);
            Alert.alert('Saved', 'Image saved to your gallery.');
          } catch (e) {
            Alert.alert('Error', e.message);
          }
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <TouchableOpacity style={styles.thumbWrap} onPress={handlePress} activeOpacity={0.8}>
      <Image source={{ uri: file.uri }} style={styles.thumb} resizeMode="cover" />
      <View style={styles.pageNum}>
        <Text style={styles.pageNumText}>{index + 1}</Text>
      </View>
    </TouchableOpacity>
  );
}

function FieldRow({ field }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(field.value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <View style={styles.fieldRow}>
      <View style={styles.fieldText}>
        <Text style={styles.fieldLabel}>{field.label}</Text>
        <Text style={styles.fieldValue}>{field.value}</Text>
      </View>
      <TouchableOpacity onPress={handleCopy} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <MaterialIcons
          name={copied ? 'check' : 'content-copy'}
          size={17}
          color={copied ? colors.primary : colors.outline}
        />
      </TouchableOpacity>
    </View>
  );
}

export default function ViewDocumentScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { item } = route.params;
  const { removeItem } = useFolderItems(item.folderId);
  const [deleteVisible, setDeleteVisible] = useState(false);

  const handleDelete = async () => {
    await removeItem(item.id);
    navigation.goBack();
  };

  const allFiles = item.files?.length
    ? item.files
    : (item.imageUris || []).map((uri, i) => ({ uri, type: 'image', name: `Image ${i + 1}`, mimeType: 'image/jpeg' }));

  const imageFiles = allFiles.filter(f => f.type === 'image');
  const otherFiles = allFiles.filter(f => f.type !== 'image');

  return (
    <View style={styles.root}>
      <AppBar
        title={item.title}
        onBack={() => navigation.goBack()}
        rightActions={
          <TouchableOpacity style={styles.iconBtn} onPress={() => setDeleteVisible(true)}>
            <MaterialIcons name="delete-outline" size={22} color={colors.error} />
          </TouchableOpacity>
        }
      />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        {imageFiles.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>DOCUMENT IMAGES</Text>
            <View style={styles.imageGrid}>
              {imageFiles.map((f, idx) => (
                <ImageThumb key={idx} file={f} index={idx} />
              ))}
            </View>
          </View>
        )}

        {otherFiles.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>ATTACHED FILES</Text>
            <View style={styles.fileList}>
              {otherFiles.map((f, idx) => (
                <FileRow key={idx} file={f} index={idx} />
              ))}
            </View>
          </View>
        )}

        {allFiles.length === 0 && (
          <View style={styles.noFiles}>
            <MaterialIcons name="description" size={48} color={colors.outlineVariant} />
            <Text style={styles.noFilesText}>No files attached</Text>
          </View>
        )}

        {item.fields?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>DETAILS</Text>
            <View style={styles.fieldsList}>
              {item.fields.map(f => <FieldRow key={f.id} field={f} />)}
            </View>
          </View>
        )}

        <View style={styles.meta}>
          <MaterialIcons name="lock" size={13} color={colors.outline + '80'} />
          <Text style={styles.metaText}>
            Saved {new Date(item.createdAt).toLocaleDateString()} · LOCAL ONLY
          </Text>
        </View>
      </ScrollView>

      <DeleteModal
        visible={deleteVisible}
        title="Delete Document?"
        description={`"${item.title}" will be permanently deleted from your vault.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteVisible(false)}
      />
    </View>
  );
}

const fileStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
  info: { flex: 1, gap: 3 },
  name: { ...textStyles.titleMedium, color: colors.onSurface },
  meta: { ...textStyles.labelSmall, color: colors.outline },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  iconBtn: { padding: 8, borderRadius: 100 },
  scroll: { paddingHorizontal: 20, paddingTop: 8, gap: 20 },
  section: { gap: 10 },
  sectionLabel: { ...textStyles.labelSmall, color: colors.onSurfaceVariant },
  imageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  thumbWrap: {
    width: 120,
    height: 120,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.surfaceContainerLow,
  },
  thumb: { width: '100%', height: '100%' },
  pageNum: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.surfaceContainerHighest + 'CC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageNumText: { ...textStyles.labelSmall, color: colors.onSurface, fontSize: 10 },
  fileList: { gap: 8 },
  noFiles: { alignItems: 'center', paddingVertical: 48, gap: 10 },
  noFilesText: { ...textStyles.bodyMedium, color: colors.outline },
  fieldsList: { gap: 8 },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 10,
    padding: 14,
    gap: 12,
  },
  fieldText: { flex: 1, gap: 4 },
  fieldLabel: { ...textStyles.labelSmall, color: colors.outline },
  fieldValue: { ...textStyles.bodyLarge, color: colors.onSurface },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 16,
    opacity: 0.6,
  },
  metaText: { ...textStyles.labelSmall, color: colors.outline, fontSize: 10 },
});
