'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { FaUserCircle } from "react-icons/fa"; // Add this if you want an avatar icon

export default function SellerProfileManager() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [sellerInfo, setSellerInfo] = useState(null); // <-- NEW STATE
  const [gstDoc, setGstDoc] = useState(null);
  const [originDoc, setOriginDoc] = useState(null);
  const [exportDoc, setExportDoc] = useState(null);
  const [additionalDocs, setAdditionalDocs] = useState([]);
  const [uploadMode, setUploadMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
  const maxSize = 2 * 1024 * 1024;

  const validateFile = (file) => {
    if (!file) return null;
    if (!allowedTypes.includes(file.type)) return `Unsupported file type: ${file.type}`;
    if (file.size > maxSize) return 'File too large. Max 2MB allowed.';
    return null;
  };

  const fetchProfile = async () => {
    try {
      if (!user) return;
      const token = await user.getIdToken();
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/users/seller-profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfile(res.data);
    } catch {
      setErrorMsg('Failed to fetch profile. Try again.');
    }
  };

  // Fetch seller info (read-only details)
  const fetchSellerInfo = async () => {
    try {
      if (!user) return;
      const token = await user.getIdToken();
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/users/seller/me`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setSellerInfo(res.data);
    } catch (err) {
      // Optionally handle error
      setSellerInfo(null);
    }
  };

  // Fetch on mount or when user changes
  useEffect(() => {
    fetchSellerInfo();
    fetchProfile();
  }, [user]);

  const handleUpload = async () => {
    setErrorMsg('');
    try {
      if (!user) return;
      const token = await user.getIdToken();
      const formData = new FormData();

      const docs = [
        { field: 'gst_document', file: gstDoc },
        { field: 'origin_certificate', file: originDoc },
        { field: 'export_license', file: exportDoc },
      ];

      for (const { field, file } of docs) {
        if (file) {
          const err = validateFile(file);
          if (err) return setErrorMsg(`Error in "${field}": ${err}`);
          formData.append(field, file);
        }
      }

      for (const doc of additionalDocs) {
        if (!doc.name || !doc.file) continue;
        const err = validateFile(doc.file);
        if (err) return setErrorMsg(`Error in "${doc.name}": ${err}`);
        const renamed = new File([doc.file], doc.name, { type: doc.file.type });
        formData.append('additional_documents', renamed);
      }

      setLoading(true);
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/users/upload-seller-documents`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      alert('Documents uploaded successfully!');
      setUploadMode(false);
      setAdditionalDocs([]);
      setGstDoc(null);
      setOriginDoc(null);
      setExportDoc(null);
      fetchProfile();
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || 'Upload failed.');
    } finally {
      setLoading(false);
    }
  };
  const handleProfileUpdate = async () => {
    try {
      setErrorMsg('');
      if (!user) return;
      const token = await user.getIdToken();

      await axios.put(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/users/seller-profile/update`,
        {
          
          gst_number: profile.gst_number,
          // Add more fields as needed
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert('Profile updated!');
      fetchProfile();
    } catch (err) {
      console.error('Update error:', err);
      setErrorMsg(err?.response?.data?.error || 'Failed to update profile.');
    }
  };

  

  const renderFilePreview = (label, url) => {
    if (!url) {
      return (
        <div className="text-sm text-gray-500 mb-3">
          <strong>{label}:</strong> Not Uploaded
        </div>
      );
    }

    const isImage = /\.(jpeg|jpg|png|gif|webp)$/i.test(url);
    const isPDF = /\.pdf$/i.test(url);

    return (
      <div className="mb-4 text-sm text-gray-800">
        <strong>{label}:</strong>{' '}
        <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
          View
        </a>
        <div className="mt-2">
          {isImage && <img src={url} alt={label} className="max-h-48 rounded border shadow" />}
          {isPDF && (
            <iframe
              src={url}
              title={`${label} PDF`}
              className="w-full max-w-md h-64 border rounded"
              frameBorder="0"
              allowFullScreen
            />
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 py-10">
      <div className="max-w-4xl mx-auto">
        {/* Dashboard Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="bg-white rounded-full shadow p-3">
            <FaUserCircle className="text-5xl text-indigo-500" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Seller Dashboard</h1>
            <p className="text-gray-500">Manage your profile and documents</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Seller Info (Read-only) */}
          {sellerInfo && (
            <div className="bg-white rounded-xl shadow p-6 border border-indigo-100">
              <h2 className="text-xl font-semibold text-indigo-700 mb-4">Account Details</h2>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600 font-medium">Seller ID:</span>
                  <span className="text-gray-900">{sellerInfo.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 font-medium">Email:</span>
                  <span className="text-gray-900">{sellerInfo.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 font-medium">Phone:</span>
                  <span className="text-gray-900">{sellerInfo.phone_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 font-medium">Created At:</span>
                  <span className="text-gray-900">{new Date(sellerInfo.created_at).toLocaleString()}</span>
                </div>
                {/* Add more fields as needed */}
              </div>
            </div>
          )}

          {/* Editable Profile Section */}
          <div className="bg-white rounded-xl shadow p-6 border border-indigo-100">
            <h2 className="text-xl font-semibold text-indigo-700 mb-4">GST Profile</h2>
            {errorMsg && <div className="bg-red-100 text-red-700 p-3 rounded mb-2">{errorMsg}</div>}
            <div className="space-y-4">
              <div>
                <label className="block font-medium text-gray-700 mb-1">GST Number</label>
                <input
                  type="text"
                  className="w-full border border-indigo-200 p-2 rounded-lg focus:ring-2 focus:ring-indigo-400 transition"
                  value={profile?.gst_number || ''}
                  onChange={(e) => setProfile({ ...profile, gst_number: e.target.value })}
                />
              </div>
              <button
                onClick={handleProfileUpdate}
                className="bg-gradient-to-r from-indigo-500 to-blue-500 text-white px-8 py-2 rounded-lg shadow hover:from-indigo-600 hover:to-blue-600 transition font-semibold"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>

        {/* Profile Documents Section */}
        <div className="mt-10 bg-white rounded-xl shadow p-6 border border-indigo-100">
          <h2 className="text-xl font-semibold text-indigo-700 mb-4">Profile Documents</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {renderFilePreview('GST Document', profile?.gst_document_url)}
            {renderFilePreview('Origin Certificate', profile?.origin_certificate_url)}
            {renderFilePreview('Export License', profile?.export_license_url)}
          </div>
          {profile?.additional_documents && (
            <div className="mt-6">
              <h4 className="font-semibold text-indigo-700 mb-2">Additional Documents</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(profile.additional_documents).map(([key, url]) =>
                  renderFilePreview(
                    key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
                    url
                  )
                )}
              </div>
            </div>
          )}
        </div>

        {/* Upload Section */}
        <div className="mt-10 bg-white rounded-xl shadow p-6 border border-indigo-100">
          <h2 className="text-xl font-semibold text-indigo-700 mb-4">Upload New Documents</h2>
          {!uploadMode ? (
            <button
              onClick={() => setUploadMode(true)}
              className="bg-gradient-to-r from-indigo-500 to-blue-500 text-white px-8 py-2 rounded-lg shadow hover:from-indigo-600 hover:to-blue-600 transition font-semibold"
            >
              Upload New Documents
            </button>
          ) : (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block font-medium text-gray-700 mb-1">GST Document</label>
                    <input
                      type="file"
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                      onChange={(e) => setGstDoc(e.target.files?.[0])}
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-gray-700 mb-1">Origin Certificate</label>
                    <input
                      type="file"
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                      onChange={(e) => setOriginDoc(e.target.files?.[0])}
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-gray-700 mb-1">Export License</label>
                    <input
                      type="file"
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                      onChange={(e) => setExportDoc(e.target.files?.[0])}
                    />
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-indigo-700 mt-4 mb-2">Additional Documents</h4>
                  {additionalDocs.map((doc, idx) => (
                    <div key={idx} className="flex gap-2 items-center mb-2">
                      <input
                        type="text"
                        placeholder="Document Name"
                        className="border p-1 rounded w-1/3"
                        value={doc.name}
                        onChange={(e) =>
                          setAdditionalDocs((prev) =>
                            prev.map((d, i) => (i === idx ? { ...d, name: e.target.value } : d))
                          )
                        }
                      />
                      <input
                        type="file"
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                        onChange={(e) =>
                          setAdditionalDocs((prev) =>
                            prev.map((d, i) => (i === idx ? { ...d, file: e.target.files?.[0] } : d))
                          )
                        }
                      />
                    </div>
                  ))}
                  <button
                    onClick={() => setAdditionalDocs((prev) => [...prev, { name: '', file: null }])}
                    className="text-sm text-blue-600 underline mt-2"
                  >
                    + Add More Additional Documents
                  </button>
                </div>
                <div className="flex items-center gap-4 mt-4">
                  <button
                    onClick={handleUpload}
                    disabled={loading}
                    className="bg-green-600 text-white px-6 py-2 rounded-lg shadow hover:bg-green-700 transition font-semibold"
                  >
                    {loading ? 'Uploading...' : 'Upload'}
                  </button>
                  <button
                    onClick={() => setUploadMode(false)}
                    className="text-sm underline text-gray-500 hover:text-gray-700"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
