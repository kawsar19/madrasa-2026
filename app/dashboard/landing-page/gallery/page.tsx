'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { PhotoIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

interface GalleryImage {
  id: number;
  title?: string;
  image_url: string;
  description?: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export default function GalleryManagementPage() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    image_url: '',
    description: '',
    display_order: 0,
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');

  useEffect(() => {
    fetchGallery();
  }, []);

  const fetchGallery = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/landing-page/gallery`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setImages(response.data.data || []);
    } catch (error) {
      console.error('Error fetching gallery:', error);
      alert('Gallery লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      alert('একটি ছবি নির্বাচন করুন');
      return;
    }

    try {
      setUploading(true);
      const token = localStorage.getItem('token');
      
      // Upload image
      const uploadFormData = new FormData();
      uploadFormData.append('image', selectedFile);
      
      const uploadResponse = await axios.post(`${API_URL}/landing-page/upload`, uploadFormData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      const imageUrl = uploadResponse.data.data.url;

      // Save to gallery
      await axios.post(`${API_URL}/landing-page/gallery`, {
        ...formData,
        image_url: imageUrl,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert('✅ ছবি সফলভাবে যোগ করা হয়েছে!');
      setShowAddModal(false);
      resetForm();
      fetchGallery();
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('ছবি upload করতে সমস্যা হয়েছে');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('আপনি কি এই ছবি মুছে ফেলতে চান?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/landing-page/gallery/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('✅ ছবি মুছে ফেলা হয়েছে');
      fetchGallery();
    } catch (error) {
      console.error('Error deleting image:', error);
      alert('ছবি মুছতে সমস্যা হয়েছে');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      image_url: '',
      description: '',
      display_order: 0,
    });
    setSelectedFile(null);
    setPreviewUrl('');
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gallery Management</h1>
          <p className="text-gray-600 mt-1">Landing page এর জন্য ছবি যোগ করুন</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold px-6 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg"
        >
          <PlusIcon className="w-5 h-5" />
          নতুন ছবি যোগ করুন
        </button>
      </div>

      {/* Gallery Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : images.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <PhotoIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-xl text-gray-600">কোন ছবি যোগ করা হয়নি</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="mt-4 text-indigo-600 hover:text-indigo-700 font-medium"
          >
            প্রথম ছবি যোগ করুন
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {images.map((image) => (
            <div key={image.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
              <div className="aspect-video bg-gray-100 flex items-center justify-center">
                {image.image_url ? (
                  <img 
                    src={`${API_URL.replace('/api', '')}${image.image_url}`}
                    alt={image.title || 'Gallery'} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <PhotoIcon className="w-16 h-16 text-gray-400" />
                )}
              </div>
              <div className="p-4">
                {image.title && (
                  <h3 className="font-bold text-gray-900 mb-1">{image.title}</h3>
                )}
                {image.description && (
                  <p className="text-sm text-gray-600 mb-3">{image.description}</p>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">Order: {image.display_order}</span>
                  <button
                    onClick={() => handleDelete(image.id)}
                    className="text-red-600 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Image Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">নতুন ছবি যোগ করুন</h2>
            </div>

            <div className="p-6 space-y-4">
              {/* File Upload */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  ছবি নির্বাচন করুন *
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                {previewUrl && (
                  <div className="mt-4">
                    <img 
                      src={previewUrl} 
                      alt="Preview" 
                      className="w-full max-h-64 object-cover rounded-lg"
                    />
                  </div>
                )}
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Title (ঐচ্ছিক)</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Classroom Photo"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Description (ঐচ্ছিক)</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                  placeholder="Photo description..."
                />
              </div>

              {/* Display Order */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Display Order</label>
                <input
                  type="number"
                  value={formData.display_order}
                  onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  min="0"
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex gap-3">
              <button
                onClick={handleUpload}
                disabled={uploading || !selectedFile}
                className="flex-1 bg-green-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? 'Upload হচ্ছে...' : '✓ যোগ করুন'}
              </button>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
                className="bg-gray-200 text-gray-700 font-bold py-3 px-6 rounded-lg hover:bg-gray-300 transition-colors"
              >
                বাতিল
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

