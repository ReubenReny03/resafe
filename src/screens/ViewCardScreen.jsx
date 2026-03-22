import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, TouchableOpacity,
  Animated, Alert, ActivityIndicator,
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

function FlipCard({ frontUri, backUri }) {
  const [isFlipped, setIsFlipped] = useState(false);
  const flipAnim = useRef(new Animated.Value(0)).current;

  const frontInterpolate = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ['0deg', '180deg'],
  });
  const backInterpolate = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ['180deg', '360deg'],
  });

  const flip = () => {
    const toValue = isFlipped ? 0 : 180;
    Animated.spring(flipAnim, { toValue, friction: 8, tension: 10, useNativeDriver: true }).start();
    setIsFlipped(!isFlipped);
  };

  const currentUri = isFlipped ? backUri : frontUri;

  return (
    <View style={flipStyles.container}>
      <View style={flipStyles.cardArea}>
        <Animated.View style={[flipStyles.face, { transform: [{ rotateY: frontInterpolate }] }]}>
          {frontUri ? (
            <Image source={{ uri: frontUri }} style={flipStyles.image} resizeMode="cover" />
          ) : (
            <View style={flipStyles.placeholder}>
              <MaterialIcons name="credit-card" size={48} color={colors.outlineVariant} />
              <Text style={flipStyles.placeholderText}>No front image</Text>
            </View>
          )}
          <View style={flipStyles.badge}><Text style={flipStyles.badgeText}>FRONT</Text></View>
        </Animated.View>

        <Animated.View style={[flipStyles.face, flipStyles.back, { transform: [{ rotateY: backInterpolate }] }]}>
          {backUri ? (
            <Image source={{ uri: backUri }} style={flipStyles.image} resizeMode="cover" />
          ) : (
            <View style={flipStyles.placeholder}>
              <MaterialIcons name="flip" size={48} color={colors.outlineVariant} />
              <Text style={flipStyles.placeholderText}>No back image</Text>
            </View>
          )}
          <View style={flipStyles.badge}><Text style={flipStyles.badgeText}>BACK</Text></View>
        </Animated.View>
      </View>

      <View style={flipStyles.actions}>
        <TouchableOpacity style={flipStyles.actionBtn} onPress={flip}>
          <MaterialIcons name="flip" size={20} color={colors.onSurfaceVariant} />
          <Text style={flipStyles.actionLabel}>{isFlipped ? 'Show Front' : 'Flip Card'}</Text>
        </TouchableOpacity>
        <ActionButton icon="share" label="Share" uri={currentUri} action="share" />
        <ActionButton icon="download" label="Save" uri={currentUri} action="save" />
      </View>
    </View>
  );
}

function ActionButton({ icon, label, uri, action }) {
  const [loading, setLoading] = useState(false);

  const handlePress = async () => {
    if (!uri) {
      Alert.alert('No image', 'No image available to ' + label.toLowerCase());
      return;
    }
    setLoading(true);
    try {
      if (action === 'share') {
        const canShare = await Sharing.isAvailableAsync();
        if (!canShare) { Alert.alert('Not available', 'Sharing is not available on this device'); return; }
        await Sharing.shareAsync(uri);
      } else if (action === 'save') {
        const { status } = await MediaLibrary.requestPermissionsAsync(false, ['photo']);
        if (status !== 'granted') {
          Alert.alert('Permission needed', 'Please allow photo library access to save images.');
          return;
        }
        await MediaLibrary.saveToLibraryAsync(uri);
        Alert.alert('Saved', 'Image saved to your gallery.');
      }
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableOpacity style={flipStyles.actionBtn} onPress={handlePress} disabled={loading}>
      {loading
        ? <ActivityIndicator size="small" color={colors.primary} />
        : <MaterialIcons name={icon} size={20} color={colors.onSurfaceVariant} />
      }
      <Text style={flipStyles.actionLabel}>{label}</Text>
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

export default function ViewCardScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { item } = route.params;
  const { removeItem } = useFolderItems(item.folderId);
  const [deleteVisible, setDeleteVisible] = useState(false);

  const handleDelete = async () => {
    await removeItem(item.id);
    navigation.goBack();
  };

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
        <FlipCard frontUri={item.frontImageUri} backUri={item.backImageUri} />

        {item.fields?.length > 0 && (
          <View style={styles.fieldsSection}>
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
        title="Delete Card?"
        description={`"${item.title}" will be permanently deleted from your vault.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteVisible(false)}
      />
    </View>
  );
}

const flipStyles = StyleSheet.create({
  container: { marginBottom: 24 },
  cardArea: { aspectRatio: 1.58, marginBottom: 12 },
  face: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: colors.surfaceContainerLow,
    backfaceVisibility: 'hidden',
  },
  back: {},
  image: { width: '100%', height: '100%' },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  placeholderText: { ...textStyles.bodyMedium, color: colors.outline },
  badge: {
    position: 'absolute',
    top: 10,
    left: 12,
    backgroundColor: colors.surfaceContainerHighest + 'CC',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: { ...textStyles.labelSmall, color: colors.onSurfaceVariant, fontSize: 9 },
  actions: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: colors.surfaceContainerHigh,
  },
  actionLabel: { ...textStyles.bodyMedium, color: colors.onSurfaceVariant, fontSize: 13 },
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  iconBtn: { padding: 8, borderRadius: 100 },
  scroll: { paddingHorizontal: 20, paddingTop: 8 },
  fieldsSection: { gap: 10 },
  sectionLabel: { ...textStyles.labelSmall, color: colors.onSurfaceVariant },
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
    paddingTop: 20,
    opacity: 0.6,
  },
  metaText: { ...textStyles.labelSmall, color: colors.outline, fontSize: 10 },
});
