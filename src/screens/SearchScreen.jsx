import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { getItems, getFolders } from '../storage/vaultStorage';

export default function SearchScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [allItems, setAllItems] = useState([]);
  const [folders, setFolders] = useState([]);

  useEffect(() => {
    async function load() {
      const [items, foldersData] = await Promise.all([getItems(), getFolders()]);
      setAllItems(items);
      setFolders(foldersData);
    }
    load();
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const q = query.toLowerCase();
    setResults(allItems.filter(i => i.title.toLowerCase().includes(q)));
  }, [query, allItems]);

  const getFolderName = (folderId) => {
    return folders.find(f => f.id === folderId)?.name || 'Unknown';
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <View style={styles.searchBox}>
          <MaterialIcons name="search" size={20} color={colors.outline} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search vault…"
            placeholderTextColor={colors.outlineVariant}
            value={query}
            onChangeText={setQuery}
            autoFocus
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <MaterialIcons name="close" size={18} color={colors.outline} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={results}
        keyExtractor={i => i.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          query.length > 0 ? (
            <View style={styles.empty}>
              <MaterialIcons name="search-off" size={44} color={colors.outlineVariant} />
              <Text style={styles.emptyText}>No results for "{query}"</Text>
            </View>
          ) : (
            <View style={styles.empty}>
              <MaterialIcons name="manage-search" size={44} color={colors.outlineVariant} />
              <Text style={styles.emptyText}>Search across your vault</Text>
            </View>
          )
        }
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.result}
            onPress={() => navigation.navigate(
              item.type === 'card' ? 'ViewCard' : 'ViewDocument',
              { item }
            )}
            activeOpacity={0.75}
          >
            <View style={styles.resultIcon}>
              <MaterialIcons
                name={item.type === 'card' ? 'credit-card' : 'description'}
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={styles.resultText}>
              <Text style={styles.resultTitle} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.resultMeta}>
                {item.type?.toUpperCase()} · {getFolderName(item.folderId)}
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={18} color={colors.outline} />
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    padding: 8,
    borderRadius: 100,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    ...textStyles.bodyLarge,
    color: colors.onSurface,
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  result: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 12,
    padding: 14,
  },
  resultIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultText: {
    flex: 1,
    gap: 3,
  },
  resultTitle: {
    ...textStyles.titleMedium,
    color: colors.onSurface,
  },
  resultMeta: {
    ...textStyles.labelSmall,
    color: colors.outline,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 10,
  },
  emptyText: {
    ...textStyles.bodyMedium,
    color: colors.outline,
  },
});
