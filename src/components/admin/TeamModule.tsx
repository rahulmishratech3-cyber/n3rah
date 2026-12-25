import { DragEvent, FormEvent, useMemo, useRef, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  CheckCircle2,
  CreditCard,
  DownloadCloud,
  Eye,
  EyeOff,
  ImageIcon,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import {
  STUDIO_TEAM,
  TEAM_NFC_CARDS,
  TEAM_PORTRAIT_PRESETS,
} from '../../data/editorialData';
import { auth, db, handleFirestoreError, OperationType } from '../../firebase';
import {
  deleteTeamPhotoByRef,
  isTeamPhotoRef,
  uploadTeamPhoto,
  useResolvedPhotoUrl,
} from '../../services/teamPhotos';
import { TeamDepartment, TeamMemberRecord } from '../../types';
import {
  CompressedPortraitResult,
  compressPortraitFile,
  formatBytesKb,
} from '../../utils/imageUpload';

function TeamMemberAvatar({
  photoUrl,
  name,
  initials,
  className,
  fallbackClassName,
}: {
  photoUrl?: string;
  name: string;
  initials: string;
  className: string;
  fallbackClassName: string;
}) {
  const resolved = useResolvedPhotoUrl(photoUrl);
  if (resolved) {
    return (
      <img
        src={resolved}
        alt={name}
        className={className}
      />
    );
  }
  return <div className={fallbackClassName}>{initials}</div>;
}

interface TeamModuleProps {
  teamMembers: TeamMemberRecord[];
}

const DEPARTMENTS: TeamDepartment[] = [
  'Founding Leadership',
  'Engineering & Architecture',
  'Product & Delivery',
  'Design & Growth',
  'Operations',
];

function deriveInitials(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);
  if (cleaned.length === 0) return 'TM';
  if (cleaned.length === 1) return cleaned[0].slice(0, 2).toUpperCase();
  return (cleaned[0][0] + cleaned[cleaned.length - 1][0]).toUpperCase();
}

function slugifyName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

function normalizeWhatsapp(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed.slice(0, 160);
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';
  return `https://wa.me/${digits}`.slice(0, 160);
}

export function TeamModule({ teamMembers }: TeamModuleProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'active' | 'hidden'>('all');

  // Editor Modal State
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState<TeamDepartment>('Engineering & Architecture');
  const [location, setLocation] = useState('Delhi NCR, India');
  const [initials, setInitials] = useState('');
  const [initialsTouched, setInitialsTouched] = useState(false);
  const [photoUrl, setPhotoUrl] = useState('');
  const [originalPhotoUrl, setOriginalPhotoUrl] = useState('');
  const [pendingUpload, setPendingUpload] = useState<CompressedPortraitResult | null>(null);
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [bio, setBio] = useState('');
  const [focusAreasInput, setFocusAreasInput] = useState('');
  const [email, setEmail] = useState('n3rah.tech3@gmail.com');
  const [phone, setPhone] = useState('+91 98110 00000');
  const [whatsapp, setWhatsapp] = useState('https://wa.me/919811000000');
  const [nfcEnabled, setNfcEnabled] = useState(true);
  const [nfcSlug, setNfcSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [cardSerial, setCardSerial] = useState('');
  const [tagline, setTagline] = useState('');
  const [displayOrder, setDisplayOrder] = useState<number>(10);
  const [isActive, setIsActive] = useState(true);

  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [seedingDefaults, setSeedingDefaults] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState('');

  const showFeedback = (msg: string) => {
    setFeedbackBanner(msg);
    window.setTimeout(() => {
      setFeedbackBanner((prev) => (prev === msg ? '' : prev));
    }, 3500);
  };

  const openNewMemberModal = () => {
    const nextNum = String(teamMembers.length + TEAM_NFC_CARDS.length + 1).padStart(3, '0');
    setEditingId(null);
    setName('');
    setRole('');
    setDepartment('Engineering & Architecture');
    setLocation('Delhi NCR, India');
    setInitials('');
    setInitialsTouched(false);
    setPhotoUrl('');
    setOriginalPhotoUrl('');
    setPendingUpload(null);
    setPhotoError('');
    setIsDraggingPhoto(false);
    setBio('');
    setFocusAreasInput('React & TypeScript, Cloud Architecture, API Systems');
    setEmail('n3rah.tech3@gmail.com');
    setPhone('+91 98110 00000');
    setWhatsapp('https://wa.me/919811000000');
    setNfcEnabled(true);
    setNfcSlug('');
    setSlugTouched(false);
    setCardSerial(`N3R-TEAM-${nextNum}`);
    setTagline('');
    setDisplayOrder((teamMembers.length + 1) * 10);
    setIsActive(true);
    setFormError('');
    setEditorOpen(true);
  };

  const openEditMemberModal = (member: TeamMemberRecord) => {
    setEditingId(member.id);
    setName(member.name);
    setRole(member.role);
    setDepartment(member.department);
    setLocation(member.location);
    setInitials(member.initials);
    setInitialsTouched(true);
    setPhotoUrl(member.photoUrl || '');
    setOriginalPhotoUrl(member.photoUrl || '');
    setPendingUpload(null);
    setPhotoError('');
    setIsDraggingPhoto(false);
    setBio(member.bio);
    setFocusAreasInput(member.focusAreas.join(', '));
    setEmail(member.email);
    setPhone(member.phone || '');
    setWhatsapp(member.whatsapp || '');
    setNfcEnabled(member.nfcEnabled);
    setNfcSlug(member.nfcSlug || '');
    setSlugTouched(true);
    setCardSerial(member.cardSerial || '');
    setTagline(member.tagline || '');
    setDisplayOrder(Number.isFinite(member.displayOrder) ? member.displayOrder : 10);
    setIsActive(member.isActive);
    setFormError('');
    setEditorOpen(true);
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (!initialsTouched) {
      setInitials(deriveInitials(val));
    }
    if (!slugTouched) {
      setNfcSlug(slugifyName(val));
    }
  };

  const handlePhotoFileSelected = async (file: File | null | undefined) => {
    if (!file) return;
    setPhotoError('');
    setProcessingPhoto(true);
    try {
      const compressed = await compressPortraitFile(file);
      setPendingUpload(compressed);
    } catch (err) {
      setPhotoError(
        err instanceof Error
          ? err.message
          : 'Could not process the selected image.'
      );
    } finally {
      setProcessingPhoto(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handlePhotoDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingPhoto(false);
    const file = e.dataTransfer.files?.[0];
    void handlePhotoFileSelected(file);
  };

  const handleSaveMember = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanName = name.trim().slice(0, 120);
    const cleanRole = role.trim().slice(0, 140);
    const cleanLocation = location.trim().slice(0, 100);
    let cleanPhotoUrl = photoUrl.trim().slice(0, 300);
    const cleanBio = bio.trim().slice(0, 800);
    const cleanEmail = email.trim().toLowerCase().slice(0, 160);
    const cleanPhone = phone.trim().slice(0, 32);
    const cleanWhatsapp = normalizeWhatsapp(whatsapp);
    const cleanInitials = (initials.trim() || deriveInitials(cleanName))
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 4);

    const parsedFocusAreas = focusAreasInput
      .split(',')
      .map((item) => item.trim().slice(0, 60))
      .filter((item) => item.length >= 1)
      .slice(0, 6);

    const cleanSlug = nfcEnabled
      ? (slugifyName(nfcSlug || cleanName) || `member-${Date.now().toString(36)}`).slice(0, 80)
      : '';
    const cleanSerial = nfcEnabled
      ? (cardSerial.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '') || `N3R-TEAM-${String(teamMembers.length + 1).padStart(3, '0')}`).slice(0, 40)
      : '';
    const cleanTagline = (tagline.trim() || `${cleanRole} · ${cleanLocation}`).slice(0, 180);
    const safeOrder = Math.max(0, Math.min(999, Math.round(Number(displayOrder) || 0)));

    if (cleanName.length < 2) {
      setFormError('Please enter a full name (at least 2 characters).');
      return;
    }
    if (cleanRole.length < 2) {
      setFormError('Please enter a role or job title (at least 2 characters).');
      return;
    }
    if (cleanLocation.length < 2) {
      setFormError('Please enter a studio location (at least 2 characters).');
      return;
    }
    if (cleanInitials.length < 1) {
      setFormError('Initials must contain 1 to 4 letters or numbers.');
      return;
    }
    if (cleanBio.length < 5) {
      setFormError('Please enter a short biography (at least 5 characters).');
      return;
    }
    if (parsedFocusAreas.length < 1) {
      setFormError('Please enter at least one specialty (separated by commas).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Please enter a valid work email address.');
      return;
    }

    setSaving(true);
    let newlyUploadedRef: string | null = null;
    try {
      if (pendingUpload) {
        newlyUploadedRef = await uploadTeamPhoto(pendingUpload);
        cleanPhotoUrl = newlyUploadedRef;
      }

      if (editingId) {
        await updateDoc(doc(db, 'team_members', editingId), {
          name: cleanName,
          role: cleanRole,
          department,
          location: cleanLocation,
          initials: cleanInitials,
          photoUrl: cleanPhotoUrl,
          bio: cleanBio,
          focusAreas: parsedFocusAreas,
          email: cleanEmail,
          phone: cleanPhone,
          whatsapp: cleanWhatsapp,
          nfcEnabled,
          nfcSlug: cleanSlug,
          cardSerial: cleanSerial,
          tagline: cleanTagline,
          displayOrder: safeOrder,
          isActive,
          updatedAt: serverTimestamp(),
        });
        // Clean up replaced or cleared previous uploaded photo doc
        if (
          isTeamPhotoRef(originalPhotoUrl) &&
          originalPhotoUrl !== cleanPhotoUrl
        ) {
          void deleteTeamPhotoByRef(originalPhotoUrl);
        }
        showFeedback(`Updated ${cleanName} on the studio roster.`);
      } else {
        await addDoc(collection(db, 'team_members'), {
          name: cleanName,
          role: cleanRole,
          department,
          location: cleanLocation,
          initials: cleanInitials,
          photoUrl: cleanPhotoUrl,
          bio: cleanBio,
          focusAreas: parsedFocusAreas,
          email: cleanEmail,
          phone: cleanPhone,
          whatsapp: cleanWhatsapp,
          nfcEnabled,
          nfcSlug: cleanSlug,
          cardSerial: cleanSerial,
          tagline: cleanTagline,
          displayOrder: safeOrder,
          isActive,
          createdBy: auth.currentUser?.uid || 'admin',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showFeedback(`Added ${cleanName} to the N3Rah Tech team.`);
      }
      setPendingUpload(null);
      setEditorOpen(false);
    } catch (err) {
      if (newlyUploadedRef) {
        void deleteTeamPhotoByRef(newlyUploadedRef);
      }
      handleFirestoreError(
        err,
        editingId ? OperationType.UPDATE : OperationType.CREATE,
        editingId ? `team_members/${editingId}` : 'team_members'
      );
      setFormError('Could not save team member. Please check fields and retry.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (member: TeamMemberRecord) => {
    setTogglingId(member.id);
    try {
      await updateDoc(doc(db, 'team_members', member.id), {
        isActive: !member.isActive,
        updatedAt: serverTimestamp(),
      });
      showFeedback(
        !member.isActive
          ? `${member.name} is now live on the public Team page.`
          : `${member.name} has been hidden from the public website.`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `team_members/${member.id}`);
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteMember = async (member: TeamMemberRecord) => {
    try {
      await deleteDoc(doc(db, 'team_members', member.id));
      if (isTeamPhotoRef(member.photoUrl)) {
        void deleteTeamPhotoByRef(member.photoUrl);
      }
      setConfirmDeleteId(null);
      showFeedback(`Removed ${member.name} from the team roster.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `team_members/${member.id}`);
    }
  };

  // Explicit admin action to import the 6 built-in studio profiles into Firestore for full editing
  const handleImportStudioDefaults = async () => {
    if (seedingDefaults || !auth.currentUser) return;
    setSeedingDefaults(true);
    const adminUid = auth.currentUser.uid;
    try {
      const existingNames = new Set(
        teamMembers.map((m) => m.name.trim().toLowerCase())
      );
      let importedCount = 0;
      for (let i = 0; i < STUDIO_TEAM.length; i++) {
        const preset = STUDIO_TEAM[i];
        if (existingNames.has(preset.name.trim().toLowerCase())) continue;

        const matchedCard = preset.nfcPresetId
          ? TEAM_NFC_CARDS.find((c) => c.id === preset.nfcPresetId)
          : undefined;

        await addDoc(collection(db, 'team_members'), {
          name: preset.name,
          role: preset.role,
          department: preset.department,
          location: preset.location,
          initials: preset.initials,
          photoUrl: preset.photoUrl || '',
          bio: preset.bio,
          focusAreas: preset.focusAreas.slice(0, 6),
          email: preset.email.toLowerCase(),
          phone: matchedCard?.phone || '+91 98110 00000',
          whatsapp: matchedCard?.whatsapp || 'https://wa.me/919811000000',
          nfcEnabled: Boolean(matchedCard),
          nfcSlug: matchedCard?.slug || '',
          cardSerial: matchedCard?.cardSerial || '',
          tagline: matchedCard?.tagline || `${preset.role} · ${preset.location}`,
          displayOrder: (i + 1) * 10,
          isActive: true,
          createdBy: adminUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        importedCount++;
      }
      showFeedback(
        importedCount > 0
          ? `Imported ${importedCount} default studio profiles into Firestore.`
          : 'All default studio profiles are already in your Firestore roster.'
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'team_members');
    } finally {
      setSeedingDefaults(false);
    }
  };

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...teamMembers]
      .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999))
      .filter((m) => {
        if (departmentFilter !== 'all' && m.department !== departmentFilter) {
          return false;
        }
        if (visibilityFilter === 'active' && !m.isActive) return false;
        if (visibilityFilter === 'hidden' && m.isActive) return false;
        if (!q) return true;
        return (
          m.name.toLowerCase().includes(q) ||
          m.role.toLowerCase().includes(q) ||
          m.department.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          m.focusAreas.some((f) => f.toLowerCase().includes(q))
        );
      });
  }, [teamMembers, searchQuery, departmentFilter, visibilityFilter]);

  const activeCount = teamMembers.filter((m) => m.isActive).length;
  const nfcCount = teamMembers.filter((m) => m.isActive && m.nfcEnabled).length;
  const departmentsCovered = new Set(teamMembers.map((m) => m.department)).size;
  const missingDefaultsCount = useMemo(() => {
    const existingNames = new Set(
      teamMembers.map((m) => m.name.trim().toLowerCase())
    );
    return STUDIO_TEAM.filter(
      (preset) => !existingNames.has(preset.name.trim().toLowerCase())
    ).length;
  }, [teamMembers]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-950 tracking-tight">
            Team Members & NFC Directory
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Add, edit, hide, or remove N3Rah Tech team members. Active profiles
            publish live to <span className="font-mono text-xs">/team</span> and
            enabled passes appear on{' '}
            <span className="font-mono text-xs">/nfc-card</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {missingDefaultsCount > 0 && (
            <button
              type="button"
              disabled={seedingDefaults}
              onClick={handleImportStudioDefaults}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <DownloadCloud className="w-4 h-4" />
              {seedingDefaults
                ? 'Importing...'
                : `Import Default Profiles (${missingDefaultsCount})`}
            </button>
          )}
          <button
            type="button"
            onClick={openNewMemberModal}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B2A52] hover:bg-blue-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Team Member
          </button>
        </div>
      </div>

      {feedbackBanner && (
        <div className="flex items-center gap-2 px-4 py-3 text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedbackBanner}</span>
        </div>
      )}

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Managed Team Profiles</div>
          <div className="font-mono text-2xl font-bold text-slate-950 mt-1 tabular-nums">
            {teamMembers.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Stored in Firestore
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Live on /team</div>
          <div className="font-mono text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
            {activeCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {teamMembers.length - activeCount} hidden draft
            {teamMembers.length - activeCount === 1 ? '' : 's'}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Active NFC Cards</div>
          <div className="font-mono text-2xl font-bold text-blue-700 mt-1 tabular-nums">
            {nfcCount}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Live tap links & .vcf passes
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Departments Active</div>
          <div className="font-mono text-2xl font-bold text-slate-950 mt-1 tabular-nums">
            {departmentsCovered}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Out of {DEPARTMENTS.length} studio tracks
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, role, specialty, or email..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-blue-600"
          >
            <option value="all">All Departments</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <select
            value={visibilityFilter}
            onChange={(e) =>
              setVisibilityFilter(e.target.value as 'all' | 'active' | 'hidden')
            }
            className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-blue-600"
          >
            <option value="all">All Visibility</option>
            <option value="active">Publicly Visible</option>
            <option value="hidden">Hidden / Archived</option>
          </select>
        </div>
      </div>

      {/* Team Members Directory List */}
      {teamMembers.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 mx-auto flex items-center justify-center">
            <UserPlus className="w-6 h-6" />
          </div>
          <div className="max-w-lg mx-auto space-y-1.5">
            <h2 className="font-display text-lg font-semibold text-slate-950">
              No custom team members saved yet
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your public <span className="font-mono text-xs">/team</span> and{' '}
              <span className="font-mono text-xs">/nfc-card</span> pages currently
              show the built-in studio defaults. Add a new team member right away
              or import the default roster to edit existing founders and pods.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={openNewMemberModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0B2A52] hover:bg-blue-900 rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add First Team Member
            </button>
            <button
              type="button"
              disabled={seedingDefaults}
              onClick={handleImportStudioDefaults}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
            >
              <DownloadCloud className="w-4 h-4" />
              {seedingDefaults ? 'Importing...' : 'Import 6 Default Profiles'}
            </button>
          </div>
        </div>
      ) : filteredMembers.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
          No team members match your current search or department filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredMembers.map((member) => (
            <article
              key={member.id}
              className={`bg-white border rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                member.isActive
                  ? 'border-slate-200'
                  : 'border-slate-200 bg-slate-50/75 opacity-80'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <TeamMemberAvatar
                      photoUrl={member.photoUrl}
                      name={member.name}
                      initials={member.initials}
                      className="w-12 h-12 rounded-lg object-cover object-top border border-slate-200 shrink-0"
                      fallbackClassName="w-12 h-12 rounded-lg bg-[#0B2A52] text-white font-display text-sm font-bold flex items-center justify-center shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display text-base font-semibold text-slate-950 truncate">
                          {member.name}
                        </h3>
                        <span
                          className={`text-[11px] font-mono px-1.5 py-0.5 rounded ${
                            member.isActive
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {member.isActive ? 'Live' : 'Hidden'}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-blue-700 truncate">
                        {member.role}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 mt-0.5">
                        <span>{member.department}</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {member.location}
                        </span>
                        <span className="font-mono">Order #{member.displayOrder}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {member.bio}
                </p>

                <div className="text-xs text-slate-700 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2">
                  <span className="text-slate-500 font-medium">Focus: </span>
                  {member.focusAreas.join(' · ')}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{member.email}</span>
                  </span>
                  {member.phone && (
                    <span className="inline-flex items-center gap-1.5 font-mono">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {member.phone}
                    </span>
                  )}
                  {member.nfcEnabled && member.nfcSlug && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-blue-700">
                      <CreditCard className="w-3.5 h-3.5 shrink-0" />
                      /nfc-card/{member.nfcSlug}
                      {member.cardSerial ? ` (${member.cardSerial})` : ''}
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={togglingId === member.id}
                  onClick={() => handleToggleActive(member)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer disabled:opacity-50"
                >
                  {member.isActive ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      Hide from Site
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      Publish Live
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditMemberModal(member)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>

                  {confirmDeleteId === member.id ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDeleteMember(member)}
                        className="px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(member.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add / Edit Team Member Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="team-member-modal-title"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4 z-10">
              <div>
                <h2
                  id="team-member-modal-title"
                  className="font-display text-lg font-bold text-slate-950"
                >
                  {editingId ? 'Edit Team Member' : 'Add New Team Member'}
                </h2>
                <p className="text-xs text-slate-500">
                  Saved directly to Firestore and synced with the Team & NFC Card
                  pages.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMember} className="p-6 space-y-5">
              {formError && (
                <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-6">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Full Name / Pod Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g., Aarav Sharma"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Avatar Initials *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={4}
                    value={initials}
                    onChange={(e) => {
                      setInitialsTouched(true);
                      setInitials(
                        e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '')
                      );
                    }}
                    placeholder="AS"
                    className="w-full px-3 py-2 text-xs font-mono uppercase border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              {/* Portrait Photo Uploader, URL & Preview */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingPhoto(true);
                }}
                onDragLeave={() => setIsDraggingPhoto(false)}
                onDrop={handlePhotoDrop}
                className={`border rounded-xl p-4 space-y-3.5 transition-colors ${
                  isDraggingPhoto
                    ? 'bg-blue-50/70 border-blue-500 border-dashed'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="relative shrink-0 self-start">
                    {pendingUpload ? (
                      <img
                        src={pendingUpload.dataUrl}
                        alt={name || 'Uploaded portrait preview'}
                        className="w-20 h-20 rounded-xl object-cover object-top border-2 border-emerald-500 bg-white"
                      />
                    ) : (
                      <TeamMemberAvatar
                        photoUrl={photoUrl.trim()}
                        name={name || 'Team member preview'}
                        initials={initials || deriveInitials(name)}
                        className="w-20 h-20 rounded-xl object-cover object-top border border-slate-300 bg-white"
                        fallbackClassName="w-20 h-20 rounded-xl bg-[#0B2A52] text-white font-display text-lg font-bold flex items-center justify-center"
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                        <ImageIcon className="w-3.5 h-3.5 text-blue-700" />
                        Portrait Photo
                      </span>
                      {pendingUpload && (
                        <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                          Ready · {formatBytesKb(pendingUpload.byteSize)} ({pendingUpload.width}×{pendingUpload.height})
                        </span>
                      )}
                      {!pendingUpload && isTeamPhotoRef(photoUrl) && (
                        <span className="text-[11px] font-medium text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md">
                          Uploaded Photo Active
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        className="hidden"
                        onChange={(e) => void handlePhotoFileSelected(e.target.files?.[0])}
                      />
                      <button
                        type="button"
                        disabled={processingPhoto}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0B2A52] hover:bg-blue-900 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {processingPhoto ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                        {processingPhoto ? 'Processing...' : 'Upload Image'}
                      </button>

                      {(photoUrl || pendingUpload) && (
                        <button
                          type="button"
                          onClick={() => {
                            setPendingUpload(null);
                            setPhotoUrl('');
                            setPhotoError('');
                          }}
                          className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg cursor-pointer"
                        >
                          Remove Photo
                        </button>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-500">
                      Upload or drag &amp; drop a JPG, PNG, or WebP photo — it is automatically cropped and optimized for crisp loading.
                    </p>

                    {photoError && (
                      <p className="text-[11px] text-red-700 bg-red-50 border border-red-200 rounded-md px-2.5 py-1.5">
                        {photoError}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Or paste an image URL
                  </label>
                  <input
                    type="text"
                    maxLength={300}
                    value={isTeamPhotoRef(photoUrl) ? '' : photoUrl}
                    onChange={(e) => {
                      setPendingUpload(null);
                      setPhotoError('');
                      setPhotoUrl(e.target.value);
                    }}
                    placeholder={
                      isTeamPhotoRef(photoUrl)
                        ? 'Using uploaded portrait — paste a URL here to replace it'
                        : 'https://... or choose a studio portrait below'
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <div className="text-[11px] font-medium text-slate-600 mb-2">
                    Quick Pick Studio Portraits
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {TEAM_PORTRAIT_PRESETS.map((preset) => {
                      const active = !pendingUpload && photoUrl.trim() === preset.url;
                      return (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() => {
                            setPendingUpload(null);
                            setPhotoError('');
                            setPhotoUrl(preset.url);
                          }}
                          className={`group flex items-center gap-2 pr-2.5 pl-1 py-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                            active
                              ? 'border-blue-600 bg-blue-50 text-blue-900'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <img
                            src={preset.url}
                            alt={preset.label}
                            className="w-6 h-6 rounded-md object-cover object-top"
                          />
                          <span>{preset.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Role / Designation *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g., Senior Full-Stack Engineer"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Department *
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value as TeamDepartment)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Location *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Delhi NCR, India"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="member@n3rah.tech"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    maxLength={32}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98110 00000"
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Biography / Responsibilities *
                </label>
                <textarea
                  required
                  rows={3}
                  maxLength={800}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Briefly describe what this team member architects, leads, or delivers for clients..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Core Specialties (comma-separated, up to 6) *
                </label>
                <input
                  type="text"
                  required
                  value={focusAreasInput}
                  onChange={(e) => setFocusAreasInput(e.target.value)}
                  placeholder="Next.js & React, PostgreSQL, Cloud DevOps"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              {/* NFC Digital Contact Card Settings */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-900">
                      Official Team NFC Digital Card
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Publishes an interactive tap pass, QR code, and .vcf
                      download on <span className="font-mono">/nfc-card</span>.
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={nfcEnabled}
                      onChange={(e) => setNfcEnabled(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                    />
                    Enable NFC Card
                  </label>
                </div>

                {nfcEnabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        NFC URL Slug
                      </label>
                      <input
                        type="text"
                        maxLength={80}
                        value={nfcSlug}
                        onChange={(e) => {
                          setSlugTouched(true);
                          setNfcSlug(slugifyName(e.target.value));
                        }}
                        placeholder="aarav-sharma"
                        className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                      />
                      <p className="text-[11px] text-slate-500 mt-1 font-mono truncate">
                        /nfc-card/{nfcSlug || 'member-slug'}
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Card Serial ID
                      </label>
                      <input
                        type="text"
                        maxLength={40}
                        value={cardSerial}
                        onChange={(e) =>
                          setCardSerial(
                            e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '')
                          )
                        }
                        placeholder="N3R-TEAM-005"
                        className="w-full px-3 py-2 text-xs font-mono uppercase border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        WhatsApp Link or Phone
                      </label>
                      <input
                        type="text"
                        maxLength={160}
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="https://wa.me/919811000000"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Card Tagline
                      </label>
                      <input
                        type="text"
                        maxLength={180}
                        value={tagline}
                        onChange={(e) => setTagline(e.target.value)}
                        placeholder="Full-Stack Systems · Cloud & Security"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />
                  Publish live on public website
                </label>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setEditorOpen(false)}
                    className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 border border-slate-300 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 text-xs font-semibold text-white bg-[#0B2A52] hover:bg-blue-900 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {saving
                      ? 'Saving...'
                      : editingId
                      ? 'Save Changes'
                      : 'Add Team Member'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
