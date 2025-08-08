'use client';

import { useState } from 'react';
import axios from 'axios';

export default function SellerSignupPage() {
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setStatus('Registering your account...');

    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/users/register-seller`,
        {
          email,
          phone_number: `+91${phone}`, // Assuming Indian format
          name,
          picture: '',
          provider: 'manual',
          role: 'seller',
          email_verified: false,
        }
      );

      if (res.data.success) {
        if (res.data.message === 'Seller already registered') {
          setStatus('ℹ️ Seller already registered. Logging you in or redirecting...');
        } else {
          setStatus('✅ Seller registered successfully!');
        }
      } else {
        setStatus(`Registration failed: ${res.data.message || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Registration Error:', err);
      setStatus(`Registration error: ${err.response?.data?.error || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800">Seller Signup</h1>
        <p className="text-gray-600 mt-2">Join our platform in a few simple steps.</p>
      </div>

      <form
        onSubmit={handleRegister}
        className="space-y-4 w-full max-w-md bg-white p-8 rounded-lg shadow-md"
      >
        <input
          type="tel"
          placeholder="Enter 10-digit phone number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full p-3 border rounded-md focus:ring-2 focus:ring-blue-500"
          required
          pattern="\d{10}"
          title="Please enter a valid 10-digit phone number"
        />

        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-3 border rounded-md focus:ring-2 focus:ring-purple-500"
          required
        />

        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full p-3 border rounded-md focus:ring-2 focus:ring-purple-500"
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-purple-600 text-white py-3 rounded-md font-semibold hover:bg-purple-700 disabled:bg-gray-400 transition-colors"
        >
          {loading ? 'Registering...' : 'Register'}
        </button>
      </form>

      {status && (
        <p className="text-sm text-center text-gray-700 mt-4 max-w-md">{status}</p>
      )}
    </div>
  );
}
