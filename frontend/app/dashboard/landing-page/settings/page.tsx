'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { 
  SwatchIcon, 
  GlobeAltIcon, 
  PhotoIcon,
  EyeIcon,
  CheckIcon
} from '@heroicons/react/24/outline';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export default function LandingPageSettingsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(1);
  const [formData, setFormData] = useState({
    template_id: 1,
    hero_title: '',
    hero_subtitle: '',
    about_title: '',
    about_description: '',
    message1_name: '',
    message1_designation: '',
    message1_text: '',
    message1_image: '',
    message2_name: '',
    message2_designation: '',
    message2_text: '',
    message2_image: '',
    message3_name: '',
    message3_designation: '',
    message3_text: '',
    message3_image: '',
    contact_email: '',
    contact_phone: '',
    contact_address: '',
    facebook_url: '',
    youtube_url: '',
    twitter_url: '',
    instagram_url: '',
    landing_page_url: '',
    primary_color: '#3B82F6',
    secondary_color: '#10B981',
    show_stats: true,
    stat1_number: '500+',
    stat1_label: 'শিক্ষার্থী',
    stat2_number: '50+',
    stat2_label: 'শিক্ষক',
    stat3_number: '10+',
    stat3_label: 'বছরের অভিজ্ঞতা',
    stat4_number: '100+',
    stat4_label: 'কৃতি শিক্ষার্থী',
    show_features: true,
    feature1_icon: '🎓',
    feature1_title: 'মানসম্মত শিক্ষা',
    feature1_description: '',
    feature2_icon: '👨‍🏫',
    feature2_title: 'অভিজ্ঞ শিক্ষক',
    feature2_description: '',
    feature3_icon: '🏆',
    feature3_title: 'সফলতার রেকর্ড',
    feature3_description: '',
    feature4_icon: '🕌',
    feature4_title: 'ইসলামিক পরিবেশ',
    feature4_description: '',
    show_classes: true,
    show_teachers: true,
    show_gallery: true,
    show_announcements: true,
    show_contact: true,
  });
  const [madrasaSlug, setMadrasaSlug] = useState('');
  const [customDomain, setCustomDomain] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchSettings();
    fetchMadrasaInfo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/landing-page/settings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const settings = response.data.data;
      setFormData({
        template_id: settings.template_id || 1,
        hero_title: settings.hero_title || '',
        hero_subtitle: settings.hero_subtitle || '',
        about_title: settings.about_title || '',
        about_description: settings.about_description || '',
        message1_name: settings.message1_name || '',
        message1_designation: settings.message1_designation || '',
        message1_text: settings.message1_text || '',
        message1_image: settings.message1_image || '',
        message2_name: settings.message2_name || '',
        message2_designation: settings.message2_designation || '',
        message2_text: settings.message2_text || '',
        message2_image: settings.message2_image || '',
        message3_name: settings.message3_name || '',
        message3_designation: settings.message3_designation || '',
        message3_text: settings.message3_text || '',
        message3_image: settings.message3_image || '',
        contact_email: settings.contact_email || '',
        contact_phone: settings.contact_phone || '',
        contact_address: settings.contact_address || '',
        facebook_url: settings.facebook_url || '',
        youtube_url: settings.youtube_url || '',
        twitter_url: settings.twitter_url || '',
        instagram_url: settings.instagram_url || '',
        landing_page_url: settings.landing_page_url || '',
        primary_color: settings.primary_color || '#3B82F6',
        secondary_color: settings.secondary_color || '#10B981',
        show_stats: settings.show_stats !== false,
        stat1_number: settings.stat1_number || '500+',
        stat1_label: settings.stat1_label || 'শিক্ষার্থী',
        stat2_number: settings.stat2_number || '50+',
        stat2_label: settings.stat2_label || 'শিক্ষক',
        stat3_number: settings.stat3_number || '10+',
        stat3_label: settings.stat3_label || 'বছরের অভিজ্ঞতা',
        stat4_number: settings.stat4_number || '100+',
        stat4_label: settings.stat4_label || 'কৃতি শিক্ষার্থী',
        show_features: settings.show_features !== false,
        feature1_icon: settings.feature1_icon || '🎓',
        feature1_title: settings.feature1_title || 'মানসম্মত শিক্ষা',
        feature1_description: settings.feature1_description || '',
        feature2_icon: settings.feature2_icon || '👨‍🏫',
        feature2_title: settings.feature2_title || 'অভিজ্ঞ শিক্ষক',
        feature2_description: settings.feature2_description || '',
        feature3_icon: settings.feature3_icon || '🏆',
        feature3_title: settings.feature3_title || 'সফলতার রেকর্ড',
        feature3_description: settings.feature3_description || '',
        feature4_icon: settings.feature4_icon || '🕌',
        feature4_title: settings.feature4_title || 'ইসলামিক পরিবেশ',
        feature4_description: settings.feature4_description || '',
        show_classes: settings.show_classes !== false,
        show_teachers: settings.show_teachers !== false,
        show_gallery: settings.show_gallery !== false,
        show_announcements: settings.show_announcements !== false,
        show_contact: settings.show_contact !== false,
      });
      setSelectedTemplate(settings.template_id || 1);
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMadrasaInfo = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/madrasas/${user?.madrasa_id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const madrasa = response.data.data;
      setMadrasaSlug(madrasa.slug || '');
      setCustomDomain(madrasa.custom_domain || '');
    } catch (error) {
      console.error('Error fetching madrasa:', error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleTemplateChange = (templateId: number) => {
    setSelectedTemplate(templateId);
    setFormData(prev => ({ ...prev, template_id: templateId }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/landing-page/settings`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('✅ সেটিংস সফলভাবে সংরক্ষিত হয়েছে!');
    } catch (error: any) {
      console.error('Error saving settings:', error);
      const errorMessage = error.response?.data?.details || error.response?.data?.error || 'সেটিংস সংরক্ষণ করতে সমস্যা হয়েছে';
      alert(`❌ ${errorMessage}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDomainUpdate = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/landing-page/domain`, {
        slug: madrasaSlug,
        custom_domain: customDomain
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('✅ Domain সেটিংস আপডেট হয়েছে!');
    } catch (error) {
      console.error('Error updating domain:', error);
      const err = error as { response?: { data?: { error?: string } } };
      alert(err.response?.data?.error || 'Domain আপডেট করতে সমস্যা হয়েছে');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, fieldName: 'message1_image' | 'message2_image' | 'message3_image') => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('শুধুমাত্র ছবি ফাইল আপলোড করুন');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('ছবির সাইজ সর্বোচ্চ 5MB হতে পারে');
      return;
    }

    try {
      setUploading(true);
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('image', file);

      const response = await axios.post(`${API_URL}/landing-page/upload`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      // Update form data with the uploaded image URL
      setFormData(prev => ({
        ...prev,
        [fieldName]: response.data.data.url
      }));

      alert('✅ ছবি সফলভাবে আপলোড হয়েছে!');
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('ছবি আপলোড করতে সমস্যা হয়েছে');
    } finally {
      setUploading(false);
    }
  };

  const templates = [
    { id: 1, name: 'Modern Blue', icon: '🎓', color: 'from-blue-600 to-indigo-700' },
    { id: 2, name: 'Islamic Green', icon: '☪️', color: 'from-green-700 to-teal-600' },
    { id: 3, name: 'Vibrant Orange', icon: '🎨', color: 'from-orange-500 to-pink-600' },
    { id: 4, name: 'Professional', icon: '🎩', color: 'from-gray-800 to-gray-900' },
    { id: 5, name: 'Elegant Purple', icon: '✨', color: 'from-purple-600 to-pink-600' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Landing Page Settings</h1>
        <p className="text-gray-600 mt-1">আপনার মাদরাসার ওয়েবসাইট কাস্টমাইজ করুন</p>
      </div>

      {/* Preview & Domain Info */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl p-6 mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <p className="text-sm opacity-90 mb-1">আপনার Landing Page URL:</p>
            {madrasaSlug && (
              <p className="text-lg font-bold">
                {window.location.origin}/{madrasaSlug}
              </p>
            )}
            {customDomain && (
              <p className="text-sm opacity-90 mt-2">
                Custom Domain: {customDomain}
              </p>
            )}
          </div>
          {madrasaSlug && (
            <a
              href={`/${madrasaSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-white text-blue-600 px-6 py-3 rounded-lg font-bold hover:bg-blue-50 transition-colors"
            >
              <EyeIcon className="w-5 h-5" />
              Preview দেখুন
            </a>
          )}
        </div>
      </div>

      {/* Landing Page URL Field */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <GlobeAltIcon className="w-6 h-6 text-indigo-600" />
          Landing Page URL
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Landing Page URL (ঐচ্ছিক)
            </label>
            <input
              type="url"
              name="landing_page_url"
              value={formData.landing_page_url}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="https://your-madrasa.com"
            />
            <p className="text-xs text-gray-500 mt-1">
              আপনার নিজস্ব landing page URL যোগ করুন (যদি থাকে)
            </p>
          </div>
        </div>
      </div>

      {/* Template Selection */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <PhotoIcon className="w-6 h-6 text-indigo-600" />
          Template নির্বাচন করুন
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {templates.map((template) => (
            <button
              key={template.id}
              onClick={() => handleTemplateChange(template.id)}
              className={`p-6 rounded-xl border-4 transition-all ${
                selectedTemplate === template.id
                  ? 'border-indigo-600 bg-indigo-50 scale-105'
                  : 'border-gray-200 hover:border-indigo-300'
              }`}
            >
              <div className={`text-4xl mb-2 bg-gradient-to-r ${template.color} w-16 h-16 mx-auto rounded-lg flex items-center justify-center`}>
                <span className="filter drop-shadow-lg">{template.icon}</span>
              </div>
              <p className="text-sm font-bold text-gray-900">{template.name}</p>
              {selectedTemplate === template.id && (
                <div className="mt-2">
                  <span className="inline-flex items-center gap-1 bg-indigo-600 text-white text-xs px-2 py-1 rounded-full">
                    <CheckIcon className="w-3 h-3" />
                    নির্বাচিত
                  </span>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Hero Section Settings */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Hero Section</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Hero Title</label>
            <input
              type="text"
              name="hero_title"
              value={formData.hero_title}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="আমাদের মাদরাসায় স্বাগতম"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Hero Subtitle</label>
            <input
              type="text"
              name="hero_subtitle"
              value={formData.hero_subtitle}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="ইসলামী শিক্ষায় শিক্ষিত হোন"
            />
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">About Section</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">About Title</label>
            <input
              type="text"
              name="about_title"
              value={formData.about_title}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">About Description</label>
            <textarea
              name="about_description"
              value={formData.about_description}
              onChange={handleInputChange}
              rows={5}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
            />
          </div>
        </div>
      </div>

      {/* Message 1 */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">বাণী ১ (যেমন: প্রতিষ্ঠাতা, মোহতামিম, সভাপতি)</h2>
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">নাম</label>
              <input
                type="text"
                name="message1_name"
                value={formData.message1_name}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="মাওলানা আবদুল করিম"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">পদবী</label>
              <input
                type="text"
                name="message1_designation"
                value={formData.message1_designation}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="প্রতিষ্ঠাতা / মোহতামিম / সভাপতি"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">বাণী</label>
            <textarea
              name="message1_text"
              value={formData.message1_text}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
              placeholder="শিক্ষা হলো মানুষের মানবিকতা বিকাশের প্রধান মাধ্যম..."
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">ছবি (optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageUpload(e, 'message1_image')}
              disabled={uploading}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            {uploading && <p className="text-sm text-indigo-600 mt-1">আপলোড হচ্ছে...</p>}
            {formData.message1_image && (
              <div className="mt-2 flex items-center gap-2">
                <img 
                  src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:8000'}${formData.message1_image}`}
                  alt="Message 1" 
                  className="w-16 h-16 rounded-full object-cover border-2 border-gray-300"
                />
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, message1_image: '' }))}
                  className="text-sm text-red-600 hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Message 2 */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">বাণী ২</h2>
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">নাম</label>
              <input
                type="text"
                name="message2_name"
                value={formData.message2_name}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="হাফেজ মোহাম্মদ রহিম"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">পদবী</label>
              <input
                type="text"
                name="message2_designation"
                value={formData.message2_designation}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="সভাপতি / সেক্রেটারি"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">বাণী</label>
            <textarea
              name="message2_text"
              value={formData.message2_text}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
              placeholder="আমাদের প্রতিষ্ঠানে শিক্ষার্থীদের জন্য সর্বোত্তম শিক্ষার পরিবেশ নিশ্চিত করা হয়..."
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">ছবি (optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageUpload(e, 'message2_image')}
              disabled={uploading}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            {uploading && <p className="text-sm text-indigo-600 mt-1">আপলোড হচ্ছে...</p>}
            {formData.message2_image && (
              <div className="mt-2 flex items-center gap-2">
                <img 
                  src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:8000'}${formData.message2_image}`}
                  alt="Message 2" 
                  className="w-16 h-16 rounded-full object-cover border-2 border-gray-300"
                />
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, message2_image: '' }))}
                  className="text-sm text-red-600 hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Message 3 */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">বাণী ৩</h2>
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">নাম</label>
              <input
                type="text"
                name="message3_name"
                value={formData.message3_name}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="মাওলানা সাইফুল ইসলাম"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">পদবী</label>
              <input
                type="text"
                name="message3_designation"
                value={formData.message3_designation}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="শিক্ষা সচিব"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">বাণী</label>
            <textarea
              name="message3_text"
              value={formData.message3_text}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
              placeholder="শিক্ষার্থীদের সামগ্রিক উন্নয়নে আমরা প্রতিশ্রুতিবদ্ধ..."
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">ছবি (optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageUpload(e, 'message3_image')}
              disabled={uploading}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            {uploading && <p className="text-sm text-indigo-600 mt-1">আপলোড হচ্ছে...</p>}
            {formData.message3_image && (
              <div className="mt-2 flex items-center gap-2">
                <img 
                  src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:8000'}${formData.message3_image}`}
                  alt="Message 3" 
                  className="w-16 h-16 rounded-full object-cover border-2 border-gray-300"
                />
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, message3_image: '' }))}
                  className="text-sm text-red-600 hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Contact Information */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">যোগাযোগের তথ্য</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Email</label>
            <input
              type="email"
              name="contact_email"
              value={formData.contact_email}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Phone</label>
            <input
              type="tel"
              name="contact_phone"
              value={formData.contact_phone}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-gray-700 mb-2">Address</label>
            <textarea
              name="contact_address"
              value={formData.contact_address}
              onChange={handleInputChange}
              rows={2}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
            />
          </div>
        </div>
      </div>

      {/* Social Media */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Social Media</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Facebook URL</label>
            <input
              type="url"
              name="facebook_url"
              value={formData.facebook_url}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="https://facebook.com/your-page"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">YouTube URL</label>
            <input
              type="url"
              name="youtube_url"
              value={formData.youtube_url}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="https://youtube.com/your-channel"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Twitter URL</label>
            <input
              type="url"
              name="twitter_url"
              value={formData.twitter_url}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="https://twitter.com/your-handle"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Instagram URL</label>
            <input
              type="url"
              name="instagram_url"
              value={formData.instagram_url}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="https://instagram.com/your-profile"
            />
          </div>
        </div>
      </div>

      {/* Colors */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <SwatchIcon className="w-6 h-6 text-indigo-600" />
          রঙ নির্বাচন
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Primary Color</label>
            <div className="flex gap-2">
              <input
                type="color"
                name="primary_color"
                value={formData.primary_color}
                onChange={handleInputChange}
                className="h-12 w-20 rounded cursor-pointer"
              />
              <input
                type="text"
                value={formData.primary_color}
                onChange={(e) => setFormData(prev => ({ ...prev, primary_color: e.target.value }))}
                className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Secondary Color</label>
            <div className="flex gap-2">
              <input
                type="color"
                name="secondary_color"
                value={formData.secondary_color}
                onChange={handleInputChange}
                className="h-12 w-20 rounded cursor-pointer"
              />
              <input
                type="text"
                value={formData.secondary_color}
                onChange={(e) => setFormData(prev => ({ ...prev, secondary_color: e.target.value }))}
                className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Section */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">পরিসংখ্যান (Statistics)</h2>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="show_stats"
              checked={formData.show_stats}
              onChange={handleInputChange}
              className="w-5 h-5 text-indigo-600 rounded"
            />
            <span className="text-sm font-medium">দেখান</span>
          </label>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Stat 1 Number</label>
            <input
              type="text"
              name="stat1_number"
              value={formData.stat1_number}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="500+"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Stat 1 Label</label>
            <input
              type="text"
              name="stat1_label"
              value={formData.stat1_label}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="শিক্ষার্থী"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Stat 2 Number</label>
            <input
              type="text"
              name="stat2_number"
              value={formData.stat2_number}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="50+"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Stat 2 Label</label>
            <input
              type="text"
              name="stat2_label"
              value={formData.stat2_label}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="শিক্ষক"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Stat 3 Number</label>
            <input
              type="text"
              name="stat3_number"
              value={formData.stat3_number}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="10+"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Stat 3 Label</label>
            <input
              type="text"
              name="stat3_label"
              value={formData.stat3_label}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="বছরের অভিজ্ঞতা"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Stat 4 Number</label>
            <input
              type="text"
              name="stat4_number"
              value={formData.stat4_number}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="100+"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Stat 4 Label</label>
            <input
              type="text"
              name="stat4_label"
              value={formData.stat4_label}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="কৃতি শিক্ষার্থী"
            />
          </div>
        </div>
      </div>

      {/* Features/Why Choose Us Section */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">বৈশিষ্ট্য / Why Choose Us</h2>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="show_features"
              checked={formData.show_features}
              onChange={handleInputChange}
              className="w-5 h-5 text-indigo-600 rounded"
            />
            <span className="text-sm font-medium">দেখান</span>
          </label>
        </div>
        
        {/* Feature 1 */}
        <div className="mb-6 p-4 border-2 border-gray-200 rounded-lg">
          <h3 className="font-bold text-gray-900 mb-3">Feature 1</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Icon (Emoji)</label>
              <input
                type="text"
                name="feature1_icon"
                value={formData.feature1_icon}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="🎓"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-2">Title</label>
              <input
                type="text"
                name="feature1_title"
                value={formData.feature1_title}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="মানসম্মত শিক্ষা"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
              <textarea
                name="feature1_description"
                value={formData.feature1_description}
                onChange={handleInputChange}
                rows={2}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                placeholder="আমরা উচ্চমানের ইসলামিক শিক্ষা প্রদান করি..."
              />
            </div>
          </div>
        </div>

        {/* Feature 2 */}
        <div className="mb-6 p-4 border-2 border-gray-200 rounded-lg">
          <h3 className="font-bold text-gray-900 mb-3">Feature 2</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Icon (Emoji)</label>
              <input
                type="text"
                name="feature2_icon"
                value={formData.feature2_icon}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="👨‍🏫"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-2">Title</label>
              <input
                type="text"
                name="feature2_title"
                value={formData.feature2_title}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="অভিজ্ঞ শিক্ষক"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
              <textarea
                name="feature2_description"
                value={formData.feature2_description}
                onChange={handleInputChange}
                rows={2}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                placeholder="আমাদের রয়েছে যোগ্য এবং অভিজ্ঞ শিক্ষকমণ্ডলী..."
              />
            </div>
          </div>
        </div>

        {/* Feature 3 */}
        <div className="mb-6 p-4 border-2 border-gray-200 rounded-lg">
          <h3 className="font-bold text-gray-900 mb-3">Feature 3</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Icon (Emoji)</label>
              <input
                type="text"
                name="feature3_icon"
                value={formData.feature3_icon}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="🏆"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-2">Title</label>
              <input
                type="text"
                name="feature3_title"
                value={formData.feature3_title}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="সফলতার রেকর্ড"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
              <textarea
                name="feature3_description"
                value={formData.feature3_description}
                onChange={handleInputChange}
                rows={2}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                placeholder="প্রতি বছর আমাদের ছাত্ররা উল্লেখযোগ্য সাফল্য অর্জন করে..."
              />
            </div>
          </div>
        </div>

        {/* Feature 4 */}
        <div className="mb-6 p-4 border-2 border-gray-200 rounded-lg">
          <h3 className="font-bold text-gray-900 mb-3">Feature 4</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Icon (Emoji)</label>
              <input
                type="text"
                name="feature4_icon"
                value={formData.feature4_icon}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="🕌"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-2">Title</label>
              <input
                type="text"
                name="feature4_title"
                value={formData.feature4_title}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="ইসলামিক পরিবেশ"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
              <textarea
                name="feature4_description"
                value={formData.feature4_description}
                onChange={handleInputChange}
                rows={2}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                placeholder="পরিপূর্ণ ইসলামিক পরিবেশে শিক্ষা প্রদান..."
              />
            </div>
          </div>
        </div>
      </div>

      {/* Features Toggle */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Sections দেখান/লুকান</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { name: 'show_classes', label: 'ক্লাসসমূহ' },
            { name: 'show_teachers', label: 'শিক্ষকগণ' },
            { name: 'show_gallery', label: 'Gallery' },
            { name: 'show_announcements', label: 'Announcements' },
            { name: 'show_contact', label: 'যোগাযোগ' },
          ].map((feature) => (
            <label key={feature.name} className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
              <input
                type="checkbox"
                name={feature.name}
                checked={formData[feature.name as keyof typeof formData] as boolean}
                onChange={handleInputChange}
                className="w-5 h-5 text-indigo-600 rounded"
              />
              <span className="font-medium text-gray-900">{feature.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Domain Settings */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <GlobeAltIcon className="w-6 h-6 text-indigo-600" />
          Domain Settings
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Subdomain/Slug (URL friendly name)
            </label>
            <div className="flex items-center gap-2">
              <span className="text-gray-600">{window.location.origin}/</span>
              <input
                type="text"
                value={madrasaSlug}
                onChange={(e) => setMadrasaSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="my-madrasa"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">শুধু lowercase letters, numbers এবং hyphens</p>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Custom Domain (ঐচ্ছিক)
            </label>
            <input
              type="text"
              value={customDomain}
              onChange={(e) => setCustomDomain(e.target.value.toLowerCase())}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="www.your-madrasa.com"
            />
            <p className="text-xs text-gray-500 mt-1">আপনার নিজস্ব domain যোগ করুন</p>
          </div>
          <button
            onClick={handleDomainUpdate}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Domain আপডেট করুন
          </button>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex gap-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex-1 bg-gradient-to-r from-green-600 to-teal-600 text-white font-bold py-4 px-6 rounded-lg hover:from-green-700 hover:to-teal-700 transition-all shadow-lg disabled:opacity-50"
        >
          {saving ? 'সংরক্ষণ হচ্ছে...' : '✓ সংরক্ষণ করুন'}
        </button>
        {madrasaSlug && (
          <a
            href={`/${madrasaSlug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-indigo-600 text-white font-bold py-4 px-6 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
          >
            <EyeIcon className="w-5 h-5" />
            Preview
          </a>
        )}
      </div>
    </div>
  );
}

