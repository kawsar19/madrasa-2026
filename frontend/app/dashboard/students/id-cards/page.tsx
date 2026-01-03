'use client';

import { useEffect, useState, useRef } from 'react';
import { studentAPI, classAPI } from '@/lib/api';
import { PrinterIcon, ArrowDownTrayIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { 
  IDCardTemplate1, 
  IDCardTemplate2, 
  IDCardTemplate3, 
  IDCardTemplate4, 
  IDCardTemplate5 
} from '@/components/StudentIDCardTemplates';

interface Student {
  id: number;
  name: string;
  email: string;
  phone?: string;
  father_name?: string;
  mother_name?: string;
  village?: string;
  district?: string;
  age?: number;
  gender?: string;
  madrasa?: {
    id: number;
    name: string;
    address: string;
  };
  enrollments?: Array<{
    id: number;
    class: {
      id: number;
      name: string;
    };
  }>;
}

interface Class {
  id: number;
  name: string;
  description?: string;
}

export default function StudentIDCardsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedStudents, setSelectedStudents] = useState<Set<number>>(new Set());
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [selectedTemplate, setSelectedTemplate] = useState<number>(1);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchClasses();
    fetchStudents();
  }, []);

  useEffect(() => {
    filterStudentsByClass();
  }, [selectedClass, allStudents]);

  const fetchClasses = async () => {
    try {
      const response = await classAPI.getAll();
      setClasses(response.data.data || []);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await studentAPI.getAll({ limit: 100 });
      setAllStudents(response.data.data || []);
    } catch (error) {
      console.error('Error fetching students:', error);
      alert('ছাত্রছাত্রীদের তথ্য লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  const filterStudentsByClass = () => {
    if (!selectedClass) {
      setStudents(allStudents);
    } else {
      const filtered = allStudents.filter(student => 
        student.enrollments?.some(e => e.class.id === parseInt(selectedClass))
      );
      setStudents(filtered);
      // Clear selection when filter changes
      setSelectedStudents(new Set());
    }
  };

  const toggleStudent = (id: number) => {
    const newSelected = new Set(selectedStudents);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedStudents(newSelected);
  };

  const selectAll = () => {
    if (selectedStudents.size === students.length) {
      setSelectedStudents(new Set());
    } else {
      setSelectedStudents(new Set(students.map(s => s.id)));
    }
  };

  const handleDownloadClick = () => {
    if (selectedStudents.size === 0) {
      alert('অন্তত একজন ছাত্রছাত্রী নির্বাচন করুন');
      return;
    }
    setShowTemplateModal(true);
  };

  const handleDownloadPDF = async (templateId: number) => {
    if (!contentRef.current) return;

    try {
      setShowTemplateModal(false);
      setDownloading(true);
      
      const element = contentRef.current;
      const filename = `Student_ID_Cards_Template${templateId}_${new Date().getTime()}.pdf`;
      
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
              
              .id-card {
                background: white !important;
                page-break-after: always;
                break-after: page;
                margin-bottom: 20px;
              }
              
              .id-card:last-child {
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

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      alert('✅ ID Cards সফলভাবে ডাউনলোড হয়েছে!');
    } catch (error) {
      console.error('Error generating PDF:', error);
      const err = error as { message?: string };
      const usePrint = confirm(`❌ PDF ডাউনলোড করতে সমস্যা হয়েছে।\n\n${err?.message || 'Unknown error'}\n\nপ্রিন্ট ডায়ালগ খুলবেন?`);
      
      if (usePrint) {
        window.print();
      }
    } finally {
      setDownloading(false);
    }
  };

  const selectedStudentsList = students.filter(s => selectedStudents.has(s.id));

  const TemplateComponent = 
    selectedTemplate === 1 ? IDCardTemplate1 :
    selectedTemplate === 2 ? IDCardTemplate2 :
    selectedTemplate === 3 ? IDCardTemplate3 :
    selectedTemplate === 4 ? IDCardTemplate4 :
    IDCardTemplate5;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">ছাত্রছাত্রী আইডি কার্ড</h1>
        <p className="text-gray-600">ছাত্রছাত্রীদের আইডি কার্ড প্রিন্ট করুন</p>
      </div>

      {/* Filter & Action Bar */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6 no-print">
        {/* Class Filter */}
        <div className="mb-4">
          <label className="block text-sm font-bold text-gray-700 mb-2">শ্রেণী অনুসারে ফিল্টার করুন</label>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="w-full md:w-auto px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
          >
            <option value="">সব শ্রেণী ({allStudents.length} জন)</option>
            {classes.map((cls) => {
              const count = allStudents.filter(s => 
                s.enrollments?.some(e => e.class.id === cls.id)
              ).length;
              return (
                <option key={cls.id} value={cls.id}>
                  {cls.name} ({count} জন)
                </option>
              );
            })}
          </select>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t">
          <div className="flex items-center gap-4">
            <button
              onClick={selectAll}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              {selectedStudents.size === students.length && students.length > 0 ? 'সব বাতিল' : 'সব নির্বাচন'}
            </button>
            <span className="text-gray-700 font-medium">
              নির্বাচিত: <span className="text-indigo-600 font-bold">{selectedStudents.size}</span> / {students.length}
            </span>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={() => setShowTemplateModal(true)}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
            >
              Template পরিবর্তন (#{selectedTemplate})
            </button>
            <button
              onClick={handleDownloadClick}
              disabled={downloading || selectedStudents.size === 0}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-bold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ArrowDownTrayIcon className={`h-5 w-5 ${downloading ? 'animate-bounce' : ''}`} />
              {downloading ? 'ডাউনলোড হচ্ছে...' : 'PDF ডাউনলোড'}
            </button>
            <button
              onClick={() => window.print()}
              disabled={selectedStudents.size === 0}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-bold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <PrinterIcon className="h-5 w-5" />
              প্রিন্ট
            </button>
          </div>
        </div>
      </div>

      {/* Students Selection Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : students.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center no-print">
          <p className="text-xl text-gray-600">এই শ্রেণীতে কোন ছাত্রছাত্রী নেই</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6 no-print">
          {students.map((student) => (
            <button
              key={student.id}
              onClick={() => toggleStudent(student.id)}
              className={`text-left p-4 rounded-lg border-2 transition-all ${
                selectedStudents.has(student.id)
                  ? 'border-indigo-600 bg-indigo-50 shadow-lg scale-105'
                  : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900">{student.name}</h3>
                  <p className="text-sm text-gray-600">ID: {student.id}</p>
                  {student.enrollments && student.enrollments.length > 0 && (
                    <p className="text-sm text-indigo-600 mt-1 font-semibold">
                      {student.enrollments.map(e => e.class.name).join(', ')}
                    </p>
                  )}
                </div>
                {selectedStudents.has(student.id) && (
                  <CheckIcon className="w-6 h-6 text-indigo-600" />
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Template Selection Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 no-print">
          <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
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
                  <div className="aspect-[2/3] bg-gradient-to-br from-blue-600 to-indigo-700 rounded-lg mb-3 flex items-center justify-center text-white">
                    <div className="text-center p-4">
                      <div className="text-5xl mb-2">🎓</div>
                      <div className="text-lg font-bold">Classic Blue</div>
                    </div>
                  </div>
                  <h3 className="font-bold text-gray-900 text-center">Template 1</h3>
                  <p className="text-xs text-gray-600 text-center mt-1">ক্লাসিক নীল ডিজাইন</p>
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
                    selectedTemplate === 2 ? 'border-green-600 bg-green-50' : 'border-gray-200 hover:border-green-300'
                  }`}
                >
                  <div className="aspect-[2/3] bg-white border-4 border-green-600 rounded-lg mb-3 flex items-center justify-center">
                    <div className="text-center p-4">
                      <div className="text-5xl mb-2">☪️</div>
                      <div className="text-lg font-bold text-green-700">Islamic</div>
                    </div>
                  </div>
                  <h3 className="font-bold text-gray-900 text-center">Template 2</h3>
                  <p className="text-xs text-gray-600 text-center mt-1">ইসলামিক সবুজ</p>
                  {selectedTemplate === 2 && (
                    <div className="mt-2 text-center">
                      <span className="inline-block bg-green-600 text-white text-xs px-3 py-1 rounded-full">✓ নির্বাচিত</span>
                    </div>
                  )}
                </div>

                {/* Template 3 */}
                <div
                  onClick={() => setSelectedTemplate(3)}
                  className={`cursor-pointer border-4 rounded-lg p-4 transition-all hover:shadow-xl ${
                    selectedTemplate === 3 ? 'border-orange-600 bg-orange-50' : 'border-gray-200 hover:border-orange-300'
                  }`}
                >
                  <div className="aspect-[2/3] bg-white border-4 border-orange-500 rounded-lg mb-3 flex items-center justify-center">
                    <div className="text-center p-4">
                      <div className="text-5xl mb-2">🎨</div>
                      <div className="text-lg font-bold text-orange-700">Colorful</div>
                    </div>
                  </div>
                  <h3 className="font-bold text-gray-900 text-center">Template 3</h3>
                  <p className="text-xs text-gray-600 text-center mt-1">রঙিন আধুনিক</p>
                  {selectedTemplate === 3 && (
                    <div className="mt-2 text-center">
                      <span className="inline-block bg-orange-600 text-white text-xs px-3 py-1 rounded-full">✓ নির্বাচিত</span>
                    </div>
                  )}
                </div>

                {/* Template 4 */}
                <div
                  onClick={() => setSelectedTemplate(4)}
                  className={`cursor-pointer border-4 rounded-lg p-4 transition-all hover:shadow-xl ${
                    selectedTemplate === 4 ? 'border-gray-800 bg-gray-50' : 'border-gray-200 hover:border-gray-400'
                  }`}
                >
                  <div className="aspect-[2/3] bg-gray-800 rounded-lg mb-3 flex items-center justify-center text-white">
                    <div className="text-center p-4">
                      <div className="text-5xl mb-2">🎩</div>
                      <div className="text-lg font-bold">Professional</div>
                    </div>
                  </div>
                  <h3 className="font-bold text-gray-900 text-center">Template 4</h3>
                  <p className="text-xs text-gray-600 text-center mt-1">পেশাদার মিনিমাল</p>
                  {selectedTemplate === 4 && (
                    <div className="mt-2 text-center">
                      <span className="inline-block bg-gray-800 text-white text-xs px-3 py-1 rounded-full">✓ নির্বাচিত</span>
                    </div>
                  )}
                </div>

                {/* Template 5 */}
                <div
                  onClick={() => setSelectedTemplate(5)}
                  className={`cursor-pointer border-4 rounded-lg p-4 transition-all hover:shadow-xl ${
                    selectedTemplate === 5 ? 'border-purple-600 bg-purple-50' : 'border-gray-200 hover:border-purple-300'
                  }`}
                >
                  <div className="aspect-[2/3] bg-gradient-to-br from-purple-600 via-pink-500 to-red-500 rounded-3xl mb-3 flex items-center justify-center text-white">
                    <div className="text-center p-4">
                      <div className="text-5xl mb-2">✨</div>
                      <div className="text-lg font-bold">Gradient</div>
                    </div>
                  </div>
                  <h3 className="font-bold text-gray-900 text-center">Template 5</h3>
                  <p className="text-xs text-gray-600 text-center mt-1">গ্র্যাডিয়েন্ট ডিজাইন</p>
                  {selectedTemplate === 5 && (
                    <div className="mt-2 text-center">
                      <span className="inline-block bg-purple-600 text-white text-xs px-3 py-1 rounded-full">✓ নির্বাচিত</span>
                    </div>
                  )}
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

      {/* ID Cards Preview/Print Area */}
      <div ref={contentRef} className="space-y-8">
        {selectedStudentsList.map((student, index) => (
          <div key={student.id} className="id-card">
            <TemplateComponent student={student} index={index} />
          </div>
        ))}
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          .no-print {
            display: none !important;
          }
          
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          
          .id-card {
            page-break-after: always;
            break-after: page;
          }
          
          .id-card:last-child {
            page-break-after: auto;
            break-after: auto;
          }
        }
        
        @page {
          size: A4;
          margin: 15mm;
        }
      `}</style>
    </div>
  );
}
