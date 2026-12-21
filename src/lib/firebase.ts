import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  InquiryStatus,
  SavedInquiry,
  WebsiteCmsState,
} from '../utils/storage';

export const PRIMARY_ADMIN_EMAIL = 'a.agashi2001@gmail.com';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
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
  operationType: OperationType,
  path: string | null,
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
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export async function signInAdminWithGoogle(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export async function checkIsAuthorizedAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if ((user.email ?? '').toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

function sanitizeId(raw: string, prefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  if (cleaned && SAFE_ID_REGEX.test(cleaned)) return cleaned;
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function clampString(val: string, max: number): string {
  return String(val ?? '').trim().slice(0, max);
}

export async function fetchPublishedCms(): Promise<WebsiteCmsState | null> {
  const path = 'site_content/main';
  try {
    const snap = await getDoc(doc(db, 'site_content', 'main'));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    if (!data.profile || !data.hero || !Array.isArray(data.services)) {
      return null;
    }
    return {
      profile: data.profile as WebsiteCmsState['profile'],
      hero: data.hero as WebsiteCmsState['hero'],
      proofMetrics: (data.proofMetrics as WebsiteCmsState['proofMetrics']) ?? [],
      sectionCopy: data.sectionCopy as WebsiteCmsState['sectionCopy'],
      demoLab: data.demoLab as WebsiteCmsState['demoLab'],
      services: (data.services as WebsiteCmsState['services']) ?? [],
      skills: (data.skills as WebsiteCmsState['skills']) ?? [],
      caseStudies: (data.caseStudies as WebsiteCmsState['caseStudies']) ?? [],
      testimonials: (data.testimonials as WebsiteCmsState['testimonials']) ?? [],
      starterKits: (data.starterKits as WebsiteCmsState['starterKits']) ?? [],
      processSteps: (data.processSteps as WebsiteCmsState['processSteps']) ?? [],
      engagementModels: (data.engagementModels as WebsiteCmsState['engagementModels']) ?? [],
      estimatorProjectTypes:
        (data.estimatorProjectTypes as WebsiteCmsState['estimatorProjectTypes']) ?? [],
      estimatorAddons: (data.estimatorAddons as WebsiteCmsState['estimatorAddons']) ?? [],
      footer: data.footer as WebsiteCmsState['footer'],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function publishCmsToFirestore(
  cms: WebsiteCmsState,
  uid: string,
): Promise<void> {
  const path = 'site_content/main';
  const safeUid = sanitizeId(uid, 'admin');
  try {
    await setDoc(doc(db, 'site_content', 'main'), {
      profile: cms.profile,
      hero: cms.hero,
      proofMetrics: cms.proofMetrics.slice(0, 8),
      sectionCopy: cms.sectionCopy,
      demoLab: cms.demoLab,
      services: cms.services.slice(0, 20),
      skills: cms.skills.slice(0, 40),
      caseStudies: cms.caseStudies.slice(0, 30),
      testimonials: cms.testimonials.slice(0, 20),
      starterKits: cms.starterKits.slice(0, 20),
      processSteps: cms.processSteps.slice(0, 12),
      engagementModels: cms.engagementModels.slice(0, 10),
      estimatorProjectTypes: cms.estimatorProjectTypes.slice(0, 20),
      estimatorAddons: cms.estimatorAddons.slice(0, 30),
      footer: cms.footer,
      updatedAt: serverTimestamp(),
      updatedBy: safeUid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitInquiryToFirestore(
  inquiry: SavedInquiry,
): Promise<string> {
  const safeId = sanitizeId(inquiry.id, 'inq');
  const path = `inquiries/${safeId}`;
  const cleanEmail = clampString(inquiry.email, 180);
  if (!EMAIL_REGEX.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  try {
    await setDoc(doc(db, 'inquiries', safeId), {
      track: inquiry.track,
      status: 'New',
      name: clampString(inquiry.name, 120) || 'Visitor',
      email: cleanEmail,
      phone: clampString(inquiry.phone, 40),
      company: clampString(inquiry.company, 120),
      subject: clampString(inquiry.subject, 200) || 'Project Inquiry',
      budget: clampString(inquiry.budget, 80),
      timeline: clampString(inquiry.timeline, 80),
      details: clampString(inquiry.details, 3000) || 'Submitted from portfolio.',
      currency: inquiry.currency === 'INR' ? 'INR' : 'USD',
      createdAt: serverTimestamp(),
    });
    return safeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchInquiriesForAdmin(): Promise<SavedInquiry[]> {
  const path = 'inquiries';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const data = docSnap.data();
      const createdAtTs = data.createdAt;
      const createdAtIso =
        createdAtTs instanceof Timestamp
          ? createdAtTs.toDate().toISOString()
          : new Date().toISOString();
      return {
        id: docSnap.id,
        createdAt: createdAtIso,
        track: data.track ?? 'project',
        status: (data.status as InquiryStatus) ?? 'New',
        name: String(data.name ?? ''),
        email: String(data.email ?? ''),
        phone: String(data.phone ?? ''),
        company: String(data.company ?? ''),
        subject: String(data.subject ?? ''),
        budget: String(data.budget ?? ''),
        timeline: String(data.timeline ?? ''),
        details: String(data.details ?? ''),
        currency: data.currency === 'INR' ? 'INR' : 'USD',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateInquiryStatusInFirestore(
  id: string,
  status: InquiryStatus,
): Promise<void> {
  const safeId = sanitizeId(id, 'inq');
  const path = `inquiries/${safeId}`;
  try {
    await updateDoc(doc(db, 'inquiries', safeId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryFromFirestore(id: string): Promise<void> {
  const safeId = sanitizeId(id, 'inq');
  const path = `inquiries/${safeId}`;
  try {
    await deleteDoc(doc(db, 'inquiries', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function subscribeEmailToFirestore(email: string): Promise<string> {
  const cleanEmail = clampString(email, 180).toLowerCase();
  if (!EMAIL_REGEX.test(cleanEmail)) {
    throw new Error('Enter a valid email address.');
  }
  const safeId = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `subscribers/${safeId}`;
  try {
    await setDoc(doc(db, 'subscribers', safeId), {
      email: cleanEmail,
      createdAt: serverTimestamp(),
    });
    return safeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchSubscribersForAdmin(): Promise<
  { id: string; email: string; createdAt: string }[]
> {
  const path = 'subscribers';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const data = docSnap.data();
      const ts = data.createdAt;
      return {
        id: docSnap.id,
        email: String(data.email ?? ''),
        createdAt:
          ts instanceof Timestamp
            ? ts.toDate().toISOString()
            : new Date().toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
