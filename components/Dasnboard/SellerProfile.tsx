'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { useAuth } from '../../app/context/AuthContext';

type SellerProfile = {
  name: string;
  business_name: string;
  email: string;
  phone: string;
  address: string;
  gst_number?: string;
  website?: string;
};

export default function SellerProfileSection() {
  const [profile, setProfile] = useState<SellerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return; // wait for user to be available
    const fetchProfile = async () => {
      try {
        const token = await user.getIdToken(); // get Firebase token
        
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/users/seller-profile`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
        setProfile(res.data);
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  if (!profile) {
    return (
      <div className="p-6 text-red-600">
        Seller profile not found. Please contact support.
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-white p-6 rounded shadow mt-6">
      <h1 className="text-2xl font-bold mb-4">Seller Profile</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-gray-800">
        <div>
          <strong>Name:</strong> {profile.name}
        </div>
        <div>
          <strong>Business:</strong> {profile.business_name}
        </div>
        <div>
          <strong>Email:</strong> {profile.email}
        </div>
        <div>
          <strong>Phone:</strong> {profile.phone}
        </div>
        <div>
          <strong>Address:</strong> {profile.address}
        </div>
        {profile.gst_number && (
          <div>
            <strong>GST Number:</strong> {profile.gst_number}
          </div>
        )}
        {profile.website && (
          <div>
            <strong>Website:</strong> {profile.website}
          </div>
        )}
      </div>

      <div className="mt-6">
        <button
          onClick={() => router.push('/seller/dashboard/sellerprofile')}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Edit Profile
        </button>
      </div>
    </div>
  );
}
