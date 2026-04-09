
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, 'backend/.env') });

console.log('Keys loaded:', Object.keys(process.env).filter(k => k.startsWith('FIREBASE')));
console.log('FIREBASE_PROJECT_ID:', JSON.stringify(process.env.FIREBASE_PROJECT_ID));
console.log('FIREBASE_PRIVATE_KEY starts with:', JSON.stringify(process.env.FIREBASE_PRIVATE_KEY ? process.env.FIREBASE_PRIVATE_KEY.substring(0, 50) : null));
console.log('FIREBASE_PRIVATE_KEY ends with:', JSON.stringify(process.env.FIREBASE_PRIVATE_KEY ? process.env.FIREBASE_PRIVATE_KEY.slice(-50) : null));
