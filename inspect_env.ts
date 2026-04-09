
import dotenv from 'dotenv';
import path from 'path';

const result = dotenv.config({ path: path.join(__dirname, 'backend/.env') });
if (result.error) {
    console.error('Dotenv error:', result.error);
}

console.log('Keys loaded:', Object.keys(process.env).filter(k => k.startsWith('FIREBASE')));
console.log('FIREBASE_PROJECT_ID:', JSON.stringify(process.env.FIREBASE_PROJECT_ID));
console.log('FIREBASE_PRIVATE_KEY starts with:', JSON.stringify(process.env.FIREBASE_PRIVATE_KEY?.substring(0, 50)));
console.log('FIREBASE_PRIVATE_KEY ends with:', JSON.stringify(process.env.FIREBASE_PRIVATE_KEY?.slice(-50)));
