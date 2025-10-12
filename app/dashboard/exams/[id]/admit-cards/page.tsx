'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { examAPI } from '@/lib/api';
import { PrinterIcon, ArrowLeftIcon, ArrowDownTrayIcon, XMarkIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import { Template1, Template2, Template3, Template4, Template5 } from '@/components/AdmitCardTemplates';

interface AdmitCardData {
  exam: {
    id: number;
    name: string;
    exam_type?: string;
    start_date: string;
    end_date: string;
    total_marks: number;
    pass_marks: number;
  };
  students: Array<{
    student: {
      id: number;
      name: string;
      email: string;
      phone?: string;
      father_name?: string;
      mother_name?: string;
      village?: string;
    };
    classes: Array<{
      id: number;
      name: string;
      subjects: string[];
    }>;
  }>;
}

export default function AdmitCardsPage() {
  const params = useParams();
  const examId = params.id as string;
  const [data, setData] = useState<AdmitCardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<number>(1);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchAdmitCards();
  }, [examId]);

  const fetchAdmitCards = async () => {
    try {
      setLoading(true);
      const response = await examAPI.getAdmitCards(parseInt(examId));
      setData(response.data.data);
    } catch (error) {
      console.error('Error fetching admit cards:', error);
      alert('Admit card লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadClick = () => {
    setShowTemplateModal(true);
  };

  const handleDownloadPDF = async (templateId: number) => {
    if (!contentRef.current || !data) return;

    try {
      setShowTemplateModal(false);
      setDownloading(true);
      
      const element = contentRef.current;
      const examName = data.exam.name.replace(/[^a-zA-Z0-9\u0980-\u09FF]/g, '_');
      const filename = `Admit_Cards_${examName}_Template${templateId}.pdf`;
      
      // Get the full HTML with styles
      const styles = Array.from(document.styleSheets)
        .map(styleSheet => {
          try {
            return Array.from(styleSheet.cssRules)
              .map(rule => rule.cssText)
              .join('\n');
          } catch (e) {
            return '';
          }
        })
        .join('\n');

      // Create complete HTML document
      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <style>
              ${styles}
              
              * {
                font-family: 'Kalpurush', Arial, Helvetica, sans-serif !important;
              }
              
              body {
                margin: 0;
                padding: 20px;
                font-family: 'Kalpurush', Arial, Helvetica, sans-serif !important;
              }
              
              .admit-card {
                background: white !important;
                page-break-after: always;
                break-after: page;
                margin-bottom: 20px;
              }
              
              .admit-card:last-child {
                page-break-after: auto;
                break-after: auto;
              }
              
              @page {
                size: A4;
                margin: 15mm;
              }
            </style>
          </head>
          <body>
            ${element.innerHTML}
          </body>
        </html>
      `;

      // Call API to generate PDF
      const response = await fetch('/api/generate-admit-cards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          html: htmlContent,
          filename: filename,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to generate PDF');
      }

      // Download the PDF
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      alert('✅ Admit cards সফলভাবে ডাউনলোড হয়েছে!');
    } catch (error: any) {
      console.error('Error generating PDF:', error);
      
      // Show alert with option to use print dialog
      const usePrint = confirm(`❌ PDF ডাউনলোড করতে সমস্যা হয়েছে।\n\n${error?.message || 'Unknown error'}\n\nপ্রিন্ট ডায়ালগ খুলবেন? সেখান থেকে "Save as PDF" নির্বাচন করতে পারবেন।`);
      
      if (usePrint) {
        handlePrint();
      }
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">কোন তথ্য পাওয়া যায়নি</p>
      </div>
    );
  }

  return (
    <div>
      {/* Action Buttons - Hidden when printing */}
      <div className="no-print mb-6 flex flex-wrap gap-4">
        <Link
          href="/dashboard/exams"
          className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
        >
          <ArrowLeftIcon className="h-5 w-5" />
          ফিরে যান
        </Link>
        <button
          onClick={() => setShowTemplateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Template পরিবর্তন করুন
        </button>
        <button
          onClick={handleDownloadClick}
          disabled={downloading}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ArrowDownTrayIcon className={`h-5 w-5 ${downloading ? 'animate-bounce' : ''}`} />
          {downloading ? 'ডাউনলোড হচ্ছে...' : 'PDF ডাউনলোড'}
        </button>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <PrinterIcon className="h-5 w-5" />
          প্রিন্ট করুন / PDF সেভ
        </button>
        <div className="ml-auto">
          <div className="text-sm text-gray-600 flex items-center mb-1">
            মোট: <span className="font-bold ml-1">{data.students.length}</span> জন শিক্ষার্থী
          </div>
          <div className="text-xs text-gray-500 flex items-center gap-2">
            <span className="inline-block w-3 h-3 bg-purple-600 rounded-full"></span>
            বর্তমান Template: <span className="font-semibold">#{selectedTemplate}</span>
          </div>
        </div>
      </div>

      {/* Admit Cards */}
      <div ref={contentRef} className="space-y-8">
        {data.students.map((studentData, index) => {
          const TemplateComponent = 
            selectedTemplate === 1 ? Template1 :
            selectedTemplate === 2 ? Template2 :
            selectedTemplate === 3 ? Template3 :
            selectedTemplate === 4 ? Template4 :
            Template5;

          return (
            <TemplateComponent
              key={studentData.student.id}
              exam={data.exam}
              studentData={studentData}
              index={index}
              madrasaName="Default Madrasa"
            />
          );
        })}
      </div>

      {/* Template Selection Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 sticky top-0 bg-white">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Template নির্বাচন করুন</h2>
                <button
                  onClick={() => setShowTemplateModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              <p className="text-sm text-gray-600 mt-2">আপনার পছন্দের ডিজাইন নির্বাচন করুন</p>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Template 1 */}
                <div
                  onClick={() => setSelectedTemplate(1)}
                  className={`cursor-pointer border-4 rounded-lg p-4 transition-all hover:shadow-xl ${
                    selectedTemplate === 1 ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <div className="aspect-[1/1.4] bg-gradient-to-b from-blue-100 to-blue-50 border-2 border-blue-400 rounded-lg p-3 mb-3 flex flex-col items-center justify-center">
                    <div className="text-4xl mb-2">📘</div>
                    <div className="text-center">
                      <div className="text-xs font-bold text-blue-900">Classic Simple</div>
                      <div className="text-[8px] text-blue-700 mt-1">Traditional Layout</div>
                    </div>
                  </div>
                  <h3 className="font-bold text-gray-900 text-center">Template 1</h3>
                  <p className="text-xs text-gray-600 text-center mt-1">ক্লাসিক সিম্পল ডিজাইন</p>
                  {selectedTemplate === 1 && (
                    <div className="mt-2 text-center">
                      <span className="inline-block bg-blue-600 text-white text-xs px-3 py-1 rounded-full">✓ নির্বাচিত</span>
                    </div>
                  )}
                </div>

                {/* Template 2 */}
                <div
                  onClick={() => setSelectedTemplate(2)}
                  className={`cursor-pointer border-4 rounded-lg p-4 transition-all hover:shadow-xl ${
                    selectedTemplate === 2 ? 'border-teal-600 bg-teal-50' : 'border-gray-200 hover:border-teal-300'
                  }`}
                >
                  <div className="aspect-[1/1.4] bg-gradient-to-b from-teal-100 to-cyan-50 border-2 border-teal-400 rounded-lg p-3 mb-3 flex flex-col items-center justify-center">
                    <div className="text-4xl mb-2">☪️</div>
                    <div className="text-center">
                      <div className="text-xs font-bold text-teal-900">Islamic Traditional</div>
                      <div className="text-[8px] text-teal-700 mt-1">Islamic Pattern</div>
                    </div>
                  </div>
                  <h3 className="font-bold text-gray-900 text-center">Template 2</h3>
                  <p className="text-xs text-gray-600 text-center mt-1">ইসলামিক ঐতিহ্যবাহী</p>
                  {selectedTemplate === 2 && (
                    <div className="mt-2 text-center">
                      <span className="inline-block bg-teal-600 text-white text-xs px-3 py-1 rounded-full">✓ নির্বাচিত</span>
                    </div>
                  )}
                </div>

                {/* Template 3 */}
                <div
                  onClick={() => setSelectedTemplate(3)}
                  className={`cursor-pointer border-4 rounded-lg p-4 transition-all hover:shadow-xl ${
                    selectedTemplate === 3 ? 'border-green-600 bg-green-50' : 'border-gray-200 hover:border-green-300'
                  }`}
                >
                  <div className="aspect-[1/1.4] bg-gradient-to-b from-green-100 to-emerald-50 border-2 border-green-400 rounded-lg p-3 mb-3 flex flex-col items-center justify-center">
                    <div className="text-4xl mb-2">🎓</div>
                    <div className="text-center">
                      <div className="text-xs font-bold text-green-900">Elegant Bordered</div>
                      <div className="text-[8px] text-green-700 mt-1">Decorative Corners</div>
                    </div>
                  </div>
                  <h3 className="font-bold text-gray-900 text-center">Template 3</h3>
                  <p className="text-xs text-gray-600 text-center mt-1">মার্জিত বর্ডার ডিজাইন</p>
                  {selectedTemplate === 3 && (
                    <div className="mt-2 text-center">
                      <span className="inline-block bg-green-600 text-white text-xs px-3 py-1 rounded-full">✓ নির্বাচিত</span>
                    </div>
                  )}
                </div>

                {/* Template 4 */}
                <div
                  onClick={() => setSelectedTemplate(4)}
                  className={`cursor-pointer border-4 rounded-lg p-4 transition-all hover:shadow-xl ${
                    selectedTemplate === 4 ? 'border-orange-600 bg-orange-50' : 'border-gray-200 hover:border-orange-300'
                  }`}
                >
                  <div className="aspect-[1/1.4] bg-gradient-to-b from-orange-100 to-pink-50 border-2 border-orange-400 rounded-lg p-3 mb-3 flex flex-col items-center justify-center">
                    <div className="text-4xl mb-2">🎨</div>
                    <div className="text-center">
                      <div className="text-xs font-bold text-orange-900">Colorful Modern</div>
                      <div className="text-[8px] text-orange-700 mt-1">Vibrant Colors</div>
                    </div>
                  </div>
                  <h3 className="font-bold text-gray-900 text-center">Template 4</h3>
                  <p className="text-xs text-gray-600 text-center mt-1">রঙিন আধুনিক ডিজাইন</p>
                  {selectedTemplate === 4 && (
                    <div className="mt-2 text-center">
                      <span className="inline-block bg-orange-600 text-white text-xs px-3 py-1 rounded-full">✓ নির্বাচিত</span>
                    </div>
                  )}
                </div>

                {/* Template 5 */}
                <div
                  onClick={() => setSelectedTemplate(5)}
                  className={`cursor-pointer border-4 rounded-lg p-4 transition-all hover:shadow-xl ${
                    selectedTemplate === 5 ? 'border-gray-800 bg-gray-50' : 'border-gray-200 hover:border-gray-400'
                  }`}
                >
                  <div className="aspect-[1/1.4] bg-gradient-to-b from-gray-100 to-gray-50 border-2 border-gray-400 rounded-lg p-3 mb-3 flex flex-col items-center justify-center">
                    <div className="text-4xl mb-2">🎩</div>
                    <div className="text-center">
                      <div className="text-xs font-bold text-gray-900">Professional</div>
                      <div className="text-[8px] text-gray-700 mt-1">Minimalist Style</div>
                    </div>
                  </div>
                  <h3 className="font-bold text-gray-900 text-center">Template 5</h3>
                  <p className="text-xs text-gray-600 text-center mt-1">পেশাদার মিনিমালিস্ট</p>
                  {selectedTemplate === 5 && (
                    <div className="mt-2 text-center">
                      <span className="inline-block bg-gray-800 text-white text-xs px-3 py-1 rounded-full">✓ নির্বাচিত</span>
                    </div>
                  )}
                </div>

                {/* Template Preview (Placeholder for 6th slot) */}
                <div className="border-4 border-dashed border-gray-300 rounded-lg p-4 flex items-center justify-center opacity-50">
                  <div className="text-center">
                    <div className="text-3xl mb-2">🔒</div>
                    <p className="text-xs text-gray-500">More templates</p>
                    <p className="text-xs text-gray-400">Coming Soon</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-8 flex justify-between items-center border-t border-gray-200 pt-6">
                <div className="text-sm text-gray-600">
                  <span className="font-semibold">নির্বাচিত:</span> Template #{selectedTemplate}
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowTemplateModal(false)}
                    className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium flex items-center gap-2"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    Preview দেখুন
                  </button>
                  <button
                    onClick={() => handleDownloadPDF(selectedTemplate)}
                    className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center gap-2"
                  >
                    <ArrowDownTrayIcon className="h-5 w-5" />
                    ডাউনলোড করুন
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Print & PDF Styles */}
      <style jsx global>{`
        .admit-card {
          background: white !important;
        }
        
        @media print {
          .no-print {
            display: none !important;
          }
          
          .page-break {
            page-break-after: always;
            break-after: page;
          }
          
          .page-break:last-child {
            page-break-after: auto;
            break-after: auto;
          }
          
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          
          .admit-card {
            box-shadow: none;
            margin-bottom: 0;
          }
        }
        
        @page {
          size: A4;
          margin: 15mm;
        }
        
        /* PDF Generation Styles */
        .admit-card h1,
        .admit-card h2,
        .admit-card h3,
        .admit-card p,
        .admit-card span {
          color: #000 !important;
        }
      `}</style>
    </div>
  );
}

