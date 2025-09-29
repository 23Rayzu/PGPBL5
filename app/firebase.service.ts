// Firebase v9+ modular imports
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

// Import konfigurasi dari environment
import { environment } from '../environments/environment';

// Inisialisasi Firebase app dengan config dari environment
const app = initializeApp(environment.firebaseConfig);

// Inisialisasi Firebase Authentication dan Realtime Database
export const auth = getAuth(app);
export const database = getDatabase(app);
