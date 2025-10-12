'use client';

import { useEffect, useState, useRef } from 'react';
import { studentAPI } from '@/lib/api';
import { PrinterIcon, ArrowDownTrayIcon, CheckIcon } from '@heroicons/react/24/outline';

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
  birth_certificate_number?: string;
  madrasa?: {
    id: number;
    name: string;
    address: string;
  };
  enrollments?: Array<{
    id: number;
    enrolled_at: string;
    is_active: boolean;
    class: {
      id: number;
      name: string;
      description?: string;
    };
  }>;
}

export default function StudentIDCardsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudents, setSelectedStudents] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await studentAPI.getAll({ limit: 100 });
      // API returns { success, data: [...students], count, pagination }
      setStudents(response.data.data || []);
    } catch (error) {
      console.error('Error fetching students:', error);
      alert('ছাত্রছাত্রীদের তথ্য লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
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

  const handleDownloadPDF = async () => {
    if (selectedStudents.size === 0) {
      alert('অন্তত একজন ছাত্রছাত্রী নির্বাচন করুন');
      return;
    }

    if (!contentRef.current) return;

    try {
      setDownloading(true);
      
      const element = contentRef.current;
      const filename = `Student_ID_Cards_${new Date().getTime()}.pdf`;
      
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
      
      alert('✅ ID Cards সফলভাবে ডাউনলোড হয়েছে!');
    } catch (error: any) {
      console.error('Error generating PDF:', error);
      
      const usePrint = confirm(`❌ PDF ডাউনলোড করতে সমস্যা হয়েছে।\n\n${error?.message || 'Unknown error'}\n\nপ্রিন্ট ডায়ালগ খুলবেন? সেখান থেকে "Save as PDF" নির্বাচন করতে পারবেন।`);
      
      if (usePrint) {
        window.print();
      }
    } finally {
      setDownloading(false);
    }
  };

  const selectedStudentsList = students.filter(s => selectedStudents.has(s.id));

  return (
    <div className="p-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">ছাত্রছাত্রী আইডি কার্ড</h1>
        <p className="text-gray-600">ছাত্রছাত্রীদের আইডি কার্ড প্রিন্ট করুন</p>
      </div>

      {/* Action Bar */}
      <div className="bg-white rounded-xl shadow-lg p-4 mb-6 no-print">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={selectAll}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              {selectedStudents.size === students.length ? 'সব বাতিল করুন' : 'সব নির্বাচন করুন'}
            </button>
            <span className="text-gray-700 font-medium">
              নির্বাচিত: <span className="text-indigo-600 font-bold">{selectedStudents.size}</span> / {students.length}
            </span>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={handleDownloadPDF}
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
              প্রিন্ট করুন
            </button>
          </div>
        </div>
      </div>

      {/* Students Selection Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6 no-print">
          {students.map((student) => (
            <button
              key={student.id}
              onClick={() => toggleStudent(student.id)}
              className={`text-left p-4 rounded-lg border-2 transition-all ${
                selectedStudents.has(student.id)
                  ? 'border-indigo-600 bg-indigo-50 shadow-lg'
                  : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900">{student.name}</h3>
                  <p className="text-sm text-gray-600">ID: {student.id}</p>
                  {student.enrollments && student.enrollments.length > 0 && (
                    <p className="text-sm text-indigo-600 mt-1">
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

      {/* ID Cards Preview/Print Area */}
      <div ref={contentRef} className="space-y-8">
        {selectedStudentsList.map((student, index) => (
          <div key={student.id} className="id-card">
            <StudentIDCardTemplate student={student} index={index} />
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

// ID Card Template Component
function StudentIDCardTemplate({ student, index }: { student: Student; index: number }) {
  return (
    <div className="max-w-md mx-auto bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl shadow-2xl overflow-hidden border-4 border-white">
      {/* Header */}
      <div className="bg-white py-4 px-6 text-center border-b-4 border-yellow-400">
        <h2 className="text-xl font-bold text-gray-900">{student.madrasa?.name || 'মাদরাসা'}</h2>
        <p className="text-sm text-gray-600">{student.madrasa?.address || ''}</p>
        <div className="mt-2 inline-block bg-indigo-600 text-white px-4 py-1 rounded-full text-sm font-bold">
          ছাত্র/ছাত্রী পরিচয়পত্র
        </div>
      </div>

      {/* Photo & Info Section */}
      <div className="p-6 text-white">
        {/* Photo Placeholder */}
        <div className="flex justify-center mb-4">
          <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center border-4 border-yellow-400 shadow-lg">
            <span className="text-6xl font-bold text-indigo-600">
              {student.name.charAt(0).toUpperCase()}
            </span>
          </div>
        </div>

        {/* Student Information */}
        <div className="space-y-3 bg-white/10 backdrop-blur-sm rounded-xl p-4">
          <div className="border-b border-white/30 pb-2">
            <p className="text-xs text-white/80">নাম</p>
            <p className="text-lg font-bold">{student.name}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-white/80">আইডি নম্বর</p>
              <p className="text-sm font-bold text-yellow-300">{String(student.id).padStart(6, '0')}</p>
            </div>
            <div>
              <p className="text-xs text-white/80">শ্রেণী</p>
              <p className="text-sm font-bold">
                {student.enrollments && student.enrollments.length > 0 
                  ? student.enrollments[0].class.name 
                  : 'N/A'}
              </p>
            </div>
          </div>

          {student.father_name && (
            <div className="border-t border-white/30 pt-2">
              <p className="text-xs text-white/80">পিতার নাম</p>
              <p className="text-sm font-semibold">{student.father_name}</p>
            </div>
          )}

          {student.village && (
            <div>
              <p className="text-xs text-white/80">গ্রাম</p>
              <p className="text-sm font-semibold">{student.village}</p>
            </div>
          )}

          {student.phone && (
            <div className="border-t border-white/30 pt-2">
              <p className="text-xs text-white/80">মোবাইল</p>
              <p className="text-sm font-semibold">{student.phone}</p>
            </div>
          )}
        </div>

        {/* Signature */}
        <div className="mt-6 flex justify-between items-end">
          <div className="text-center">
            <div className="border-t-2 border-white w-24 mb-1"></div>
            <p className="text-xs">ছাত্র/ছাত্রী</p>
          </div>
          <div className="text-center">
            <div className="border-t-2 border-white w-24 mb-1"></div>
            <p className="text-xs">অধ্যক্ষের স্বাক্ষর</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-yellow-400 py-2 px-6 text-center">
        <p className="text-xs font-bold text-gray-900">
          জারি তারিখ: {new Date().toLocaleDateString('bn-BD')}
        </p>
      </div>
    </div>
  );
}

