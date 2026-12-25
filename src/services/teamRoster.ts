import { useEffect, useState } from 'react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import {
  NfcCardProfile,
  STUDIO_TEAM,
  StudioMember,
  TEAM_NFC_CARDS,
} from '../data/editorialData';
import { db } from '../firebase';
import { TeamMemberRecord } from '../types';
import { isTeamPhotoRef, resolveTeamPhotoUrl } from './teamPhotos';

export interface PublicRosterState {
  team: StudioMember[];
  nfcCards: NfcCardProfile[];
  loading: boolean;
}

function resolveDefaultPhoto(name: string): string | undefined {
  const lower = name.trim().toLowerCase();
  return STUDIO_TEAM.find((m) => m.name.trim().toLowerCase() === lower)?.photoUrl;
}

function recordToStudioMember(rec: TeamMemberRecord): StudioMember {
  return {
    id: rec.id,
    name: rec.name,
    role: rec.role,
    department: rec.department,
    location: rec.location,
    initials: rec.initials,
    photoUrl: rec.photoUrl || resolveDefaultPhoto(rec.name),
    bio: rec.bio,
    focusAreas: rec.focusAreas.length > 0 ? rec.focusAreas : [rec.role],
    email: rec.email,
    nfcPresetId: rec.nfcEnabled && rec.nfcSlug ? rec.nfcSlug : undefined,
    nfcSlug: rec.nfcEnabled && rec.nfcSlug ? rec.nfcSlug : undefined,
  };
}

function recordToNfcCard(rec: TeamMemberRecord): NfcCardProfile {
  const firstLabel =
    rec.name.trim().split(/\s+/).slice(0, 2).join(' ') || rec.name;
  return {
    id: rec.nfcSlug || rec.id,
    slug: rec.nfcSlug || rec.id,
    label: firstLabel,
    fullName: rec.name,
    role: rec.role,
    department: rec.department,
    company: 'N3Rah Tech',
    location: rec.location,
    email: rec.email,
    phone: rec.phone || '+91 98110 00000',
    whatsapp: rec.whatsapp || 'https://wa.me/919811000000',
    website: 'https://n3rah.vercel.app',
    tagline: rec.tagline || `${rec.role} · ${rec.location}`,
    specialties: rec.focusAreas.length > 0 ? rec.focusAreas : [rec.role],
    initials: rec.initials,
    photoUrl: rec.photoUrl || resolveDefaultPhoto(rec.name),
    cardSerial: rec.cardSerial || `N3R-TEAM-${rec.initials}`,
  };
}

function buildMergedRoster(records: TeamMemberRecord[]): {
  team: StudioMember[];
  nfcCards: NfcCardProfile[];
} {
  if (records.length === 0) {
    return { team: STUDIO_TEAM, nfcCards: TEAM_NFC_CARDS };
  }

  const sorted = [...records].sort(
    (a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)
  );

  // Merge Firestore active profiles with built-in defaults (Firestore overrides matching names/slugs)
  const fsNames = new Set(sorted.map((r) => r.name.trim().toLowerCase()));
  const fsSlugs = new Set(
    sorted
      .filter((r) => r.nfcEnabled && r.nfcSlug)
      .map((r) => r.nfcSlug.trim().toLowerCase())
  );

  const fsTeamMembers = sorted.map(recordToStudioMember);
  const remainingDefaults = STUDIO_TEAM.filter(
    (d) => !fsNames.has(d.name.trim().toLowerCase())
  );

  const fsNfcCards = sorted
    .filter((r) => r.nfcEnabled && r.nfcSlug)
    .map(recordToNfcCard);
  const remainingDefaultCards = TEAM_NFC_CARDS.filter(
    (c) =>
      !fsSlugs.has(c.slug.trim().toLowerCase()) &&
      !fsNames.has(c.fullName.trim().toLowerCase())
  );

  return {
    team: [...fsTeamMembers, ...remainingDefaults],
    nfcCards: [...fsNfcCards, ...remainingDefaultCards],
  };
}

export function usePublicTeamRoster(): PublicRosterState {
  const [state, setState] = useState<PublicRosterState>({
    team: STUDIO_TEAM,
    nfcCards: TEAM_NFC_CARDS,
    loading: true,
  });

  useEffect(() => {
    let active = true;
    const teamQuery = query(
      collection(db, 'team_members'),
      where('isActive', '==', true),
      limit(50)
    );

    getDocs(teamQuery)
      .then(async (snap) => {
        if (!active) return;
        const rawRecords = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<TeamMemberRecord, 'id'>),
        }));
        const records = await Promise.all(
          rawRecords.map(async (rec) => {
            if (!isTeamPhotoRef(rec.photoUrl)) return rec;
            const resolved = await resolveTeamPhotoUrl(rec.photoUrl);
            return { ...rec, photoUrl: resolved || '' };
          })
        );
        if (!active) return;
        const merged = buildMergedRoster(records);
        setState({
          team: merged.team,
          nfcCards: merged.nfcCards,
          loading: false,
        });
      })
      .catch(() => {
        if (!active) return;
        // Gracefully fall back to built-in studio defaults on network/offline failure
        setState({
          team: STUDIO_TEAM,
          nfcCards: TEAM_NFC_CARDS,
          loading: false,
        });
      });

    return () => {
      active = false;
    };
  }, []);

  return state;
}
