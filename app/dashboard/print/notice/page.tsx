'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { madrasaAPI } from '@/lib/api';
import { 
  DocumentTextIcon, 
  PrinterIcon, 
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon 
} from '@heroicons/react/24/outline';

interface NoticeTemplate {
  id: string;
  title: string;
  content: string;
  type: 'general' | 'exam' | 'holiday' | 'meeting' | 'fee';
  description: string;
}

interface MadrasaInfo {
  name: string;
  address: string;
  phone: string;
  email: string;
  principal_name: string;
}

const NoticePrintPage = () => {
  const { user } = useAuth();
  const [madrasaInfo, setMadrasaInfo] = useState<MadrasaInfo | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<NoticeTemplate | null>(null);
  const [customContent, setCustomContent] = useState('');
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeDate, setNoticeDate] = useState(new Date().toISOString().split('T')[0]);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [customMadrasaName, setCustomMadrasaName] = useState('');
  const [customMadrasaAddress, setCustomMadrasaAddress] = useState('');
  const [customPrincipalName, setCustomPrincipalName] = useState('');

  // Premade Notice Templates
  const noticeTemplates: NoticeTemplate[] = [
    {
      id: 'general-1',
      title: 'সাধারণ নোটিশ',
      type: 'general',
      description: 'সাধারণ ঘোষণার জন্য',
      content: `প্রিয় শিক্ষার্থী ও অভিভাবকবৃন্দ,

আপনাদের অবগতির জন্য জানানো যাচ্ছে যে:

[এখানে আপনার বার্তা লিখুন]

উপরোক্ত বিষয়ে আপনার সহযোগিতা কামনা করছি।

ধন্যবাদান্তে,
প্রধান শিক্ষক`
    },
    {
      id: 'exam-1',
      title: 'পরীক্ষার নোটিশ',
      type: 'exam',
      description: 'পরীক্ষা সংক্রান্ত ঘোষণা',
      content: `প্রিয় শিক্ষার্থী ও অভিভাবকবৃন্দ,

আপনাদের অবগতির জন্য জানানো যাচ্ছে যে:

পরীক্ষার বিবরণ:
- পরীক্ষার নাম: [পরীক্ষার নাম]
- শুরু তারিখ: [শুরু তারিখ]
- শেষ তারিখ: [শেষ তারিখ]
- সময়: [সময়]

গুরুত্বপূর্ণ নির্দেশনা:
- সময়মতো পরীক্ষার হলে উপস্থিত হতে হবে
- পরীক্ষার প্রয়োজনীয় সামগ্রী সাথে আনতে হবে
- মোবাইল ফোন পরীক্ষার হলে নিয়ে আসা যাবে না

সকল শিক্ষার্থীকে সময়মতো পরীক্ষায় অংশগ্রহণের জন্য অনুরোধ করা হচ্ছে।

ধন্যবাদান্তে,
প্রধান শিক্ষক`
    },
    {
      id: 'holiday-1',
      title: 'ছুটির নোটিশ',
      type: 'holiday',
      description: 'ছুটি সংক্রান্ত ঘোষণা',
      content: `প্রিয় শিক্ষার্থী ও অভিভাবকবৃন্দ,

আপনাদের অবগতির জন্য জানানো যাচ্ছে যে:

ছুটির বিবরণ:
- ছুটির কারণ: [ছুটির কারণ]
- শুরু তারিখ: [শুরু তারিখ]
- শেষ তারিখ: [শেষ তারিখ]
- ক্লাস পুনরায় শুরু: [ক্লাস শুরু তারিখ]

উপরোক্ত সময়ে মাদরাসা বন্ধ থাকবে।

ধন্যবাদান্তে,
প্রধান শিক্ষক`
    },
    {
      id: 'meeting-1',
      title: 'সভার নোটিশ',
      type: 'meeting',
      description: 'সভা সংক্রান্ত ঘোষণা',
      content: `প্রিয় শিক্ষক ও কর্মচারীবৃন্দ,

আপনাদের অবগতির জন্য জানানো যাচ্ছে যে:

সভার বিবরণ:
- সভার বিষয়: [সভার বিষয়]
- তারিখ: [তারিখ]
- সময়: [সময়]
- স্থান: [স্থান]

আলোচ্য বিষয়:
- [বিষয় ১]
- [বিষয় ২]
- [বিষয় ৩]

সকলকে সময়মতো উপস্থিত থাকার জন্য অনুরোধ করা হচ্ছে।

ধন্যবাদান্তে,
প্রধান শিক্ষক`
    },
    {
      id: 'fee-1',
      title: 'ফি সংক্রান্ত নোটিশ',
      type: 'fee',
      description: 'ফি সংক্রান্ত ঘোষণা',
      content: `প্রিয় অভিভাবকবৃন্দ,

আপনাদের অবগতির জন্য জানানো যাচ্ছে যে:

ফি বিবরণ:
- ফির ধরন: [ফির ধরন]
- পরিমাণ: [পরিমাণ] টাকা
- জমা দেওয়ার শেষ তারিখ: [শেষ তারিখ]
- জমা দেওয়ার স্থান: [স্থান]

গুরুত্বপূর্ণ নির্দেশনা:
- নির্দিষ্ট সময়ের মধ্যে ফি জমা দিতে হবে
- বিলম্বে ফি জমা দিলে অতিরিক্ত ফি দিতে হতে পারে
- ফি জমা দেওয়ার রসিদ সংরক্ষণ করতে হবে

আপনার সহযোগিতা কামনা করছি।

ধন্যবাদান্তে,
প্রধান শিক্ষক`
    }
  ];

  useEffect(() => {
    const fetchMadrasaInfo = async () => {
      if (user?.madrasa_id) {
        try {
          const response = await madrasaAPI.getById(user.madrasa_id);
          setMadrasaInfo(response.data);
          // Auto-populate custom fields with madrasa info
          setCustomMadrasaName(response.data.name || '');
          setCustomMadrasaAddress(response.data.address || '');
          setCustomPrincipalName(response.data.principal_name || '');
        } catch (error) {
          console.error('Error fetching madrasa info:', error);
        }
      }
    };

    fetchMadrasaInfo();
  }, [user]);

  const handleTemplateSelect = (template: NoticeTemplate) => {
    setSelectedTemplate(template);
    setCustomContent(template.content);
    setNoticeTitle(template.title);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      const currentDate = new Date(noticeDate).toLocaleDateString('bn-BD');
      const content = customContent
        .replace(/\n/g, '<br>')
        .replace(/\[মাদরাসার নাম\]/g, customMadrasaName || madrasaInfo?.name || '')
        .replace(/\[তারিখ\]/g, currentDate)
        .replace(/\[প্রধান শিক্ষক\]/g, customPrincipalName || madrasaInfo?.principal_name || '');

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Notice Print</title>
          <link rel="preconnect" href="https://fonts.googleapis.com">
          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
          <link href="https://fonts.googleapis.com/css2?family=Kalpurush:wght@400;700&display=swap" rel="stylesheet">
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Kalpurush:wght@400;700&display=swap');
            
            body { 
              font-family: 'Kalpurush', 'SolaimanLipi', 'Siyam Rupali', 'Noto Sans Bengali', Arial, sans-serif; 
              margin: 20px; 
              line-height: 1.8;
              direction: ltr;
              text-align: left;
              font-size: 16px;
            }
            
            /* Ensure Bengali text renders properly */
            * {
              font-family: 'Kalpurush', 'SolaimanLipi', 'Siyam Rupali', 'Noto Sans Bengali', Arial, sans-serif !important;
            }
            .notice-header {
              text-align: center;
              border-bottom: 2px solid #333;
              padding-bottom: 15px;
              margin-bottom: 30px;
            }
            .notice-content {
              max-width: 800px;
              margin: 0 auto;
              font-size: 16px;
            }
            .notice-title {
              text-align: center;
              font-size: 24px;
              font-weight: bold;
              margin-bottom: 30px;
              text-decoration: underline;
            }
            .notice-footer {
              margin-top: 40px;
              text-align: left;
            }
            .notice-date {
              margin-top: 20px;
              text-align: left;
            }
            @media print {
              body { margin: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="notice-header">
            <h1>${customMadrasaName || madrasaInfo?.name || 'মাদরাসা'}</h1>
            <p>${customMadrasaAddress || madrasaInfo?.address || ''}</p>
            <p>ফোন: ${madrasaInfo?.phone || ''} | ইমেইল: ${madrasaInfo?.email || ''}</p>
          </div>
          
          <div class="notice-content">
            <div class="notice-title">${noticeTitle}</div>
            <div>${content}</div>
            <div class="notice-footer">
              <div>${customPrincipalName || madrasaInfo?.principal_name || 'প্রধান শিক্ষক'}</div>
              <div class="notice-date">তারিখ: ${currentDate}</div>
            </div>
          </div>
        </body>
        </html>
      `);
      printWindow.document.close();
      
      // Wait for fonts to load before printing
      setTimeout(() => {
        printWindow.print();
      }, 1000);
    }
  };

  const handlePreview = () => {
    setIsPreviewMode(!isPreviewMode);
  };

  const getTypeColor = (type: string) => {
    const colors = {
      general: 'bg-gray-100 text-gray-800',
      exam: 'bg-blue-100 text-blue-800',
      holiday: 'bg-green-100 text-green-800',
      meeting: 'bg-purple-100 text-purple-800',
      fee: 'bg-red-100 text-red-800'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getTypeIcon = (type: string) => {
    const icons = {
      general: '📢',
      exam: '📝',
      holiday: '🏖️',
      meeting: '👥',
      fee: '💰'
    };
    return icons[type as keyof typeof icons] || '📢';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <DocumentTextIcon className="h-8 w-8 text-indigo-600" />
            <h1 className="text-3xl font-bold text-gray-900">নোটিশ প্রিন্ট</h1>
          </div>
          <p className="text-gray-600">Premade template ব্যবহার করে নোটিশ প্রিন্ট করুন</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Template Selection */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <DocumentTextIcon className="h-5 w-5 mr-2" />
                টেমপ্লেট নির্বাচন করুন
              </h2>
              
              <div className="space-y-3">
                {noticeTemplates.map((template) => (
                  <div
                    key={template.id}
                    onClick={() => handleTemplateSelect(template)}
                    className={`p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md ${
                      selectedTemplate?.id === template.id
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <span className="text-2xl">{getTypeIcon(template.type)}</span>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{template.title}</h3>
                        <p className="text-sm text-gray-600 mt-1">{template.description}</p>
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-2 ${getTypeColor(template.type)}`}>
                          {template.type}
                        </span>
                      </div>
                      {selectedTemplate?.id === template.id && (
                        <CheckCircleIcon className="h-5 w-5 text-indigo-600" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Content Editor */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold flex items-center">
                  <DocumentTextIcon className="h-5 w-5 mr-2" />
                  নোটিশ সম্পাদনা
                </h2>
                <div className="flex space-x-2">
                  <button
                    onClick={handlePreview}
                    className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                  >
                    <EyeIcon className="h-4 w-4 mr-2" />
                    {isPreviewMode ? 'সম্পাদনা' : 'প্রিভিউ'}
                  </button>
                  <button
                    onClick={handlePrint}
                    disabled={!selectedTemplate}
                    className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                  >
                    <PrinterIcon className="h-4 w-4 mr-2" />
                    প্রিন্ট করুন
                  </button>
                </div>
              </div>

              {selectedTemplate ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      নোটিশের শিরোনাম
                    </label>
                    <input
                      type="text"
                      value={noticeTitle}
                      onChange={(e) => setNoticeTitle(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="নোটিশের শিরোনাম লিখুন"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      তারিখ
                    </label>
                    <input
                      type="date"
                      value={noticeDate}
                      onChange={(e) => setNoticeDate(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {isPreviewMode ? (
                    <div className="border border-gray-200 rounded-lg p-6 bg-gray-50">
                      <div className="notice-header text-center border-b-2 border-gray-300 pb-4 mb-6">
                        <h1 className="text-2xl font-bold">{customMadrasaName || madrasaInfo?.name || 'মাদরাসা'}</h1>
                        <p className="text-gray-600">{customMadrasaAddress || madrasaInfo?.address || ''}</p>
                        <p className="text-sm text-gray-500">
                          ফোন: {madrasaInfo?.phone || ''} | ইমেইল: {madrasaInfo?.email || ''}
                        </p>
                      </div>
                      <div className="text-center mb-6">
                        <h2 className="text-xl font-bold underline">{noticeTitle}</h2>
                      </div>
                      <div 
                        className="whitespace-pre-line text-left"
                        dangerouslySetInnerHTML={{ 
                          __html: customContent
                            .replace(/\[মাদরাসার নাম\]/g, customMadrasaName || madrasaInfo?.name || '')
                            .replace(/\[তারিখ\]/g, new Date(noticeDate).toLocaleDateString('bn-BD'))
                            .replace(/\[প্রধান শিক্ষক\]/g, customPrincipalName || madrasaInfo?.principal_name || '')
                            .replace(/\n/g, '<br>')
                        }} 
                      />
                      <div className="mt-8 text-left">
                        <div className="font-medium">{customPrincipalName || madrasaInfo?.principal_name || 'প্রধান শিক্ষক'}</div>
                        <div className="text-sm text-gray-600 mt-2">তারিখ: {new Date(noticeDate).toLocaleDateString('bn-BD')}</div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          মাদরাসার নাম
                        </label>
                        <input
                          type="text"
                          value={customMadrasaName}
                          onChange={(e) => setCustomMadrasaName(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          placeholder="মাদরাসার নাম লিখুন"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          মাদরাসার ঠিকানা
                        </label>
                        <input
                          type="text"
                          value={customMadrasaAddress}
                          onChange={(e) => setCustomMadrasaAddress(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          placeholder="মাদরাসার ঠিকানা লিখুন"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          প্রধান শিক্ষকের নাম
                        </label>
                        <input
                          type="text"
                          value={customPrincipalName}
                          onChange={(e) => setCustomPrincipalName(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          placeholder="প্রধান শিক্ষকের নাম লিখুন"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          নোটিশের বিষয়বস্তু
                        </label>
                        <textarea
                          value={customContent}
                          onChange={(e) => setCustomContent(e.target.value)}
                          rows={15}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          placeholder="নোটিশের বিষয়বস্তু লিখুন..."
                        />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12">
                  <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">টেমপ্লেট নির্বাচন করুন</h3>
                  <p className="text-gray-600">নোটিশ প্রিন্ট করতে একটি টেমপ্লেট নির্বাচন করুন</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoticePrintPage;
