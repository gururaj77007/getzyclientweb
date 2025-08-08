'use client';

import React, { useState } from "react";

import { useAuth } from "../../../../context/AuthContext";
import { FaPlusCircle, FaTrash } from "react-icons/fa";
import { motion } from "framer-motion";
import axios from "axios";

export default function AddProductPage() {
  const { user } = useAuth();

  // Product fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [sku, setSku] = useState('');
  const [hsn_code, setHsnCode] = useState('');
  const [category, setCategory] = useState('');
  const [price_usd, setPriceUsd] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [min_order_quantity, setMinOrderQuantity] = useState(1);
  const [bulk_pricing, setBulkPricing] = useState([{ min_qty: '', price: '' }]);
  const [country_of_origin, setCountryOfOrigin] = useState('');
  const [export_compliance, setExportCompliance] = useState('');
  const [in_stock, setInStock] = useState(true);
  const [weight_kg, setWeightKg] = useState('');
  const [dimensions_cm, setDimensionsCm] = useState({ length: '', width: '', height: '' });
  const [imageFiles, setImageFiles] = useState([]);
  const [image_urls, setImageUrls] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [docFiles, setDocFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Handle image upload
  const handleImageChange = async (e) => {
    const files = Array.from(e.target.files);
    setImageFiles(files);

    if (!user) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const token = await user.getIdToken();
      const uploadedUrls = [];
      for (const file of files) {
        const formData = new FormData();
        formData.append('image', file);
        const res = await axios.post(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/products/upload-image`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'multipart/form-data',
            },
          }
        );
        uploadedUrls.push(res.data.url);
      }
      setImageUrls(uploadedUrls);
    } catch (err) {
      setErrorMsg(err?.response?.data?.error || 'Image upload failed');
    }
    setLoading(false);
  };

  // Handle document upload (optional, similar to image upload)
  const handleDocChange = (e) => {
    const files = Array.from(e.target.files);
    setDocFiles(files);
    // You can implement document upload logic similar to images if needed
    // For now, just store file names
    setDocuments(files.map(f => f.name));
  };

  // Handle bulk pricing
  const handleBulkPricingChange = (idx, field, value) => {
    setBulkPricing(prev =>
      prev.map((bp, i) => (i === idx ? { ...bp, [field]: value } : bp))
    );
  };

  const addBulkPricing = () => setBulkPricing([...bulk_pricing, { min_qty: '', price: '' }]);
  const removeBulkPricing = (idx) => setBulkPricing(bulk_pricing.filter((_, i) => i !== idx));

  // Handle dimensions
  const handleDimensionChange = (field, value) => {
    setDimensionsCm(prev => ({ ...prev, [field]: value }));
  };

  // Submit product
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const token = await user.getIdToken();
      // Convert bulk_pricing to array of objects with numbers
      const bulkPricingClean = bulk_pricing
        .filter(bp => bp.min_qty && bp.price)
        .map(bp => ({
          min_qty: parseInt(bp.min_qty, 10),
          price: parseFloat(parseFloat(bp.price).toFixed(2))
        }));
        console.log(bulkPricingClean)

      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/products`,
        {
          name,
          description,
          sku,
          hsn_code,
          category,
          price_usd: parseFloat(price_usd),
          currency,
          min_order_quantity: parseInt(min_order_quantity),
          bulk_pricing: bulk_pricing,
          country_of_origin,
          export_compliance,
          in_stock,
          weight_kg: weight_kg ? parseFloat(weight_kg) : null,
          dimensions_cm,
          image_urls,
          documents,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setSuccessMsg('Product added successfully!');
      // Optionally, reset form here
    } catch (err) {
      setErrorMsg(err?.response?.data?.error || 'Product creation failed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 py-10">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-xl border border-indigo-100 p-8"
        >
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <div className="bg-indigo-100 rounded-full p-3">
              <FaPlusCircle className="text-3xl text-indigo-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Add New Product</h1>
              <p className="text-gray-500">Enter your product details below</p>
            </div>
          </div>

          {errorMsg && <div className="bg-red-100 text-red-700 p-2 rounded mb-4">{errorMsg}</div>}
          {successMsg && <div className="bg-green-100 text-green-700 p-2 rounded mb-4">{successMsg}</div>}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <div>
              <label className="block font-medium text-gray-700 mb-1">Product Name</label>
              <input
                type="text"
                className="w-full border border-indigo-200 p-2 rounded-lg focus:ring-2 focus:ring-indigo-400 transition"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </div>
            {/* Description */}
            <div>
              <label className="block font-medium text-gray-700 mb-1">Description</label>
              <textarea
                className="w-full border border-indigo-200 p-2 rounded-lg focus:ring-2 focus:ring-indigo-400 transition"
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={3}
              />
            </div>
            {/* SKU, HSN, Category */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block font-medium text-gray-700 mb-1">SKU</label>
                <input
                  type="text"
                  className="w-full border border-indigo-200 p-2 rounded-lg"
                  value={sku}
                  onChange={e => setSku(e.target.value)}
                />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-1">HSN Code</label>
                <input
                  type="text"
                  className="w-full border border-indigo-200 p-2 rounded-lg"
                  value={hsn_code}
                  onChange={e => setHsnCode(e.target.value)}
                />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-1">Category</label>
                <input
                  type="text"
                  className="w-full border border-indigo-200 p-2 rounded-lg"
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                />
              </div>
            </div>
            {/* Price, Currency, MOQ */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block font-medium text-gray-700 mb-1">Price (USD)</label>
                <input
                  type="number"
                  className="w-full border border-indigo-200 p-2 rounded-lg"
                  value={price_usd}
                  onChange={e => setPriceUsd(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-1">Currency</label>
                <input
                  type="text"
                  className="w-full border border-indigo-200 p-2 rounded-lg"
                  value={currency}
                  onChange={e => setCurrency(e.target.value)}
                />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-1">Min Order Quantity</label>
                <input
                  type="number"
                  className="w-full border border-indigo-200 p-2 rounded-lg"
                  value={min_order_quantity}
                  onChange={e => setMinOrderQuantity(e.target.value)}
                />
              </div>
            </div>
            {/* Bulk Pricing */}
            <div>
              <label className="block font-medium text-gray-700 mb-1">Bulk Pricing</label>
              {bulk_pricing.map((bp, idx) => (
                <div key={idx} className="flex gap-2 mb-2">
                  <input
                    type="number"
                    placeholder="Min Qty"
                    className="border border-indigo-200 p-2 rounded-lg w-1/3"
                    value={bp.min_qty}
                    onChange={e => handleBulkPricingChange(idx, 'min_qty', e.target.value)}
                  />
                  <input
                    type="number"
                    placeholder="Price"
                    className="border border-indigo-200 p-2 rounded-lg w-1/3"
                    value={bp.price}
                    onChange={e => handleBulkPricingChange(idx, 'price', e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeBulkPricing(idx)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <FaTrash />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addBulkPricing}
                className="text-sm text-blue-600 underline"
              >
                + Add Bulk Pricing
              </button>
            </div>
            {/* Country, Export Compliance, In Stock */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block font-medium text-gray-700 mb-1">Country of Origin</label>
                <input
                  type="text"
                  className="w-full border border-indigo-200 p-2 rounded-lg"
                  value={country_of_origin}
                  onChange={e => setCountryOfOrigin(e.target.value)}
                />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-1">Export Compliance</label>
                <input
                  type="text"
                  className="w-full border border-indigo-200 p-2 rounded-lg"
                  value={export_compliance}
                  onChange={e => setExportCompliance(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2 mt-6">
                <input
                  type="checkbox"
                  checked={in_stock}
                  onChange={e => setInStock(e.target.checked)}
                  className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
                />
                <label className="text-gray-700">In Stock</label>
              </div>
            </div>
            {/* Weight, Dimensions */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block font-medium text-gray-700 mb-1">Weight (kg)</label>
                <input
                  type="number"
                  className="w-full border border-indigo-200 p-2 rounded-lg"
                  value={weight_kg}
                  onChange={e => setWeightKg(e.target.value)}
                />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-1">Length (cm)</label>
                <input
                  type="number"
                  className="w-full border border-indigo-200 p-2 rounded-lg"
                  value={dimensions_cm.length}
                  onChange={e => handleDimensionChange('length', e.target.value)}
                />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-1">Width (cm)</label>
                <input
                  type="number"
                  className="w-full border border-indigo-200 p-2 rounded-lg"
                  value={dimensions_cm.width}
                  onChange={e => handleDimensionChange('width', e.target.value)}
                />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-1">Height (cm)</label>
                <input
                  type="number"
                  className="w-full border border-indigo-200 p-2 rounded-lg"
                  value={dimensions_cm.height}
                  onChange={e => handleDimensionChange('height', e.target.value)}
                />
              </div>
            </div>
            {/* Image Upload */}
            <div>
              <label className="block font-medium text-gray-700 mb-1">Product Images</label>
              <input
                type="file"
                accept="image/jpeg,image/png"
                multiple
                onChange={handleImageChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
              />
              <div className="flex gap-2 mt-2 flex-wrap">
                {image_urls.map((url, idx) => (
                  <img
                    key={idx}
                    src={url}
                    alt={`Product ${idx + 1}`}
                    className="w-16 h-16 object-cover rounded border"
                  />
                ))}
              </div>
            </div>
            {/* Document Upload (optional) */}
            <div>
              <label className="block font-medium text-gray-700 mb-1">Documents</label>
              <input
                type="file"
                multiple
                onChange={handleDocChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
              />
              <div className="flex gap-2 mt-2 flex-wrap">
                {docFiles.map((file, idx) => (
                  <span key={idx} className="text-xs bg-indigo-50 px-2 py-1 rounded">{file.name}</span>
                ))}
              </div>
            </div>
            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="bg-gradient-to-r from-indigo-500 to-blue-500 text-white px-8 py-2 rounded-lg shadow hover:from-indigo-600 hover:to-blue-600 transition font-semibold"
              >
                {loading ? "Adding..." : "Add Product"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
