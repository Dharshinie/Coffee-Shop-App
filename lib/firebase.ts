import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';
import Constants from 'expo-constants';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const expoExtra = (Constants.expoConfig?.extra ?? {}) as Record<string, string>;

const firebaseConfig = {
  apiKey:
    expoExtra.FIREBASE_API_KEY ?? process.env.FIREBASE_API_KEY ?? '<API_KEY>',
  authDomain:
    expoExtra.FIREBASE_AUTH_DOMAIN ?? process.env.FIREBASE_AUTH_DOMAIN ?? '<AUTH_DOMAIN>',
  projectId:
    expoExtra.FIREBASE_PROJECT_ID ?? process.env.FIREBASE_PROJECT_ID ?? '<PROJECT_ID>',
  storageBucket:
    expoExtra.FIREBASE_STORAGE_BUCKET ?? process.env.FIREBASE_STORAGE_BUCKET ?? '<STORAGE_BUCKET>',
  messagingSenderId:
    expoExtra.FIREBASE_MESSAGING_SENDER_ID ?? process.env.FIREBASE_MESSAGING_SENDER_ID ?? '<SENDER_ID>',
  appId:
    expoExtra.FIREBASE_APP_ID ?? process.env.FIREBASE_APP_ID ?? '<APP_ID>',
};

let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

export const firebaseApp = app;
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default { firebaseApp, auth, db, storage };
