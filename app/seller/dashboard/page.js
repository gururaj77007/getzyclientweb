'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { FaBoxOpen } from "react-icons/fa"; // Add this for a dashboard icon
import SellerProfileSection from '../../../components/Dasnboard/SellerProfile';
import { motion } from "framer-motion";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";

export default function SellerProducts() {
  const [products, setProducts] = useState([]);
  const [sellerInfo, setSellerInfo] = useState(null); // NEW: seller profile state
  const { user } = useAuth();

  // Fetch products
  useEffect(() => {
    if (!user) return;
    const fetchProducts = async () => {
      try {
        const token = await user.getIdToken();
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/products`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setProducts(res.data);
      } catch (err) {
        console.error('Error fetching products:', err);
      }
    };
    fetchProducts();
  }, [user]);

  // Fetch seller profile info
  useEffect(() => {
    if (!user) return;
    const fetchSellerInfo = async () => {
      try {
        const token = await user.getIdToken();
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/users/seller/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setSellerInfo(res.data);
      } catch (err) {
        setSellerInfo(null);
        console.error('Error fetching seller info:', err);
      }
    };
    fetchSellerInfo();
  }, [user]);

  const deleteProduct = async (id) => {
    if (confirm('Delete this product?')) {
      try {
        await axios.delete(`${process.env.NEXT_PUBLIC_API_BASE_URL}/products/${id}`);
        setProducts(prev => prev.filter(p => p.id !== id));
      } catch (err) {
        console.error('Error deleting product:', err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 py-10">
      <div className="max-w-5xl mx-auto">
        {/* Top bar with profile button at top right */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <div className="bg-white rounded-full shadow p-3">
              <FaBoxOpen className="text-5xl text-indigo-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Seller Dashboard</h1>
              <p className="text-gray-500">Manage your products and profile</p>
            </div>
          </div>
          <Link
            href="/seller/dashboard/sellerprofile"
            className="bg-gradient-to-r from-indigo-500 to-blue-500 text-white px-6 py-2 rounded-lg shadow hover:from-indigo-600 hover:to-blue-600 transition font-semibold"
          >
            View / Edit Profile
        </Link>
      </div>

        {/* Seller Info Card */}
        {sellerInfo && (
          <div className="bg-white rounded-xl shadow p-6 border border-indigo-100 mb-10">
            <h2 className="text-xl font-semibold text-indigo-700 mb-4">Account Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p><span className="font-semibold">Seller ID:</span> {sellerInfo.id}</p>
                <p><span className="font-semibold">Email:</span> {sellerInfo.email}</p>
                <p><span className="font-semibold">Phone:</span> {sellerInfo.phone_number}</p>
              </div>
              <div>
                <p><span className="font-semibold">Created At:</span> {new Date(sellerInfo.created_at).toLocaleString()}</p>
                {/* Add more fields as needed */}
              </div>
            </div>
          </div>
        )}

        {/* Products Section */}
        <div className="bg-white rounded-xl shadow p-6 border border-indigo-100 mb-10">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-indigo-700">My Products</h2>
            <Link href="/seller/dashboard/products/new" className="bg-gradient-to-r from-indigo-500 to-blue-500 text-white px-6 py-2 rounded-lg shadow hover:from-indigo-600 hover:to-blue-600 transition font-semibold">
              + Add Product
            </Link>
          </div>
          <div className="grid gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08 }}
                whileHover={{ scale: 1.03, boxShadow: "0 8px 32px rgba(80,80,200,0.15)" }}
                className="bg-white rounded-2xl shadow-lg border border-indigo-100 flex flex-col overflow-hidden transition-all"
              >
                {/* Product Image */}
                <div className="relative bg-gray-50 h-56 flex items-center justify-center">
                  {product.image_urls && product.image_urls.length > 0 ? (
                    <img
                      src={product.image_urls[0]}
                      alt={product.name}
                      className="object-contain h-44 w-full transition-transform duration-300 hover:scale-105"
                    />
                  ) : (
                    <div className="text-gray-300 text-6xl">🖼️</div>
                  )}
                  {/* In Stock Badge */}
                  <div className="absolute top-3 right-3">
                    {product.in_stock ? (
                      <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold shadow">
                        <FaCheckCircle className="mr-1" /> In Stock
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold shadow">
                        <FaTimesCircle className="mr-1" /> Out of Stock
                      </span>
                    )}
                  </div>
                </div>
                {/* Product Info */}
                <div className="flex-1 flex flex-col p-4">
                  <h3 className="text-lg font-bold text-indigo-800 mb-1 truncate">{product.name}</h3>
                  <div className="text-xl font-semibold text-green-700 mb-2">
                    {product.price_usd} {product.currency || "USD"}
                  </div>
                  <div className="text-sm text-gray-600 mb-2 line-clamp-2">{product.description}</div>
                  <div className="flex flex-wrap gap-2 text-xs text-gray-500 mb-2">
                    <span>SKU: {product.sku || "N/A"}</span>
                    <span>HSN: {product.hsn_code || "N/A"}</span>
                    <span>Category: {product.category || "N/A"}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs text-gray-500 mb-2">
                    <span>MOQ: {product.min_order_quantity}</span>
                    <span>Origin: {product.country_of_origin}</span>
                  </div>
                  {/* Bulk Pricing */}
                  {product.bulk_pricing && Array.isArray(product.bulk_pricing) && product.bulk_pricing.length > 0 && (
                    <div className="mb-2">
                      <span className="font-semibold text-xs text-indigo-700">Bulk Pricing:</span>
                      <ul className="ml-2 list-disc text-xs text-gray-700">
                        {product.bulk_pricing.map((bp, i) => (
                          <li key={i}>
                            {bp.min_qty}+: {bp.price} {product.currency || "USD"}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {/* Dimensions & Weight */}
                  <div className="flex flex-wrap gap-2 text-xs text-gray-500 mb-2">
                    <span>
                      Dimensions:{" "}
                      {product.dimensions_cm
                        ? `L:${product.dimensions_cm.length || "-"} W:${product.dimensions_cm.width || "-"} H:${product.dimensions_cm.height || "-"}`
                        : "N/A"}
                    </span>
                    <span>Weight: {product.weight_kg || "N/A"} kg</span>
                  </div>
                  {/* Documents */}
                  {product.documents && product.documents.length > 0 && (
                    <div className="mb-2">
                      <span className="font-semibold text-xs text-indigo-700">Documents:</span>
                      <ul className="ml-2 list-disc text-xs">
                        {product.documents.map((doc, i) => (
                          <li key={i}>
                            <a href={doc} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
                              Document {i + 1}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {/* Created/Updated */}
                  <div className="flex flex-wrap gap-2 text-xs text-gray-400 mt-auto">
                    <span>Created: {new Date(product.created_at).toLocaleDateString()}</span>
                    <span>Updated: {new Date(product.updated_at).toLocaleDateString()}</span>
                  </div>
                  {/* Actions */}
                  <div className="flex gap-3 mt-4">
                    <Link
                      href={`/seller/products/${product.id}/edit`}
                      className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-1 rounded-lg text-sm font-semibold transition"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => deleteProduct(product.id)}
                      className="bg-red-100 hover:bg-red-200 text-red-600 px-4 py-1 rounded-lg text-sm font-semibold transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
            {products.length === 0 && (
              <div className="col-span-full text-center text-gray-400 py-10">
                No products found.
              </div>
            )}
          </div>
        </div>

        {/* Seller Profile Section (as a card) */}
        {/* This section is now moved to the top bar */}
      </div>
    </div>
  );
}
