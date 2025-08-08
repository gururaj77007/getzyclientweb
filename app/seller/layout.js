// app/seller/layout.js
'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, getIdTokenResult } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { auth } from '../firebase/config'; // Adjust the path to your Firebase config

export default function SellerLayout({ children }) {
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.replace('/login');
        return;
      }

      const tokenResult = await getIdTokenResult(user);

      if (tokenResult.claims?.role !== 'seller') {
        router.replace('/unauthorized');
        return;
      }

      setLoading(false);
    });

    return () => unsub();
  }, []);

  if (loading) return <p>Checking authentication...</p>;

  return <>{children}</>;
}
