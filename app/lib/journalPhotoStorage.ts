import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Directory, File, Paths } from 'expo-file-system';

// Photo attachment for Journal entries ("Фото к записи" - owner-approved
// 2026-12-19, one of exactly 4 Journal features approved this cycle). Its
// own small module, same split as journalPrompts.ts/favorites.ts: file-
// handling concerns don't belong bolted onto journalEntries.ts's own plain-
// JSON-blob persistence (journalEntries.ts only ever stores the resulting
// string URI on the entry, never touches a file itself).
//
// HARD PLATFORM SPLIT - not a convenience shortcut. Confirmed by reading
// expo-file-system's own web shim source (2026-12-19): the web build of its
// native module warns "expo-file-system is not supported on web" and no-ops
// or throws on every single call, `Paths.document` included - there's no
// ExponentFileSystemShim.documentDirectory. "Legacy" expo-file-system/legacy
// has the exact same gap (its own web shim is the same empty stub). This
// isn't fixable from here - the web platform genuinely has no app-private
// document directory to copy a file into.
//
// So: on native (iOS/Android, this app's real shipped targets), a picked
// photo is copied into this app's own document directory, under its own
// `journalPhotos/` subfolder, and the entry stores that `file://...` URI -
// exactly the brief's "survives independent of wherever the OS picker cache
// lives." On web, there is no such directory, so the entry stores the
// picked image directly as a `data:` URI (requesting base64 straight from
// the picker) - that string already *is* the only persistable form of the
// photo on this platform, and it's what gets written into AsyncStorage's
// web localStorage shim alongside the rest of the entry. One photo per
// entry keeps this small enough not to be a real storage concern either way.

const PHOTOS_DIR_NAME = 'journalPhotos';

function getPhotosDirectory(): Directory {
  return new Directory(Paths.document, PHOTOS_DIR_NAME);
}

function ensurePhotosDirectory(): Directory {
  const dir = getPhotosDirectory();
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
}

function makePhotoFileName(sourceUri: string): string {
  const extMatch = /\.([a-zA-Z0-9]+)$/.exec(sourceUri.split('?')[0]);
  const ext = extMatch ? extMatch[1] : 'jpg';
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}.${ext}`;
}

// A uri belongs to our own journalPhotos directory - the only ones this
// module is ever allowed to delete. Guards deleteJournalPhotoFile against
// ever being handed some unrelated file:// uri (e.g. a stale picker cache
// path) and deleting it by mistake.
function isOwnedPhotoUri(uri: string): boolean {
  if (Platform.OS === 'web') return false; // web never owns a real file
  return uri.startsWith(getPhotosDirectory().uri);
}

// Opens the native image picker (or, on web, the browser's file input via
// expo-image-picker's own web shim - that part of expo-image-picker *does*
// work on web, unlike expo-file-system) and returns the URI to store on the
// `JournalEntry`, or null if the picker was cancelled. Never throws on a
// plain cancel - only on a genuine unexpected failure.
export async function pickJournalPhoto(): Promise<string | null> {
  if (Platform.OS !== 'web') {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.8,
    // Only needed on web (there is no document directory to copy into, so
    // the base64 data URI itself has to be the persisted value) - on native
    // this is ignored by the copy-into-document-directory path below.
    base64: Platform.OS === 'web',
  });
  if (result.canceled || !result.assets || result.assets.length === 0) return null;
  const asset = result.assets[0];

  if (Platform.OS === 'web') {
    if (asset.base64) return `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}`;
    // Shouldn't happen (base64: true was requested), but fall back to the
    // blob: uri rather than silently losing the pick.
    return asset.uri;
  }

  try {
    const destDir = ensurePhotosDirectory();
    const destFile = new File(destDir, makePhotoFileName(asset.uri));
    const sourceFile = new File(asset.uri);
    await sourceFile.copy(destFile, { overwrite: true });
    return destFile.uri;
  } catch {
    // Copy failed (e.g. permissions/disk) - better to lose the photo pick
    // than to crash the editor the person is mid-write in.
    return null;
  }
}

// Called when an entry's photo is replaced or removed, and when a whole
// entry with a photo is deleted (journalEntries.ts's deleteJournalEntry) -
// never leaves a copied file behind with nothing pointing to it.
export function deleteJournalPhotoFile(uri: string | null | undefined): void {
  if (!uri || !isOwnedPhotoUri(uri)) return; // nothing to delete, or not ours
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // Best-effort cleanup - a failed delete shouldn't block whatever the
    // caller (save/delete/reset) was already doing.
  }
}

// Called from journalEntries.ts's clearJournalEntries() (profile reset) -
// wipes the whole journalPhotos directory in one shot instead of deleting
// per-entry, since every entry is being cleared anyway. No-op on web, where
// nothing was ever written to a real file to begin with.
export function clearAllJournalPhotos(): void {
  if (Platform.OS === 'web') return;
  try {
    const dir = getPhotosDirectory();
    if (dir.exists) dir.delete();
  } catch {
    // Same reasoning as the rest of this module's cleanup calls - best
    // effort, never blocks the reset flow it's part of.
  }
}
