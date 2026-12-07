import React, { createContext, useContext, useMemo, useState } from 'react';
import { MOCK_STUDENT_ACCOUNT } from '../data/mockData';
import type { AuthenticatedUser } from '../utils/authService';

export interface PendingStudentSignup {
  fullName: string;
  email: string;
  mobile: string;
}

interface AuthContextValue {
  pendingSignup: PendingStudentSignup | null;
  lastSignedInEmail: string | null;
  authenticatedUser: AuthenticatedUser | null;
  setPendingSignup: (data: PendingStudentSignup | null) => void;
  setLastSignedInEmail: (email: string | null) => void;
  setAuthenticatedUser: (user: AuthenticatedUser | null) => void;
  signOut: () => void;
  defaultEmail: string;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [pendingSignup, setPendingSignup] = useState<PendingStudentSignup | null>(null);
  const [lastSignedInEmail, setLastSignedInEmail] = useState<string | null>(null);
  const [authenticatedUser, setAuthenticatedUser] = useState<AuthenticatedUser | null>(null);

  const value = useMemo<AuthContextValue>(
    () => ({
      pendingSignup,
      lastSignedInEmail,
      authenticatedUser,
      setPendingSignup,
      setLastSignedInEmail,
      setAuthenticatedUser,
      signOut: () => {
        setAuthenticatedUser(null);
        setLastSignedInEmail(null);
      },
      defaultEmail: MOCK_STUDENT_ACCOUNT.email,
    }),
    [pendingSignup, lastSignedInEmail, authenticatedUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
