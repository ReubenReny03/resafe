import { File, Directory, Paths } from 'expo-file-system/next';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { getFolders, getItems, saveFolders, saveItems } from './vaultStorage';

const imagesDir = new Directory(Paths.document, 'vault_images');

function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function uriToBase64(uri) {
  if (!uri) return null;
  try {
    const file = new File(uri);
    if (!file.exists) return null;
    return file.base64();
  } catch {
    return null;
  }
}

async function base64ToUri(base64, filename) {
  if (!base64) return null;
  if (!imagesDir.exists) imagesDir.create();
  const file = new File(imagesDir, filename);
  file.write(base64ToBytes(base64));
  return file.uri;
}

export async function exportBackup() {
  const folders = await getFolders();
  const items = await getItems();

  const itemsWithImages = await Promise.all(
    items.map(async (item) => {
      const out = { ...item };
      if (item.frontImageUri) out._frontB64 = await uriToBase64(item.frontImageUri);
      if (item.backImageUri) out._backB64 = await uriToBase64(item.backImageUri);
      if (item.imageUris?.length) {
        out._imageB64s = await Promise.all(item.imageUris.map(uriToBase64));
      }
      if (item.files?.length) {
        out._filesB64 = await Promise.all(
          item.files.map(async (f) => ({ ...f, _b64: await uriToBase64(f.uri) }))
        );
      }
      return out;
    })
  );

  const backup = {
    version: 2,
    exportedAt: new Date().toISOString(),
    folders,
    items: itemsWithImages,
  };

  const filename = `resafe_backup_${Date.now()}.resafe`;
  const backupFile = new File(Paths.document, filename);
  backupFile.write(JSON.stringify(backup));

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) throw new Error('Sharing is not available on this device');

  await Sharing.shareAsync(backupFile.uri, {
    mimeType: 'application/json',
    dialogTitle: 'Export Resafe Backup',
    UTI: 'public.json',
  });
}

export async function importBackup() {
  const result = await DocumentPicker.getDocumentAsync({
    type: '*/*',
    copyToCacheDirectory: true,
  });
  if (result.canceled) return null;

  const response = await fetch(result.assets[0].uri);
  const content = await response.text();
  const backup = JSON.parse(content);

  if (!backup.version || !backup.folders || !backup.items) {
    throw new Error('Invalid backup file format');
  }

  const restoredItems = await Promise.all(
    backup.items.map(async (item) => {
      const out = { ...item };

      if (item._frontB64) {
        out.frontImageUri = await base64ToUri(item._frontB64, `front_${item.id}.jpg`);
        delete out._frontB64;
      }
      if (item._backB64) {
        out.backImageUri = await base64ToUri(item._backB64, `back_${item.id}.jpg`);
        delete out._backB64;
      }
      if (item._imageB64s) {
        out.imageUris = await Promise.all(
          item._imageB64s.map((b64, idx) =>
            b64 ? base64ToUri(b64, `doc_${item.id}_${idx}.jpg`) : null
          )
        );
        delete out._imageB64s;
      }
      if (item._filesB64) {
        out.files = await Promise.all(
          item._filesB64.map(async (f, idx) => {
            const { _b64, ...rest } = f;
            if (_b64) {
              const ext = f.name?.split('.').pop() || 'bin';
              rest.uri = await base64ToUri(_b64, `file_${item.id}_${idx}.${ext}`);
            }
            return rest;
          })
        );
        delete out._filesB64;
      }

      return out;
    })
  );

  await saveFolders(backup.folders);
  await saveItems(restoredItems);

  return {
    folderCount: backup.folders.length,
    itemCount: restoredItems.length,
  };
}
