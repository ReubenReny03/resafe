import { useState, useCallback } from 'react';
import {
  getFolders, createFolder, updateFolder, deleteFolder,
  getItemsByFolder, createItem, updateItem, deleteItem,
} from '../storage/vaultStorage';

export function useFolders() {
  const [folders, setFolders] = useState([]);
  const [itemCounts, setItemCounts] = useState({});

  const load = useCallback(async () => {
    const data = await getFolders();
    setFolders(data);
    // load counts
    const counts = {};
    for (const f of data) {
      const items = await getItemsByFolder(f.id);
      counts[f.id] = items.length;
    }
    setItemCounts(counts);
  }, []);

  const addFolder = useCallback(async (name, icon) => {
    const folder = await createFolder(name, icon);
    setFolders(prev => [...prev, folder]);
    setItemCounts(prev => ({ ...prev, [folder.id]: 0 }));
    return folder;
  }, []);

  const editFolder = useCallback(async (id, updates) => {
    await updateFolder(id, updates);
    setFolders(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
  }, []);

  const removeFolder = useCallback(async (id) => {
    await deleteFolder(id);
    setFolders(prev => prev.filter(f => f.id !== id));
    setItemCounts(prev => { const c = { ...prev }; delete c[id]; return c; });
  }, []);

  return { folders, itemCounts, load, addFolder, editFolder, removeFolder };
}

export function useFolderItems(folderId) {
  const [items, setItems] = useState([]);

  const load = useCallback(async () => {
    if (!folderId) return;
    const data = await getItemsByFolder(folderId);
    setItems(data);
  }, [folderId]);

  const addItem = useCallback(async (item) => {
    const newItem = await createItem({ ...item, folderId });
    setItems(prev => [...prev, newItem]);
    return newItem;
  }, [folderId]);

  const editItem = useCallback(async (id, updates) => {
    await updateItem(id, updates);
    setItems(prev => prev.map(i => i.id === id ? { ...i, ...updates } : i));
  }, []);

  const removeItem = useCallback(async (id) => {
    await deleteItem(id);
    setItems(prev => prev.filter(i => i.id !== id));
  }, []);

  return { items, load, addItem, editItem, removeItem };
}
