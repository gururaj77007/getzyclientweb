'use client';

import { useState, useEffect } from 'react';
import { auth } from '../firebase/config';
import {
  signInWithPhoneNumber,
  RecaptchaVerifier,
  PhoneAuthProvider,
  signInWithCredential,
} from 'firebase/auth';
import axios from 'axios';
import Link from 'next/link';


export default function SellerLoginPage() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [status, setStatus] = useState('');
  const [notRegistered, setNotRegistered] = useState(false);
  const [verificationId, setVerificationId] = useState('');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
 

  // Initialize Recaptcha once
  useEffect(() => {
    // Only disable reCAPTCHA for testing in the development environment for safety
    if (process.env.NODE_ENV === 'development') {
      auth.settings.appVerificationDisabledForTesting = true;
    }

    const recaptchaVerifier = new RecaptchaVerifier(
      auth,
      'recaptcha-container',
      {
        size: 'invisible',
        callback: () => {
          // reCAPTCHA solved, ready for OTP send
        },
        'expired-callback': () => {
          setStatus('reCAPTCHA expired. Please try sending the OTP again.');
        },
      }
    );

    // Attach verifier to the window object to access it in handlers
    window.recaptchaVerifier = recaptchaVerifier;

    // Cleanup function to clear reCAPTCHA when the component unmounts
    return () => {
      window.recaptchaVerifier.clear();
    };
  }, []);


  const sendOTP = async (e) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setStatus('');
    setNotRegistered(false);

    const fullPhone = `+91${phone}`;

    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/users/check-seller`, {
        email: null,
        phone_number: fullPhone,
      });

      if (!res.data.exists) {
        setStatus('❌ Seller not registered.');
        setNotRegistered(true);
        setLoading(false);
        return;
      }

      const appVerifier = window.recaptchaVerifier;
      const confirmation = await signInWithPhoneNumber(auth, fullPhone, appVerifier);
      setVerificationId(confirmation.verificationId);
      setStep(2);
      setStatus('📩 OTP sent. Please check your phone.');
    } catch (err) {
      console.error('Error sending OTP:', err);
      let errorMessage = 'An error occurred.';
      if (err.code === 'auth/invalid-phone-number') errorMessage = 'Invalid phone number.';
      else if (err.code === 'auth/too-many-requests') errorMessage = 'Too many requests. Try later.';
      else if (err.code === 'auth/quota-exceeded') errorMessage = 'SMS quota exceeded.';
      else if (err.message) errorMessage = err.message;
      setStatus(`❌ ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const verifyOTP = async (e) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setStatus('');

    try {
      const credential = PhoneAuthProvider.credential(verificationId, otp);
      await signInWithCredential(auth, credential);
      setStatus('✅ Logged in successfully!');
      // Optionally redirect: router.push('/seller/dashboard')
    } catch (err) {
      console.error('OTP Verification Error:', err);
      let errorMessage = 'Invalid OTP.';
      if (err.code === 'auth/invalid-verification-code') errorMessage = 'Incorrect OTP.';
      else if (err.code === 'auth/code-expired') errorMessage = 'OTP expired.';
      else if (err.message) errorMessage = err.message;
      setStatus(`❌ ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 space-y-6 font-sans">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Seller Login</h1>
      <p className="text-md text-gray-600 mb-6">Access your seller dashboard with phone OTP.</p>

      {step === 1 && (
        <form
          onSubmit={sendOTP}
          className="bg-white rounded-xl shadow-md p-6 space-y-6 w-full max-w-md border"
        >
          <label htmlFor="phone-input" className="text-sm font-medium text-gray-700">
            Phone Number (10 digits)
          </label>
          <div className="flex items-center border border-gray-300 rounded-md">
            <span className="px-3 bg-gray-100 text-gray-600 border-r border-gray-300 rounded-l-md">+91</span>
            <input
              id="phone-input"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="flex-1 p-2.5 outline-none rounded-r-md"
              required
              pattern="[0-9]{10}"
              title="Enter a 10-digit phone number"
            />
          </div>
          <div id="recaptcha-container" className="hidden" />
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-lg text-white font-semibold ${
              loading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {loading ? 'Sending OTP...' : 'Send OTP'}
          </button>
        </form>
      )}

      {step === 2 && (
        <form
          onSubmit={verifyOTP}
          className="bg-white rounded-xl shadow-md p-6 space-y-6 w-full max-w-md border"
        >
          <label htmlFor="otp-input" className="text-sm font-medium text-gray-700">
            Enter OTP
          </label>
          <input
            id="otp-input"
            type="text"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="w-full p-2.5 border border-gray-300 rounded-md shadow-sm"
            required
            pattern="[0-9]{6}"
            title="Enter the 6-digit OTP"
          />
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-lg text-white font-semibold ${
              loading ? 'bg-green-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
          <button
            type="button"
            onClick={() => setStep(1)}
            className="text-sm text-gray-600 hover:underline"
          >
            Change phone number
          </button>
        </form>
      )}

      {status && (
        <p
          className={`text-sm mt-4 p-3 rounded-md text-center ${
            status.startsWith('✅') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {status}
        </p>
      )}

      {notRegistered && (
        <div className="text-md text-gray-700 mt-4">
          Don&apos;t have an account?{' '}
          <Link href="/login-seller/register" className="text-blue-600 underline">
            Register here
          </Link>
        </div>
      )}
    </div>
  );
}
