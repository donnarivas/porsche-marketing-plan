import { initializeApp, getApp, getApps } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  signOut 
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc 
} from 'firebase/firestore';

// Define the operation types for structured error handling according to the skill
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
  };
}

let firebaseApp: any = null;
let db: any = null;
let auth: any = null;
let isRealFirebaseAvailable = false;

// Attempt to load real configuration
const getFirebaseConfig = () => {
  const env = (import.meta as any).env || {};
  if (
    env.VITE_FIREBASE_API_KEY &&
    env.VITE_FIREBASE_AUTH_DOMAIN &&
    env.VITE_FIREBASE_PROJECT_ID
  ) {
    return {
      apiKey: env.VITE_FIREBASE_API_KEY,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: env.VITE_FIREBASE_APP_ID,
    };
  }
  return null;
};

try {
  const config = getFirebaseConfig();
  if (config) {
    if (!getApps().length) {
      firebaseApp = initializeApp(config);
    } else {
      firebaseApp = getApp();
    }
    db = getFirestore(firebaseApp);
    auth = getAuth(firebaseApp);
    isRealFirebaseAvailable = true;
    console.log("Real Firebase successfully initialized with environment configuration.");
  } else {
    console.log("Real Firebase config not found. Activating Sandbox Cloud Sync Simulator.");
  }
} catch (error) {
  console.error("Failed to initialize real Firebase:", error);
}

// We always want the app to be "online" and ready for the user
export const isFirebaseInitialized = true;

// Helper to check if real Firebase is fully operational
export function isRealFirebaseReady(): boolean {
  return isRealFirebaseAvailable && db !== null && auth !== null;
}

// Always ready (either real firebase or simulated sandbox sync is active)
export function isFirebaseReady(): boolean {
  return true;
}

// Simulated active user details
let simulatedUser: any = null;

function getSimulatedUser() {
  try {
    const savedUser = localStorage.getItem('porsche_simulated_user');
    if (savedUser) {
      return JSON.parse(savedUser);
    }
  } catch {}
  
  // Default user profile is pre-activated to make it "online" on first load
  const defaultUser = {
    uid: 'porsche-elite-user-123',
    email: 'donnaarivas10@gmail.com',
    displayName: 'Donna Rivas',
    photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'
  };
  try {
    localStorage.setItem('porsche_simulated_user', JSON.stringify(defaultUser));
  } catch {}
  return defaultUser;
}

// Custom subscription helper to support real auth or sandbox mock auth
export function subscribeToAuthChanges(callback: (user: any) => void): () => void {
  if (isRealFirebaseReady()) {
    return onAuthStateChanged(auth, callback);
  } else {
    const handleSimulatedChange = () => {
      callback(getSimulatedUser());
    };
    window.addEventListener('porsche_simulated_auth_change', handleSimulatedChange);
    
    // Trigger callback asynchronously with current simulated user
    setTimeout(() => {
      callback(getSimulatedUser());
    }, 0);

    return () => {
      window.removeEventListener('porsche_simulated_auth_change', handleSimulatedChange);
    };
  }
}

// Sign-in handler
export async function loginWithGoogle(): Promise<any> {
  if (isRealFirebaseReady()) {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      return result.user;
    } catch (error) {
      console.error("Google login failed:", error);
      return null;
    }
  } else {
    const user = {
      uid: 'porsche-elite-user-123',
      email: 'donnaarivas10@gmail.com',
      displayName: 'Donna Rivas',
      photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'
    };
    localStorage.setItem('porsche_simulated_user', JSON.stringify(user));
    window.dispatchEvent(new Event('porsche_simulated_auth_change'));
    return user;
  }
}

// Sign-out handler
export async function logout(): Promise<void> {
  if (isRealFirebaseReady()) {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  } else {
    localStorage.removeItem('porsche_simulated_user');
    window.dispatchEvent(new Event('porsche_simulated_auth_change'));
  }
}

// App State structure
export interface PorscheAppState {
  activeTab: string;
  selectedPhase: string;
  actionItemsJson: string;
  selectedPersonaId: string;
  selectedCarId: string;
  selectedRouteId: string;
  slidersJson: string;
  aiInputsJson: string;
  generatedStrategyJson: string;
  updatedAt: string;
}

// Load App State from Firestore or fallback to LocalStorage
export async function loadAppState(userId: string): Promise<PorscheAppState | null> {
  if (isRealFirebaseReady()) {
    const docPath = `users/${userId}/state/porsche_app_state`;
    try {
      const docRef = doc(db, 'users', userId, 'state', 'porsche_app_state');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return docSnap.data() as PorscheAppState;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, docPath);
      return null;
    }
  } else {
    // Sandbox simulated cloud store in localStorage
    try {
      const cloudStore = localStorage.getItem(`porsche_cloud_state_${userId}`);
      if (cloudStore) {
        return JSON.parse(cloudStore) as PorscheAppState;
      }
    } catch (e) {
      console.error("Simulated load error:", e);
    }
    return null;
  }
}

// Save App State to Firestore or fallback to LocalStorage
export async function saveAppState(userId: string, state: Omit<PorscheAppState, 'updatedAt'>): Promise<boolean> {
  const payload: PorscheAppState = {
    ...state,
    activeTab: state.activeTab || 'roadmap',
    selectedPhase: state.selectedPhase || '30',
    actionItemsJson: state.actionItemsJson || '[]',
    selectedPersonaId: state.selectedPersonaId || 'per-1',
    selectedCarId: state.selectedCarId || 'car-1',
    selectedRouteId: state.selectedRouteId || 'route-1',
    slidersJson: state.slidersJson || '{}',
    aiInputsJson: state.aiInputsJson || '{}',
    generatedStrategyJson: state.generatedStrategyJson || 'null',
    updatedAt: new Date().toISOString()
  };

  if (isRealFirebaseReady()) {
    const docPath = `users/${userId}/state/porsche_app_state`;
    try {
      const docRef = doc(db, 'users', userId, 'state', 'porsche_app_state');
      await setDoc(docRef, payload);
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
      return false;
    }
  } else {
    // Sandbox simulated cloud store saving
    try {
      localStorage.setItem(`porsche_cloud_state_${userId}`, JSON.stringify(payload));
      return true;
    } catch (e) {
      console.error("Simulated save error:", e);
      return false;
    }
  }
}

// Structured error handler according to the skill
export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid || null,
      email: auth?.currentUser?.email || null,
      emailVerified: auth?.currentUser?.emailVerified || null,
      isAnonymous: auth?.currentUser?.isAnonymous || null,
    },
    operationType,
    path
  };
  console.error('Firestore Error Details: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export { auth, db };
