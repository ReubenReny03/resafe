import AsyncStorage from '@react-native-async-storage/async-storage';

const FOLDERS_KEY = '@resafe/folders';
const ITEMS_KEY = '@resafe/items';

// Folders
export async function getFolders() {
  const raw = await AsyncStorage.getItem(FOLDERS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function saveFolders(folders) {
  await AsyncStorage.setItem(FOLDERS_KEY, JSON.stringify(folders));
}

export async function createFolder(name, icon) {
  const folders = await getFolders();
  const folder = {
    id: Date.now().toString(),
    name,
    icon,
    createdAt: new Date().toISOString(),
  };
  await saveFolders([...folders, folder]);
  return folder;
}

export async function updateFolder(id, updates) {
  const folders = await getFolders();
  const updated = folders.map(f => f.id === id ? { ...f, ...updates } : f);
  await saveFolders(updated);
}

export async function deleteFolder(id) {
  const folders = await getFolders();
  await saveFolders(folders.filter(f => f.id !== id));
  // also remove items in this folder
  const items = await getItems();
  await saveItems(items.filter(i => i.folderId !== id));
}

// Items
export async function getItems() {
  const raw = await AsyncStorage.getItem(ITEMS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function saveItems(items) {
  await AsyncStorage.setItem(ITEMS_KEY, JSON.stringify(items));
}

export async function getItemsByFolder(folderId) {
  const items = await getItems();
  return items.filter(i => i.folderId === folderId);
}

export async function createItem(item) {
  const items = await getItems();
  const newItem = {
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    fields: [],
    ...item,
  };
  await saveItems([...items, newItem]);
  return newItem;
}

export async function updateItem(id, updates) {
  const items = await getItems();
  const updated = items.map(i => i.id === id ? { ...i, ...updates } : i);
  await saveItems(updated);
}

export async function deleteItem(id) {
  const items = await getItems();
  await saveItems(items.filter(i => i.id !== id));
}

export async function clearVault() {
  await AsyncStorage.removeItem(FOLDERS_KEY);
  await AsyncStorage.removeItem(ITEMS_KEY);
}
