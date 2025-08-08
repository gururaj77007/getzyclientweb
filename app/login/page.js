'use client';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const {
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    loginWithPhone,
    logout,
    user,
    isAuthenticated,
  } = useAuth();

  const [mode, setMode] = useState('google'); // Modes: 'google', 'email', 'phone'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [isNewUser, setIsNewUser] = useState(false);

  const handleEmailLogin = async () => {
    try {
      await loginWithEmail(email, password);
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        const confirm = window.confirm('No account found. Register new account?');
        if (confirm) {
          try {
            await registerWithEmail(email, password);
            setIsNewUser(true);
          } catch (err) {
            alert('Registration failed: ' + err.message);
          }
        }
      } else {
        alert('Login failed: ' + error.message);
      }
    }
  };

  const handlePhoneLogin = async () => {
    try {
      const result = await loginWithPhone(phone, 'recaptcha-container');
      setConfirmation(result);
      setOtpSent(true);
    } catch (err) {
      alert('Error sending OTP: ' + err.message);
    }
  };

  const verifyOtp = async () => {
    try {
      await confirmation.confirm(otp);
    } catch (err) {
      alert('Invalid OTP');
    }
  };

  if (isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-black text-white">
        <h2 className="text-3xl font-bold mb-4">
          Welcome, {user.displayName || user.email || user.phoneNumber}
        </h2>
        {isNewUser && <p className="text-green-400">New account created!</p>}
        <button
          onClick={logout}
          className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-xl"
        >
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center h-screen bg-black px-4">
      <div className="bg-gray-900 text-white rounded-xl p-8 shadow-lg w-full max-w-md space-y-6">
        <h2 className="text-3xl font-bold text-center">Sign In</h2>

        {/* Toggle Buttons */}
        <div className="flex justify-center space-x-4">
          {['google', 'email', 'phone'].map((option) => (
            <button
              key={option}
              onClick={() => {
                setMode(option);
                setOtpSent(false);
                setOtp('');
                setIsNewUser(false);
              }}
              className={`px-4 py-2 rounded-full transition ${
                mode === option ? 'bg-white text-black' : 'bg-gray-700 text-gray-300'
              }`}
            >
              {option.charAt(0).toUpperCase() + option.slice(1)}
            </button>
          ))}
        </div>

        {/* Google Login */}
        {mode === 'google' && (
          <button
            onClick={loginWithGoogle}
            className="w-full bg-white text-black font-medium flex items-center justify-center gap-3 px-6 py-2 rounded-xl hover:bg-gray-200"
          >
            <img
              src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
              alt="Google logo"
              className="h-5 w-5"
            />
            Sign in with Google
          </button>
        )}

        {/* Email Login */}
        {mode === 'email' && (
          <div className="space-y-3">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded"
            />
            <button
              onClick={handleEmailLogin}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-xl"
            >
              Sign in / Register with Email
            </button>
          </div>
        )}

        {/* Phone Login */}
        {mode === 'phone' && (
          <div className="space-y-3">
            <input
              type="tel"
              placeholder="+91XXXXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded"
            />
            <div id="recaptcha-container" />
            {!otpSent ? (
              <button
                onClick={handlePhoneLogin}
                className="w-full bg-white text-black py-2 rounded-xl"
              >
                Send OTP
              </button>
            ) : (
              <>
                <input
                  type="text"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded"
                />
                <button
                  onClick={verifyOtp}
                  className="w-full bg-white text-black py-2 rounded-xl"
                >
                  Verify OTP
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
