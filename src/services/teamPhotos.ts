import { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { CompressedPortraitResult } from '../utils/imageUpload';

export const TEAM_PHOTO_PREFIX = 'team-photo://';

const photoMemoryCache = new Map<string, string>();
const inFlightRequests = new Map<string, Promise<string>>();

export function isTeamPhotoRef(url: string | undefined | null): boolean {
  return Boolean(url && url.startsWith(TEAM_PHOTO_PREFIX));
}

export function extractTeamPhotoId(url: string): string | null {
  if (!isTeamPhotoRef(url)) return null;
  const id = url.slice(TEAM_PHOTO_PREFIX.length).trim();
  if (!id || !/^[a-zA-Z0-9_-]{1,128}$/.test(id)) return null;
  return id;
}

export async function uploadTeamPhoto(
  compressed: CompressedPortraitResult
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Please sign in as admin before uploading a photo.');
  }

  try {
    const docRef = await addDoc(collection(db, 'team_member_photos'), {
      dataUrl: compressed.dataUrl,
      mimeType: compressed.mimeType,
      byteSize: Math.round(compressed.byteSize),
      width: Math.round(compressed.width),
      height: Math.round(compressed.height),
      createdBy: uid,
      createdAt: serverTimestamp(),
    });
    const refUrl = `${TEAM_PHOTO_PREFIX}${docRef.id}`;
    photoMemoryCache.set(docRef.id, compressed.dataUrl);
    return refUrl;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'team_member_photos');
  }
}

export async function deleteTeamPhotoByRef(
  photoUrl: string | undefined | null
): Promise<void> {
  const id = photoUrl ? extractTeamPhotoId(photoUrl) : null;
  if (!id) return;
  try {
    await deleteDoc(doc(db, 'team_member_photos', id));
    photoMemoryCache.delete(id);
  } catch {
    // Non-fatal cleanup; avoid blocking team member save/delete if already gone
  }
}

export async function resolveTeamPhotoUrl(
  photoUrl: string | undefined | null
): Promise<string> {
  if (!photoUrl) return '';
  const id = extractTeamPhotoId(photoUrl);
  if (!id) return photoUrl;

  const cached = photoMemoryCache.get(id);
  if (cached) return cached;

  const existing = inFlightRequests.get(id);
  if (existing) return existing;

  const req = getDoc(doc(db, 'team_member_photos', id))
    .then((snap) => {
      const dataUrl =
        snap.exists() && typeof snap.data()?.dataUrl === 'string'
          ? (snap.data().dataUrl as string)
          : '';
      if (dataUrl) {
        photoMemoryCache.set(id, dataUrl);
      }
      return dataUrl;
    })
    .catch(() => '')
    .finally(() => {
      inFlightRequests.delete(id);
    });

  inFlightRequests.set(id, req);
  return req;
}

export function useResolvedPhotoUrl(photoUrl: string | undefined | null): string {
  const [resolved, setResolved] = useState<string>(() => {
    if (!photoUrl) return '';
    const id = extractTeamPhotoId(photoUrl);
    if (!id) return photoUrl;
    return photoMemoryCache.get(id) || '';
  });

  useEffect(() => {
    let active = true;
    if (!photoUrl) {
      setResolved('');
      return;
    }
    const id = extractTeamPhotoId(photoUrl);
    if (!id) {
      setResolved(photoUrl);
      return;
    }
    const cached = photoMemoryCache.get(id);
    if (cached) {
      setResolved(cached);
      return;
    }
    setResolved('');
    void resolveTeamPhotoUrl(photoUrl).then((url) => {
      if (active) setResolved(url);
    });
    return () => {
      active = false;
    };
  }, [photoUrl]);

  return resolved;
}
