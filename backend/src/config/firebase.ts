import * as admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

const serviceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  project_id: process.env.FIREBASE_PROJECT_ID,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  client_email: process.env.FIREBASE_CLIENT_EMAIL,
};

const missingVars = [];
if (!serviceAccount.projectId || serviceAccount.projectId.includes('[')) missingVars.push('FIREBASE_PROJECT_ID');
if (!serviceAccount.privateKey || serviceAccount.privateKey.includes('[PASTE')) missingVars.push('FIREBASE_PRIVATE_KEY');
if (!serviceAccount.clientEmail || serviceAccount.clientEmail.includes('xxxxx')) missingVars.push('FIREBASE_CLIENT_EMAIL');

if (missingVars.length) {
  console.warn(
    `Firebase Admin initialization skipped: missing real environment variables: ${missingVars.join(', ')}. ` +
    'Set these in backend/.env with your actual Firebase service account values from Firebase Console.'
  );
} else {
  console.log('Firebase Admin config loaded:', {
    projectId: serviceAccount.projectId,
    clientEmail: serviceAccount.clientEmail,
    privateKeySet: Boolean(serviceAccount.privateKey),
  });

  // Initialize Firebase Admin SDK only if credentials are valid
  if (!admin.apps.length) {
    try {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
      console.log('Firebase Admin SDK initialized successfully');
    } catch (error: any) {
      console.error('Firebase Admin initialization failed:', error.message);
    }
  }
}

export default admin;