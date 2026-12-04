import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  DEFAULT_COMPANY_SETTINGS,
  DEFAULT_PORTFOLIO_PROJECTS,
  DEFAULT_SERVICES,
} from '../constants/branding';
import { DEFAULT_CMS_CONFIG, mergeWithDefaultCms } from '../constants/cmsDefaults';
import type {
  SiteCmsConfig,
  SiteCmsVersionRecord,
} from '../types/cms';
import type {
  ClientRecord,
  CompanySettings,
  ContactMessage,
  ContactMessageStatus,
  MediaAsset,
  PortfolioProject,
  QuoteRequest,
  QuoteStatus,
  RealProject,
  ServiceItem,
} from '../types/nexo';
import { resolveSafeCmsLink, sanitizeHexColor } from './cmsTheme';
import { sanitizeHttpUrl } from './media';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
} as const;

export type OperationTypeValue = (typeof OperationType)[keyof typeof OperationType];

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationTypeValue;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationTypeValue,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firebase connection failed: client is offline.');
    }
    return false;
  }
}

export function isAuthorizedAdminUser(user: User | null): boolean {
  if (!user || !user.emailVerified) return false;
  return user.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase();
}

export async function checkAdminAccess(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase()) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch {
    return false;
  }
}

export async function signInAdminWithGoogle(): Promise<User> {
  googleProvider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

// --- Media Asset Resolution Cache ---

const mediaCache = new Map<string, string>();
const mediaInFlight = new Map<string, Promise<string>>();

export function extractMediaAssetId(src: string): string | null {
  const match = /^media:\/\/([a-zA-Z0-9_-]+)$/.exec(src.trim());
  return match ? match[1] : null;
}

export async function resolveMediaUrl(src: string): Promise<string> {
  if (!src) return '';
  const assetId = extractMediaAssetId(src);
  if (!assetId) {
    if (/^data:image\//i.test(src.trim())) return src.trim();
    return sanitizeHttpUrl(src) || (src.startsWith('/') ? src : '');
  }

  const cached = mediaCache.get(assetId);
  if (cached) return cached;

  const pending = mediaInFlight.get(assetId);
  if (pending) return pending;

  const task = (async () => {
    try {
      const snap = await getDoc(doc(db, 'media_assets', assetId));
      if (snap.exists()) {
        const data = snap.data() as MediaAsset;
        if (typeof data.dataUrl === 'string' && data.dataUrl.startsWith('data:image/')) {
          mediaCache.set(assetId, data.dataUrl);
          return data.dataUrl;
        }
      }
      return '';
    } catch {
      return '';
    } finally {
      mediaInFlight.delete(assetId);
    }
  })();

  mediaInFlight.set(assetId, task);
  return task;
}

export async function preloadPublishedMediaAssets(): Promise<void> {
  try {
    const q = query(collection(db, 'media_assets'), where('published', '==', true));
    const snap = await getDocs(q);
    for (const d of snap.docs) {
      const data = d.data() as MediaAsset;
      if (typeof data.dataUrl === 'string' && data.dataUrl.startsWith('data:image/')) {
        mediaCache.set(d.id, data.dataUrl);
      }
    }
  } catch {
    // Graceful silent cache warmup fallback
  }
}

// --- Public Data Fetchers ---

export async function fetchCompanySettings(): Promise<CompanySettings> {
  const path = 'company_settings/main';
  try {
    const snap = await getDoc(doc(db, 'company_settings', 'main'));
    if (!snap.exists()) {
      return DEFAULT_COMPANY_SETTINGS;
    }
    const raw = snap.data() as Omit<CompanySettings, 'id'>;
    return {
      ...DEFAULT_COMPANY_SETTINGS,
      ...raw,
      commercialPhone: raw.commercialPhone || '',
      id: snap.id,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchPublicServices(): Promise<ServiceItem[]> {
  const path = 'services';
  try {
    const q = query(collection(db, 'services'), orderBy('order', 'asc'));
    const snap = await getDocs(q);
    if (snap.empty) {
      return DEFAULT_SERVICES.map((s) => ({ ...s }));
    }
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ServiceItem, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublicPortfolio(): Promise<PortfolioProject[]> {
  const path = 'portfolio_projects';
  try {
    const q = query(collection(db, 'portfolio_projects'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    if (snap.empty) {
      return DEFAULT_PORTFOLIO_PROJECTS.map((p) => ({ ...p }));
    }
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<PortfolioProject, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

function sortRealProjects(items: RealProject[]): RealProject[] {
  return [...items].sort((a, b) => {
    const orderDiff = (Number(a.order) || 0) - (Number(b.order) || 0);
    if (orderDiff !== 0) return orderDiff;
    const aMs = (a.createdAt as { toMillis?: () => number })?.toMillis?.() ?? 0;
    const bMs = (b.createdAt as { toMillis?: () => number })?.toMillis?.() ?? 0;
    return bMs - aMs;
  });
}

export async function fetchPublicRealProjects(): Promise<RealProject[]> {
  const path = 'real_projects';
  try {
    const q = query(collection(db, 'real_projects'), where('status', '==', 'publicado'));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<RealProject, 'id'>),
    }));
    // Warm published media cache in background so cards & galleries render cleanly
    void preloadPublishedMediaAssets();
    return sortRealProjects(items);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// --- Visitor Quote Submission (Create-Only) ---

export interface NewQuotePayload {
  name: string;
  company: string;
  email: string;
  whatsapp: string;
  siteType: string;
  projectGoal: string;
  description: string;
  features: string[];
  deadline: string;
  budgetRange: string;
  referenceImages: string[];
}

export async function submitQuoteRequest(payload: NewQuotePayload): Promise<string> {
  const id = `quote_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `quote_requests/${id}`;
  try {
    await setDoc(doc(db, 'quote_requests', id), {
      name: payload.name.trim().slice(0, 120),
      company: payload.company.trim().slice(0, 120),
      email: payload.email.trim().slice(0, 150),
      whatsapp: payload.whatsapp.trim().slice(0, 40),
      siteType: payload.siteType.trim().slice(0, 120),
      projectGoal: payload.projectGoal.trim().slice(0, 200),
      description: payload.description.trim().slice(0, 3000),
      features: payload.features.slice(0, 20).map((f) => f.trim().slice(0, 120)),
      deadline: payload.deadline.trim().slice(0, 100),
      budgetRange: payload.budgetRange.trim().slice(0, 100),
      referenceImages: payload.referenceImages.slice(0, 3),
      status: 'novo',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Visitor Contact Message (Create-Only) ---

function generateProtocol(prefix: 'MSG'): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `NX-${prefix}-${y}${m}${d}-${rand}`;
}

export interface NewContactMessagePayload {
  name: string;
  email: string;
  whatsapp: string;
  subject: string;
  message: string;
}

export async function submitContactMessage(
  payload: NewContactMessagePayload
): Promise<{ id: string; protocol: string }> {
  const id = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const protocol = generateProtocol('MSG');
  const path = `contact_messages/${id}`;

  try {
    await setDoc(doc(db, 'contact_messages', id), {
      protocol,
      name: payload.name.trim().slice(0, 120),
      email: payload.email.trim().slice(0, 150),
      whatsapp: payload.whatsapp.trim().slice(0, 40),
      subject: payload.subject.trim().slice(0, 100),
      message: payload.message.trim().slice(0, 3000),
      status: 'nao_lida',
      archived: false,
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, protocol };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Admin Operations (Protected by Firestore Security Rules) ---

export async function seedInitialCatalogIfEmpty(): Promise<void> {
  try {
    const batch = writeBatch(db);
    let hasWrites = false;

    const settingsSnap = await getDoc(doc(db, 'company_settings', 'main'));
    if (!settingsSnap.exists()) {
      const { id: _id, ...rest } = DEFAULT_COMPANY_SETTINGS;
      batch.set(doc(db, 'company_settings', 'main'), {
        ...rest,
        updatedAt: serverTimestamp(),
      });
      hasWrites = true;
    }

    const servicesSnap = await getDocs(collection(db, 'services'));
    if (servicesSnap.empty) {
      for (const svc of DEFAULT_SERVICES) {
        const { id, ...rest } = svc;
        batch.set(doc(db, 'services', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      hasWrites = true;
    }

    const portfolioSnap = await getDocs(collection(db, 'portfolio_projects'));
    if (portfolioSnap.empty) {
      for (const proj of DEFAULT_PORTFOLIO_PROJECTS) {
        const { id, ...rest } = proj;
        batch.set(doc(db, 'portfolio_projects', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      hasWrites = true;
    }

    if (hasWrites) {
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'initial_seed');
  }
}

export async function adminUploadMediaAsset(params: {
  dataUrl: string;
  altText: string;
  contentType: 'image/webp' | 'image/jpeg' | 'image/png';
  sizeBytes: number;
  published: boolean;
  projectId?: string;
}): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Autenticação administrativa necessária para enviar imagens.');
  }
  const assetId = `asset_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `media_assets/${assetId}`;

  try {
    await setDoc(doc(db, 'media_assets', assetId), {
      dataUrl: params.dataUrl,
      altText: params.altText.trim().slice(0, 180),
      contentType: params.contentType,
      sizeBytes: params.sizeBytes,
      published: Boolean(params.published),
      projectId: (params.projectId || '').trim().slice(0, 128),
      uploadedBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    mediaCache.set(assetId, params.dataUrl);
    return `media://${assetId}`;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminFetchRealProjects(): Promise<RealProject[]> {
  const path = 'real_projects';
  try {
    const snap = await getDocs(collection(db, 'real_projects'));
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<RealProject, 'id'>),
    }));
    return sortRealProjects(items);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminSaveRealProject(
  project: Omit<RealProject, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || `rproj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `real_projects/${id}`;
  const isPublished = project.status === 'publicado';

  const cleanLiveUrl = sanitizeHttpUrl(project.liveUrl).slice(0, 400);
  const normalizeSrc = (src: string) => {
    const trimmed = src.trim();
    if (/^media:\/\/[a-zA-Z0-9_-]+$/.test(trimmed)) return trimmed.slice(0, 500);
    return sanitizeHttpUrl(trimmed).slice(0, 500);
  };

  const cleanCover = normalizeSrc(project.coverImage);
  const cleanGalleryUrls = project.galleryUrls.slice(0, 12).map(normalizeSrc).filter(Boolean);
  const cleanGalleryAlts = project.galleryAlts
    .slice(0, cleanGalleryUrls.length)
    .map((a) => a.trim().slice(0, 180));

  try {
    const payload = {
      title: project.title.trim().slice(0, 140),
      clientName: project.clientName.trim().slice(0, 120),
      authorizeClientName: Boolean(project.authorizeClientName),
      category: project.category.trim().slice(0, 80),
      summary: project.summary.trim().slice(0, 360),
      fullDescription: project.fullDescription.trim().slice(0, 4000),
      liveUrl: cleanLiveUrl,
      coverImage: cleanCover,
      coverAlt: project.coverAlt.trim().slice(0, 180),
      galleryUrls: cleanGalleryUrls,
      galleryAlts: cleanGalleryAlts,
      features: project.features
        .slice(0, 20)
        .map((f) => f.trim().slice(0, 120))
        .filter(Boolean),
      technologies: project.technologies
        .slice(0, 15)
        .map((t) => t.trim().slice(0, 60))
        .filter(Boolean),
      completionDate: project.completionDate.trim().slice(0, 40),
      order: Number(project.order) || 1,
      featured: Boolean(project.featured),
      status: project.status,
      updatedAt: serverTimestamp(),
    };

    if (existingId) {
      await updateDoc(doc(db, 'real_projects', id), payload);
    } else {
      await setDoc(doc(db, 'real_projects', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }

    // Sync published visibility of referenced uploaded media assets
    const assetIds = new Set<string>();
    const maybeCoverAsset = extractMediaAssetId(cleanCover);
    if (maybeCoverAsset) assetIds.add(maybeCoverAsset);
    cleanGalleryUrls.forEach((u) => {
      const aid = extractMediaAssetId(u);
      if (aid) assetIds.add(aid);
    });

    if (assetIds.size > 0) {
      const batch = writeBatch(db);
      assetIds.forEach((assetId) => {
        batch.update(doc(db, 'media_assets', assetId), {
          published: isPublished,
          projectId: id,
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit().catch((err) => {
        console.warn('Aviso ao sincronizar visibilidade das imagens:', err);
      });
    }

    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminDeleteRealProject(id: string): Promise<void> {
  const path = `real_projects/${id}`;
  try {
    await deleteDoc(doc(db, 'real_projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminFetchContactMessages(): Promise<ContactMessage[]> {
  const path = 'contact_messages';
  try {
    const q = query(collection(db, 'contact_messages'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ContactMessage, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminUpdateContactMessage(
  id: string,
  updates: {
    status: ContactMessageStatus;
    archived: boolean;
    adminNotes: string;
  }
): Promise<void> {
  const path = `contact_messages/${id}`;
  try {
    await updateDoc(doc(db, 'contact_messages', id), {
      status: updates.status,
      archived: Boolean(updates.archived),
      adminNotes: updates.adminNotes.trim().slice(0, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteContactMessage(id: string): Promise<void> {
  const path = `contact_messages/${id}`;
  try {
    await deleteDoc(doc(db, 'contact_messages', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminFetchQuotes(): Promise<QuoteRequest[]> {
  const path = 'quote_requests';
  try {
    const q = query(collection(db, 'quote_requests'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<QuoteRequest, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminUpdateQuote(
  id: string,
  status: QuoteStatus,
  adminNotes: string
): Promise<void> {
  const path = `quote_requests/${id}`;
  try {
    await updateDoc(doc(db, 'quote_requests', id), {
      status,
      adminNotes: adminNotes.slice(0, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteQuote(id: string): Promise<void> {
  const path = `quote_requests/${id}`;
  try {
    await deleteDoc(doc(db, 'quote_requests', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminFetchClients(): Promise<ClientRecord[]> {
  const path = 'clients';
  try {
    const q = query(collection(db, 'clients'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ClientRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminSaveClient(
  client: Omit<ClientRecord, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || `client_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `clients/${id}`;
  try {
    const payload = {
      name: client.name.trim().slice(0, 120),
      company: client.company.trim().slice(0, 120),
      email: client.email.trim().slice(0, 150),
      whatsapp: client.whatsapp.trim().slice(0, 40),
      projectTitle: client.projectTitle.trim().slice(0, 140),
      status: client.status,
      notes: client.notes.trim().slice(0, 2000),
      sourceQuoteId: client.sourceQuoteId.trim().slice(0, 128),
      updatedAt: serverTimestamp(),
    };
    if (existingId) {
      await updateDoc(doc(db, 'clients', id), payload);
    } else {
      await setDoc(doc(db, 'clients', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminDeleteClient(id: string): Promise<void> {
  const path = `clients/${id}`;
  try {
    await deleteDoc(doc(db, 'clients', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminSavePortfolioProject(
  project: Omit<PortfolioProject, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `portfolio_projects/${id}`;
  try {
    const payload = {
      title: project.title.trim().slice(0, 140),
      category: project.category.trim().slice(0, 80),
      description: project.description.trim().slice(0, 1200),
      isDemo: project.isDemo,
      demoType: project.demoType,
      liveUrl: sanitizeHttpUrl(project.liveUrl).slice(0, 300),
      imageKey: project.imageKey.trim().slice(0, 300),
      technologies: project.technologies.slice(0, 10).map((t) => t.trim().slice(0, 60)),
      featured: project.featured,
      updatedAt: serverTimestamp(),
    };
    if (existingId) {
      await updateDoc(doc(db, 'portfolio_projects', id), payload);
    } else {
      await setDoc(doc(db, 'portfolio_projects', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminDeletePortfolioProject(id: string): Promise<void> {
  const path = `portfolio_projects/${id}`;
  try {
    await deleteDoc(doc(db, 'portfolio_projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminSaveService(
  service: Omit<ServiceItem, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || `svc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `services/${id}`;
  try {
    const payload = {
      title: service.title.trim().slice(0, 120),
      category: service.category.trim().slice(0, 80),
      description: service.description.trim().slice(0, 800),
      highlights: service.highlights.slice(0, 8).map((h) => h.trim().slice(0, 200)),
      imageKey: service.imageKey.trim().slice(0, 250),
      order: Number(service.order) || 1,
      active: Boolean(service.active),
      updatedAt: serverTimestamp(),
    };
    if (existingId) {
      await updateDoc(doc(db, 'services', id), payload);
    } else {
      await setDoc(doc(db, 'services', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminDeleteService(id: string): Promise<void> {
  const path = `services/${id}`;
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminSaveCompanySettings(settings: CompanySettings): Promise<void> {
  const path = 'company_settings/main';
  try {
    await setDoc(doc(db, 'company_settings', 'main'), {
      companyName: settings.companyName.trim().slice(0, 120),
      slogan: settings.slogan.trim().slice(0, 200),
      subSlogan: settings.subSlogan.trim().slice(0, 200),
      aboutTitle: settings.aboutTitle.trim().slice(0, 200),
      aboutDescription: settings.aboutDescription.trim().slice(0, 2500),
      whatsappNumber: settings.whatsappNumber.trim().slice(0, 30),
      commercialPhone: (settings.commercialPhone || '').trim().slice(0, 30),
      instagramHandle: settings.instagramHandle.trim().slice(0, 100),
      contactEmail: settings.contactEmail.trim().slice(0, 150),
      businessHours: settings.businessHours.trim().slice(0, 120),
      privacyPolicyText: settings.privacyPolicyText.trim().slice(0, 8000),
      clientCountLabel: settings.clientCountLabel.trim().slice(0, 80),
      ratingLabel: settings.ratingLabel.trim().slice(0, 80),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Admin Visual Site CMS (Draft / Publish / Version History) ---

function normalizeCmsImageSrc(src: string, fallback: string): string {
  const trimmed = (src || '').trim();
  if (!trimmed) return '';
  if (/^media:\/\/[a-zA-Z0-9_-]+$/.test(trimmed)) return trimmed.slice(0, 500);
  if (/^\/(src\/)?assets\/[a-zA-Z0-9_./-]+$/.test(trimmed)) return trimmed.slice(0, 500);
  const safeHttp = sanitizeHttpUrl(trimmed);
  return safeHttp ? safeHttp.slice(0, 500) : fallback;
}

const VALID_CMS_FONTS = new Set([
  'Outfit',
  'Plus Jakarta Sans',
  'Space Grotesk',
  'Sora',
  'Inter',
  'Poppins',
]);

export function sanitizeCmsCorePayload(
  rawConfig: SiteCmsConfig,
  adminEmail: string,
  versionOverride?: number
): Omit<SiteCmsConfig, 'updatedAt'> {
  const merged = mergeWithDefaultCms(rawConfig);
  const t = merged.texts;
  const i = merged.images;
  const a = merged.appearance;
  const n = merged.nix;

  const trimClamp = (val: string, maxLen: number, fallback = '') =>
    (typeof val === 'string' ? val.trim() : fallback).slice(0, maxLen);

  const safeVersion = Math.min(
    100000,
    Math.max(1, Math.round(versionOverride ?? merged.version ?? 1))
  );

  const headingFont = VALID_CMS_FONTS.has(a.headingFont) ? a.headingFont : 'Outfit';
  const bodyFont = VALID_CMS_FONTS.has(a.bodyFont) ? a.bodyFont : 'Plus Jakarta Sans';

  return {
    version: safeVersion,
    updatedBy: trimClamp(adminEmail || merged.updatedBy || 'admin', 150),
    texts: {
      navbarCtaText: trimClamp(t.navbarCtaText, 80),
      heroHeadline:
        trimClamp(t.heroHeadline, 240) || DEFAULT_CMS_CONFIG.texts.heroHeadline,
      heroHighlightWords: trimClamp(t.heroHighlightWords, 120),
      heroSideTitle: trimClamp(t.heroSideTitle, 260),
      heroSideHighlight: trimClamp(t.heroSideHighlight, 120),
      heroSideSubtitle: trimClamp(t.heroSideSubtitle, 500),
      heroPrimaryCta: trimClamp(t.heroPrimaryCta, 80),
      heroSecondaryCta: trimClamp(t.heroSecondaryCta, 80),
      aboutEyebrow: trimClamp(t.aboutEyebrow, 100),
      aboutTitle: trimClamp(t.aboutTitle, 240),
      aboutDescription: trimClamp(t.aboutDescription, 3000),
      aboutBannerEyebrow: trimClamp(t.aboutBannerEyebrow, 160),
      aboutCtaText: trimClamp(t.aboutCtaText, 100),
      servicesEyebrow: trimClamp(t.servicesEyebrow, 100),
      servicesTitle: trimClamp(t.servicesTitle, 240),
      servicesSubtitle: trimClamp(t.servicesSubtitle, 600),
      possibilitiesEyebrow: trimClamp(t.possibilitiesEyebrow, 100),
      possibilitiesTitle: trimClamp(t.possibilitiesTitle, 240),
      possibilitiesSubtitle: trimClamp(t.possibilitiesSubtitle, 600),
      realProjectsEyebrow: trimClamp(t.realProjectsEyebrow, 100),
      realProjectsTitle: trimClamp(t.realProjectsTitle, 240),
      realProjectsSubtitle: trimClamp(t.realProjectsSubtitle, 600),
      demosEyebrow: trimClamp(t.demosEyebrow, 100),
      demosTitle: trimClamp(t.demosTitle, 240),
      demosSubtitle: trimClamp(t.demosSubtitle, 600),
      quoteEyebrow: trimClamp(t.quoteEyebrow, 100),
      quoteTitle: trimClamp(t.quoteTitle, 240),
      quoteSubtitle: trimClamp(t.quoteSubtitle, 600),
      quoteCtaButton: trimClamp(t.quoteCtaButton, 80),
      projectsPageEyebrow: trimClamp(t.projectsPageEyebrow, 100),
      projectsPageTitle: trimClamp(t.projectsPageTitle, 240),
      projectsPageSubtitle: trimClamp(t.projectsPageSubtitle, 600),
      contactPageEyebrow: trimClamp(t.contactPageEyebrow, 100),
      contactPageTitle: trimClamp(t.contactPageTitle, 240),
      contactPageSubtitle: trimClamp(t.contactPageSubtitle, 600),
      footerRightsText: trimClamp(t.footerRightsText, 240),
    },
    images: {
      logoUrl:
        normalizeCmsImageSrc(i.logoUrl, DEFAULT_CMS_CONFIG.images.logoUrl) ||
        DEFAULT_CMS_CONFIG.images.logoUrl,
      logoAlt: trimClamp(i.logoAlt, 160) || 'Nexo Futuro',
      heroBackdropImage: normalizeCmsImageSrc(
        i.heroBackdropImage,
        DEFAULT_CMS_CONFIG.images.heroBackdropImage
      ),
      heroDesktopImage: normalizeCmsImageSrc(
        i.heroDesktopImage,
        DEFAULT_CMS_CONFIG.images.heroDesktopImage
      ),
      heroLaptopImage: normalizeCmsImageSrc(
        i.heroLaptopImage,
        DEFAULT_CMS_CONFIG.images.heroLaptopImage
      ),
      heroMobileImage: normalizeCmsImageSrc(
        i.heroMobileImage,
        DEFAULT_CMS_CONFIG.images.heroMobileImage
      ),
      aboutImage: normalizeCmsImageSrc(i.aboutImage, DEFAULT_CMS_CONFIG.images.aboutImage),
      backgroundCustomImage: normalizeCmsImageSrc(i.backgroundCustomImage, ''),
    },
    appearance: {
      primaryColor: sanitizeHexColor(a.primaryColor, '#FF6900'),
      secondaryColor: sanitizeHexColor(a.secondaryColor, '#181818'),
      buttonColor: sanitizeHexColor(a.buttonColor, '#FF6900'),
      textColorDark: sanitizeHexColor(a.textColorDark, '#FFFFFF'),
      textColorLight: sanitizeHexColor(a.textColorLight, '#080808'),
      headingFont,
      bodyFont,
      headingScale: Number(Math.min(1.25, Math.max(0.85, Number(a.headingScale) || 1)).toFixed(2)),
      cardRadius: a.cardRadius === 'sharp' || a.cardRadius === 'pill' ? a.cardRadius : 'rounded',
      glowIntensity: Number(Math.min(2, Math.max(0, Number(a.glowIntensity ?? 1))).toFixed(2)),
      backgroundOpacity: Number(
        Math.min(1.5, Math.max(0.15, Number(a.backgroundOpacity ?? 1))).toFixed(2)
      ),
      backgroundStyle:
        a.backgroundStyle === 'minimal_dark' || a.backgroundStyle === 'editorial_clean'
          ? a.backgroundStyle
          : 'cinematic',
      animationSpeed:
        a.animationSpeed === 'slow' || a.animationSpeed === 'fast' ? a.animationSpeed : 'normal',
      animationIntensity:
        a.animationIntensity === 'subtle' || a.animationIntensity === 'expressive'
          ? a.animationIntensity
          : 'balanced',
      enableBgAnimations: Boolean(a.enableBgAnimations),
      enableTextAnimations: Boolean(a.enableTextAnimations),
      enableHoverTilt: Boolean(a.enableHoverTilt),
      enableCursorGlow: Boolean(a.enableCursorGlow),
    },
    sections: merged.sections.slice(0, 20).map((sec, idx) => {
      const safeLink = resolveSafeCmsLink(sec.ctaUrl);
      const cleanCtaUrl =
        safeLink.type === 'none'
          ? ''
          : safeLink.type === 'section'
            ? `#${safeLink.target}`
            : safeLink.type === 'route'
              ? `/${safeLink.target}`
              : safeLink.target;
      return {
        id: trimClamp(sec.id, 80) || `sec_${idx + 1}`,
        label: trimClamp(sec.label, 80) || `Seção ${idx + 1}`,
        visible: Boolean(sec.visible),
        order: idx + 1,
        isCustom: Boolean(sec.isCustom),
        template: sec.isCustom
          ? sec.template === 'comunicado' || sec.template === 'novidade' || sec.template === 'cta'
            ? sec.template
            : 'banner'
          : 'builtin',
        eyebrow: trimClamp(sec.eyebrow, 100),
        title: trimClamp(sec.title, 200),
        subtitle: trimClamp(sec.subtitle, 400),
        body: trimClamp(sec.body, 1500),
        imageUrl: normalizeCmsImageSrc(sec.imageUrl, ''),
        ctaLabel: trimClamp(sec.ctaLabel, 80),
        ctaUrl: cleanCtaUrl.slice(0, 300),
        badge: trimClamp(sec.badge, 60),
      };
    }),
    nix: {
      welcomeMessage:
        trimClamp(n.welcomeMessage, 600) || DEFAULT_CMS_CONFIG.nix.welcomeMessage,
      welcomeBubbleText: trimClamp(n.welcomeBubbleText, 300),
      companyInfo: trimClamp(n.companyInfo, 1500),
      servicesSummary: trimClamp(n.servicesSummary, 1500),
      authorizedCommercialInfo: trimClamp(n.authorizedCommercialInfo, 1500),
      tone:
        n.tone === 'consultivo_tecnico' ||
        n.tone === 'objetivo_direto' ||
        n.tone === 'criativo_inspirador'
          ? n.tone
          : 'profissional_acolhedor',
      starterPrompts: (Array.isArray(n.starterPrompts) ? n.starterPrompts : [])
        .map((p) => trimClamp(p, 160))
        .filter(Boolean)
        .slice(0, 5),
    },
  };
}

function collectCmsMediaAssetIds(config: Omit<SiteCmsConfig, 'updatedAt'>): string[] {
  const ids = new Set<string>();
  Object.values(config.images).forEach((val) => {
    const aid = extractMediaAssetId(val);
    if (aid) ids.add(aid);
  });
  config.sections.forEach((sec) => {
    const aid = extractMediaAssetId(sec.imageUrl);
    if (aid) ids.add(aid);
  });
  return Array.from(ids);
}

export async function fetchPublishedCms(): Promise<SiteCmsConfig> {
  try {
    const snap = await getDoc(doc(db, 'site_cms', 'published'));
    if (!snap.exists()) {
      return mergeWithDefaultCms(null);
    }
    void preloadPublishedMediaAssets();
    return mergeWithDefaultCms(snap.data() as Partial<SiteCmsConfig>);
  } catch {
    // Fallback cleanly to defaults if published CMS doc hasn't been created yet
    return mergeWithDefaultCms(null);
  }
}

export async function adminFetchDraftCms(): Promise<{
  config: SiteCmsConfig;
  hasUnpublishedDraft: boolean;
  publishedVersion: number;
}> {
  try {
    const [draftSnap, pubSnap] = await Promise.all([
      getDoc(doc(db, 'site_cms', 'draft')),
      getDoc(doc(db, 'site_cms', 'published')),
    ]);
    const publishedVersion = pubSnap.exists()
      ? Number((pubSnap.data() as Partial<SiteCmsConfig>)?.version) || 1
      : 0;

    if (draftSnap.exists()) {
      return {
        config: mergeWithDefaultCms(draftSnap.data() as Partial<SiteCmsConfig>),
        hasUnpublishedDraft: true,
        publishedVersion,
      };
    }
    if (pubSnap.exists()) {
      return {
        config: mergeWithDefaultCms(pubSnap.data() as Partial<SiteCmsConfig>),
        hasUnpublishedDraft: false,
        publishedVersion,
      };
    }
    return {
      config: mergeWithDefaultCms(null),
      hasUnpublishedDraft: false,
      publishedVersion: 0,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'site_cms/draft');
  }
}

export async function adminSaveDraftCms(
  config: SiteCmsConfig,
  adminEmail: string
): Promise<SiteCmsConfig> {
  const path = 'site_cms/draft';
  const sanitized = sanitizeCmsCorePayload(config, adminEmail);
  try {
    await setDoc(doc(db, 'site_cms', 'draft'), {
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
    return sanitized;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminPublishCms(
  config: SiteCmsConfig,
  adminEmail: string,
  description: string
): Promise<SiteCmsConfig> {
  const path = 'site_cms/published';
  try {
    const pubSnap = await getDoc(doc(db, 'site_cms', 'published'));
    const currentVersion = pubSnap.exists()
      ? Number((pubSnap.data() as Partial<SiteCmsConfig>)?.version) || 0
      : 0;
    const nextVersion = currentVersion + 1;

    const sanitized = sanitizeCmsCorePayload(config, adminEmail, nextVersion);
    const versionId = `ver_${Date.now()}_${nextVersion}`;
    const cleanDesc =
      description.trim().slice(0, 300) || `Atualização publicada v${nextVersion}`;

    const batch = writeBatch(db);
    batch.set(doc(db, 'site_cms', 'published'), {
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'site_cms', 'draft'), {
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'site_cms_versions', versionId), {
      versionNumber: nextVersion,
      description: cleanDesc,
      adminEmail: (adminEmail || 'admin').trim().slice(0, 150),
      config: sanitized,
      createdAt: serverTimestamp(),
    });
    await batch.commit();

    const assetIds = collectCmsMediaAssetIds(sanitized);
    if (assetIds.length > 0) {
      const mediaBatch = writeBatch(db);
      assetIds.forEach((assetId) => {
        mediaBatch.update(doc(db, 'media_assets', assetId), {
          published: true,
          projectId: 'site_cms',
          updatedAt: serverTimestamp(),
        });
      });
      await mediaBatch.commit().catch((err) => {
        console.warn('Aviso ao publicar imagens do editor:', err);
      });
    }

    return sanitized;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminDiscardDraftCms(): Promise<SiteCmsConfig> {
  const path = 'site_cms/draft';
  try {
    const draftRef = doc(db, 'site_cms', 'draft');
    const draftSnap = await getDoc(draftRef);
    if (draftSnap.exists()) {
      await deleteDoc(draftRef);
    }
    return fetchPublishedCms();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminFetchCmsVersions(): Promise<SiteCmsVersionRecord[]> {
  const path = 'site_cms_versions';
  try {
    const q = query(collection(db, 'site_cms_versions'), orderBy('versionNumber', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Omit<SiteCmsVersionRecord, 'id'>;
      return {
        id: d.id,
        versionNumber: Number(data.versionNumber) || 1,
        description: data.description || '',
        adminEmail: data.adminEmail || '',
        config: mergeWithDefaultCms(data.config),
        createdAt: data.createdAt,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminDeleteCmsVersion(id: string): Promise<void> {
  const path = `site_cms_versions/${id}`;
  try {
    await deleteDoc(doc(db, 'site_cms_versions', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
