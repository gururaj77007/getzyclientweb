'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NotFound() {
  const router = useRouter();
  const [secondsLeft, setSecondsLeft] = useState(5);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          router.push('/');
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [router]);

  return (
    <div className="h-screen flex flex-col justify-center items-center bg-red-100 text-red-700">
      <h1 className="text-4xl font-bold">404: Page not found</h1>
      <p className="mt-4 text-lg">Redirecting to home in {secondsLeft} seconds...</p>
    </div>
  );
}
