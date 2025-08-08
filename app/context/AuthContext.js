'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  auth,
  provider,
  signInWithPopup,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from '../firebase/config';
import { getAdditionalUserInfo } from 'firebase/auth';
import axios from 'axios';
import { setCookie } from 'nookies';
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null); // ✅ Seller or Client
  const [loading, setLoading] = useState(true);
  const[sellerid,setsellerid]=useState(null)
  console.log(user)

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        try {
          // Fetch ID token and extract custom claims (like role)
          const tokenResult = await firebaseUser.getIdTokenResult(true);
          const role = tokenResult.claims.role || 'client';
          const sid = tokenResult.claims.sellerId ;
          setUserRole(role);
          setsellerid(sid)
          setCookie(null, 'role', role, {
            path: '/',
            maxAge: 30 * 24 * 60 * 60,
          });
        } catch (err) {
          console.error('❌ Error reading custom claims:', err.message);
          setUserRole(null);
        }
      } else {
        setUserRole(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);



  const loginWithGoogle = async () => {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    const isNewUser = getAdditionalUserInfo(result)?.isNewUser;

    setUser(user);

    if (isNewUser) {
      try {
        await axios.post(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/users/register`, {
          uid: user.uid,
          email: user.email,
          phone_number: user.phoneNumber,
          name: user.displayName,
          picture: user.photoURL,
          provider: 'google',
          role: 'client', // default
          email_verified: user.emailVerified
        });
        setUserRole('client');
      } catch (err) {
        console.error('❌ Registration error:', err.response?.data || err.message);
      }
    } else {
      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/users/role`,
          { params: { uid: user.uid } }
        );
        setUserRole(res.data.role || 'client');
      } catch (err) {
        console.error('❌ Role fetch error:', err.message);
      }
    }
  };

  const loginWithEmail = async (email, password) => {
    const result = await signInWithEmailAndPassword(auth, email, password);
    const user = result.user;
    setUser(user);

    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/users/role`,
        { params: { uid: user.uid } }
      );
      setUserRole(res.data.role || 'client');
    } catch (err) {
      console.error('❌ Error fetching role:', err.message);
      setUserRole(null);
    }
  };

  const registerWithEmail = async (email, password) => {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    const user = result.user;
    setUser(user);

    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/users/register`, {
        uid: user.uid,
        email: user.email,
        provider: 'email',
        role: 'client',
        email_verified: user.emailVerified
      });
      setUserRole('client');
    } catch (err) {
      console.error('❌ Registration error:', err.message);
    }
  };

  const loginWithPhone = async (phoneNumber, recaptchaContainerId) => {
    const appVerifier = new RecaptchaVerifier(recaptchaContainerId, {
      size: 'invisible',
      callback: () => {},
    }, auth);

    return signInWithPhoneNumber(auth, phoneNumber, appVerifier);
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setUserRole(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        userRole,
        loading,
        sellerid,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        loginWithPhone,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
