import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: 'AIzaSyAataBnJlSuyokR6EBt7FURxChU_D6Ryog',
  authDomain: 'chatbot-a6b53.firebaseapp.com',
  projectId: 'chatbot-a6b53',
  storageBucket: 'chatbot-a6b53.appspot.com',
  messagingSenderId: '727050028723',
  appId: '1:727050028723:web:1b29d71181cd044bebd2c6',
  measurementId: 'G-24QYJLJ0S9',
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

if (typeof window !== 'undefined') {
  console.log('Firebase config loaded', firebaseConfig);
  console.log('Firebase app options', app.options);
}

const analytics = typeof window !== 'undefined' ? getAnalytics(app) : undefined;

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export { analytics };