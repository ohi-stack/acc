import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  User, signInWithPopup, signOut as firebaseSignOut, onIdTokenChanged
} from 'firebase/auth';
import { auth, googleAuthProvider } from '../../lib/firebase';
import { api, OperatorSession } from '../api';

interface FirebaseContextType {
  user: User | null;
  session: OperatorSession | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  error: string | null;
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

export const FirebaseProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<OperatorSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let generation = 0;
    let currentUid: string | undefined;
    const refresh = async (currentUser: User | null, changed: boolean) => {
      const request = ++generation;
      if (changed || currentUid !== currentUser?.uid) {
        currentUid = currentUser?.uid;
        setSession(null);
        setLoading(true);
      }
      setUser(currentUser);
      setError(null);
      if (!currentUser) {
        setSession(null);
        setLoading(false);
        return;
      }
      try {
        // Firebase authentication alone is not ACC authorization. Ask the server
        // on initial sign-in, refresh and focus; it resolves the trusted identity.
        const next = await api.getSession();
        if (active && request === generation && next.kind === 'human' && next.actorId === currentUser.uid) {
          setSession(next);
          setLoading(false);
        } else if (active && request === generation) {
          setSession(null);
          setError('ACC could not verify the session.');
          setLoading(false);
        }
      } catch {
        if (active && request === generation) {
          setSession(null);
          setError('This account is not authorized for ACC, or the identity service is unavailable.');
          setLoading(false);
        }
      }
    };
    const unsubscribe = onIdTokenChanged(auth, current => { void refresh(current, true); });
    const refreshIfSignedIn = () => {
      if (auth.currentUser) void refresh(auth.currentUser, false);
    };
    const timer = window.setInterval(refreshIfSignedIn, 60000);
    window.addEventListener('focus', refreshIfSignedIn);
    return () => {
      active = false;
      generation++;
      unsubscribe();
      window.clearInterval(timer);
      window.removeEventListener('focus', refreshIfSignedIn);
    };
  }, []);

  const signInWithGoogle = async () => {
    setError(null);
    try { await signInWithPopup(auth, googleAuthProvider); }
    catch { setError('Sign-in failed. Please try again.'); }
  };

  const signOut = async () => {
    try { await firebaseSignOut(auth); }
    catch { setError('Sign-out failed. Please try again.'); }
  };

  return (
    <FirebaseContext.Provider value={{ user, session, loading, signInWithGoogle, signOut, error }}>
      {children}
    </FirebaseContext.Provider>
  );
};

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (!context) throw new Error('useFirebase must be used within a FirebaseProvider');
  return context;
};
