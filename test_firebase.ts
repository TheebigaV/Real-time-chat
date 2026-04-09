
import * as admin from 'firebase-admin';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, 'backend/.env') });

const serviceAccount = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
};

console.log('Project ID:', serviceAccount.projectId);
console.log('Client Email:', serviceAccount.clientEmail);
console.log('Private Key Start:', serviceAccount.privateKey?.substring(0, 30));

try {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount as any),
    });
    console.log('Firebase Admin initialized successfully');
    process.exit(0);
} catch (error: any) {
    console.error('Firebase Admin initialization failed:', error.message);
    process.exit(1);
}
