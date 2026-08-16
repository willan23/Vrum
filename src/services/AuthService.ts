import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    GoogleAuthProvider,
    signInWithPopup,
    sendPasswordResetEmail,
    onAuthStateChanged,
    User
} from 'firebase/auth';
import { auth } from '../config/firebase';

export const AuthService = {
    subscribeToAuthChanges: (callback: (user: User | null) => void) => {
        return onAuthStateChanged(auth, callback);
    },

    loginWithEmail: (email: string, pass: string) => {
        return signInWithEmailAndPassword(auth, email, pass);
    },

    registerWithEmail: (email: string, pass: string) => {
        return createUserWithEmailAndPassword(auth, email, pass);
    },

    loginWithGoogle: async () => {
        const provider = new GoogleAuthProvider();
        return signInWithPopup(auth, provider);
    },

    resetPassword: (email: string) => {
        return sendPasswordResetEmail(auth, email);
    },

    logout: () => {
        return signOut(auth);
    },

    getCurrentUser: () => {
        return auth.currentUser;
    }
};
