'use client';

import { useState, useEffect } from 'react';
import { CheckIcon, XMarkIcon, ArrowPathIcon, PrinterIcon, DocumentArrowDownIcon } from '@heroicons/react/24/outline';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface Subject {
  id: number;
  name: string;
  class_id: number;
  class_name: string;
}

interface Student {
  id: number;
  name: string;
  email: string;
  class_id: number;
  class_name: string;
}

interface Exam {
  id: number;
  name: string;
  exam_type: string;
  total_marks: number;
  pass_marks: number;
  start_date: string;
  end_date: string;
}

interface MarkData {
  id?: number;
  obtained_marks: string;
  grade?: string;
  is_absent: boolean;
  remarks?: string;
}

interface MarksMap {
  [key: string]: MarkData;
}

interface Madrasa {
  id: number;
  name: string;
  address: string;
}

interface GradeSetting {
  id: number;
  grade_name: string;
  min_percentage: string;
  max_percentage: string;
  grade_point: string | null;
  display_order: number;
}

interface ExamMarksData {
  madrasa: Madrasa;
  exam: Exam;
  subjects: Subject[];
  students: Student[];
  marksMap: MarksMap;
  gradeSettings: GradeSetting[];
}

const banglaNumbers: {[key: string]: string} = {
  '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪',
  '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯',
};

const toBanglaNumber = (num: number | string): string => {
  return String(num).replace(/\d/g, (digit) => banglaNumbers[digit]);
};

const getMeritPosition = (position: number): string => {
  const positions = [
    'প্রথম', 'দ্বিতীয়', 'তৃতীয়', 'চতুর্থ', 'পঞ্চম',
    'ষষ্ঠ', 'সপ্তম', 'অষ্টম', 'নবম', 'দশম'
  ];
  if (position <= 10) {
    return positions[position - 1];
  }
  return toBanglaNumber(position) + 'তম';
};

const formatBanglaDate = (dateString: string): string => {
  const date = new Date(dateString);
  const day = toBanglaNumber(date.getDate());
  const monthNames = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
  const month = monthNames[date.getMonth()];
  const year = toBanglaNumber(date.getFullYear());
  return `${day} ${month} ${year}`;
};

interface ExamListItem {
  id: number;
  name: string;
  exam_type: string;
}

interface SaveMarkItem {
  studentId: number;
  subjectId: number;
  obtainedMarks: string;
  isAbsent: boolean;
  remarks: string | null;
}

export default function ExamMarksPage() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exams, setExams] = useState<ExamListItem[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<number | null>(null);
  const [marksData, setMarksData] = useState<ExamMarksData | null>(null);
  const [localMarks, setLocalMarks] = useState<MarksMap>({});
  const [selectedClass, setSelectedClass] = useState<number | null>(null);

  useEffect(() => {
    fetchExams();
  }, []);

  useEffect(() => {
    if (selectedExamId) {
      fetchExamMarksData(selectedExamId);
    }
  }, [selectedExamId]);

  const fetchExams = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/exams`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setExams(data.data);
      }
    } catch (error) {
      console.error('Error fetching exams:', error);
    }
  };

  const fetchExamMarksData = async (examId: number) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/exam-marks/${examId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setMarksData(data.data);
        setLocalMarks(data.data.marksMap);
        // Auto-select first class if available
        if (data.data.students.length > 0) {
          setSelectedClass(data.data.students[0].class_id);
        }
      }
    } catch (error) {
      console.error('Error fetching marks data:', error);
      alert('তথ্য লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkChange = (studentId: number, subjectId: number, value: string) => {
    const key = `${studentId}_${subjectId}`;
    setLocalMarks(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        obtained_marks: value,
        is_absent: false
      }
    }));
  };

  const handleAbsentToggle = (studentId: number, subjectId: number) => {
    const key = `${studentId}_${subjectId}`;
    const currentAbsent = localMarks[key]?.is_absent || false;
    setLocalMarks(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        obtained_marks: currentAbsent ? '' : '0',
        is_absent: !currentAbsent
      }
    }));
  };

  const calculateStudentTotal = (studentId: number, subjects: Subject[]): number => {
    let total = 0;
    subjects.forEach(subject => {
      const key = `${studentId}_${subject.id}`;
      const markData = localMarks[key];
      if (markData && markData.obtained_marks) {
        total += parseFloat(markData.obtained_marks);
      }
    });
    return total;
  };

  const calculateStudentAverage = (studentId: number, subjects: Subject[]): number => {
    const total = calculateStudentTotal(studentId, subjects);
    return subjects.length > 0 ? total / subjects.length : 0;
  };

  const calculateGrade = (marks: number, totalMarks: number): string => {
    if (!marksData || !marksData.gradeSettings || marksData.gradeSettings.length === 0) {
      // Default grading if no settings
      const percentage = (marks / totalMarks) * 100;
      if (percentage >= 80) return 'A+';
      if (percentage >= 70) return 'A';
      if (percentage >= 60) return 'B';
      if (percentage >= 50) return 'C';
      if (percentage >= 40) return 'D';
      return 'F';
    }

    const percentage = (marks / totalMarks) * 100;
    for (const setting of marksData.gradeSettings) {
      const minPer = parseFloat(setting.min_percentage);
      const maxPer = parseFloat(setting.max_percentage);
      if (percentage >= minPer && percentage <= maxPer) {
        return setting.grade_name;
      }
    }
    return 'F';
  };

  const handleSaveMarks = async () => {
    if (!selectedExamId || !marksData) {
      return;
    }

    try {
      setSaving(true);

      const filteredStudents = selectedClass
        ? marksData.students.filter(s => s.class_id === selectedClass)
        : marksData.students;

      const classSubjects = selectedClass
        ? marksData.subjects.filter(sub => sub.class_id === selectedClass)
        : marksData.subjects;

      const marks: SaveMarkItem[] = [];
      filteredStudents.forEach(student => {
        classSubjects.forEach(subject => {
          const key = `${student.id}_${subject.id}`;
          const markData = localMarks[key];
          if (markData && (markData.obtained_marks || markData.is_absent)) {
            marks.push({
              studentId: student.id,
              subjectId: subject.id,
              obtainedMarks: markData.obtained_marks,
              isAbsent: markData.is_absent,
              remarks: markData.remarks || null
            });
          }
        });
      });

      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/exam-marks/save`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          examId: selectedExamId,
          marks
        })
      });

      const data = await response.json();
      if (data.success) {
        alert('✅ ' + data.message);
        fetchExamMarksData(selectedExamId);
      } else {
        alert('❌ ' + (data.message || 'নম্বর সংরক্ষণ করতে সমস্যা হয়েছে'));
      }
    } catch (error) {
      console.error('Error saving marks:', error);
      alert('নম্বর সংরক্ষণ করতে সমস্যা হয়েছে');
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    try {
      const element = document.getElementById('pdf-section');
      if (!element || !marksData) return;

      // Show print-only elements temporarily
      const printOnlyElements = element.querySelectorAll('.print-only');
      printOnlyElements.forEach((el) => {
        (el as HTMLElement).style.display = 'block';
      });

      // Hide no-print elements
      const noPrintElements = element.querySelectorAll('.no-print');
      noPrintElements.forEach((el) => {
        (el as HTMLElement).style.display = 'none';
      });
      
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      });

      // Restore original display
      printOnlyElements.forEach((el) => {
        (el as HTMLElement).style.display = 'none';
      });
      noPrintElements.forEach((el) => {
        (el as HTMLElement).style.display = '';
      });

      const imgData = canvas.toDataURL('image/png');
      
      // Use landscape if many subjects (more than 3)
      const orientation = filteredSubjects.length > 3 ? 'l' : 'p';
      const pdf = new jsPDF(orientation, 'mm', 'a4');
      
      const pageWidth = orientation === 'l' ? 297 : 210; // A4 landscape = 297mm wide
      const pageHeight = orientation === 'l' ? 210 : 297;
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const fileName = `${marksData.exam.name}_${filteredStudents[0]?.class_name || 'Result'}.pdf`;
      pdf.save(fileName);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('PDF তৈরি করতে সমস্যা হয়েছে');
    }
  };

  const uniqueClasses = marksData
    ? Array.from(new Set(marksData.students.map(s => s.class_id))).map(classId => {
        const student = marksData.students.find(s => s.class_id === classId);
        return { id: classId, name: student?.class_name || '' };
      })
    : [];

  const filteredStudents = marksData && selectedClass
    ? marksData.students.filter(s => s.class_id === selectedClass)
    : marksData?.students || [];

  const filteredSubjects = marksData && selectedClass
    ? marksData.subjects.filter(s => s.class_id === selectedClass)
    : marksData?.subjects || [];

  return (
    <>
      {/* Print Styles */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          @page { size: landscape; margin: 10mm; }
          body * { visibility: hidden; }
          #pdf-section, #pdf-section * { visibility: visible; }
          #pdf-section { 
            position: absolute; 
            left: 0; 
            top: 0; 
            width: 100%; 
          }
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          table { font-size: 10px !important; }
          th, td { padding: 4px !important; }
        }
      `}} />

      <div className="p-4 md:p-6 max-w-[100vw] overflow-x-hidden">
        <div className="mb-6 no-print">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            পরীক্ষার নম্বর ব্যবস্থাপনা
          </h1>
          <p className="text-gray-600">পরীক্ষায় শিক্ষার্থীদের নম্বর প্রদান করুন</p>
        </div>

        {/* Exam Selector */}
        <div className="bg-white rounded-lg shadow-md p-4 md:p-6 mb-6 no-print">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            পরীক্ষা নির্বাচন করুন
          </label>
          <select
            value={selectedExamId || ''}
            onChange={(e) => setSelectedExamId(e.target.value ? parseInt(e.target.value) : null)}
            className="w-full md:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="">-- পরীক্ষা নির্বাচন করুন --</option>
            {exams.map(exam => (
              <option key={exam.id} value={exam.id}>
                {exam.name} ({exam.exam_type})
              </option>
            ))}
          </select>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <ArrowPathIcon className="h-8 w-8 animate-spin text-indigo-600" />
            <span className="ml-2 text-gray-600">তথ্য লোড হচ্ছে...</span>
          </div>
        )}

        {/* Marks Table */}
        {!loading && marksData && (
          <>
            {/* Class Filter */}
            {uniqueClasses.length > 1 && (
              <div className="bg-white rounded-lg shadow-md p-4 md:p-6 mb-6 no-print">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  শ্রেণী নির্বাচন করুন
                </label>
                <div className="flex flex-wrap gap-2">
                  {uniqueClasses.map(cls => (
                    <button
                      key={cls.id}
                      onClick={() => setSelectedClass(cls.id)}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        selectedClass === cls.id
                          ? 'bg-indigo-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {cls.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 mb-6 no-print">
              <button
                onClick={handleDownloadPDF}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 font-medium"
              >
                <DocumentArrowDownIcon className="h-5 w-5" />
                PDF ডাউনলোড
              </button>
              <button
                onClick={handlePrint}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 font-medium"
              >
                <PrinterIcon className="h-5 w-5" />
                প্রিন্ট করুন
              </button>
            </div>

            {/* PDF/Print Section */}
            <div id="pdf-section">
              {/* Print Header */}
              <div className="text-center mb-6 print-only" style={{ display: 'none' }}>
                <h1 className="text-3xl font-bold mb-2">{marksData.madrasa.name}</h1>
                <p className="text-lg text-gray-600 mb-4">{marksData.madrasa.address}</p>
                <h2 className="text-2xl font-bold mb-2">{marksData.exam.name}</h2>
                <p className="text-lg text-gray-600">
                  তারিখ: {formatBanglaDate(marksData.exam.start_date)} - {formatBanglaDate(marksData.exam.end_date)}
                </p>
                <p className="text-lg text-gray-600">শ্রেণী: {filteredStudents[0]?.class_name}</p>
              </div>

              {/* Marks Table */}
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200" style={{ fontSize: filteredSubjects.length > 5 ? '11px' : '14px' }}>
                    <thead className="bg-gray-50">
                      <tr>
                        <th className={`${filteredSubjects.length > 5 ? 'px-2 py-1' : 'px-3 py-2'} text-left text-xs font-medium text-gray-900 uppercase border`}>
                          ক্রমিক
                        </th>
                        <th className={`${filteredSubjects.length > 5 ? 'px-2 py-1' : 'px-4 py-2'} text-left text-xs font-medium text-gray-900 uppercase border`}>
                          নাম
                        </th>
                        {filteredSubjects.map(subject => (
                          <th
                            key={subject.id}
                            className={`${filteredSubjects.length > 5 ? 'px-1 py-1' : 'px-3 py-2'} text-center text-xs font-medium text-gray-900 uppercase border`}
                          >
                            {filteredSubjects.length > 5 ? subject.name.substring(0, 10) : subject.name}
                          </th>
                        ))}
                        <th className={`${filteredSubjects.length > 5 ? 'px-1 py-1' : 'px-3 py-2'} text-center text-xs font-medium text-gray-900 uppercase border`}>
                          মোট
                        </th>
                        <th className={`${filteredSubjects.length > 5 ? 'px-1 py-1' : 'px-3 py-2'} text-center text-xs font-medium text-gray-900 uppercase border`}>
                          গড়
                        </th>
                        <th className={`${filteredSubjects.length > 5 ? 'px-1 py-1' : 'px-3 py-2'} text-center text-xs font-medium text-gray-900 uppercase border`}>
                          গ্রেড
                        </th>
                        <th className={`${filteredSubjects.length > 5 ? 'px-1 py-1' : 'px-3 py-2'} text-center text-xs font-medium text-gray-900 uppercase border`}>
                          মেধা
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {(() => {
                        // Calculate totals for all students and sort by total marks
                        const studentsWithTotals = filteredStudents.map(student => ({
                          ...student,
                          total: calculateStudentTotal(student.id, filteredSubjects)
                        }));
                        
                        // Sort by total (descending) to determine ranks
                        const sortedStudents = [...studentsWithTotals].sort((a, b) => b.total - a.total);
                        
                        // Create a rank map
                        const rankMap: {[key: number]: number} = {};
                        sortedStudents.forEach((student, index) => {
                          rankMap[student.id] = index + 1;
                        });
                        
                        return filteredStudents.map((student, index) => {
                        const total = calculateStudentTotal(student.id, filteredSubjects);
                        const average = calculateStudentAverage(student.id, filteredSubjects);
                        
                        return (
                          <tr key={student.id} className="hover:bg-gray-50">
                            <td className="px-3 py-2 whitespace-nowrap border text-center">
                              <div className="text-sm font-medium text-gray-900">
                                {toBanglaNumber(index + 1)}
                              </div>
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap border">
                              <div className="text-sm font-medium text-gray-900">{student.name}</div>
                            </td>
                            {filteredSubjects.map(subject => {
                              const key = `${student.id}_${subject.id}`;
                              const markData = localMarks[key] || { obtained_marks: '', is_absent: false };
                              return (
                                <td key={subject.id} className="px-2 py-2 border">
                                  <div className="flex flex-col items-center gap-1">
                                    <input
                                      type="number"
                                      min="0"
                                      max={marksData.exam.total_marks}
                                      value={markData.is_absent ? '' : markData.obtained_marks}
                                      onChange={(e) => handleMarkChange(student.id, subject.id, e.target.value)}
                                      disabled={markData.is_absent}
                                      className={`w-16 px-2 py-1 text-center border rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent no-print ${
                                        markData.is_absent
                                          ? 'bg-red-50 border-red-200 text-red-500'
                                          : parseFloat(markData.obtained_marks) >= marksData.exam.pass_marks
                                          ? 'border-green-300 bg-green-50'
                                          : markData.obtained_marks
                                          ? 'border-red-300 bg-red-50'
                                          : 'border-gray-300'
                                      }`}
                                      placeholder={markData.is_absent ? 'অনু' : '০'}
                                    />
                                    <span className="print-only text-sm" style={{ display: 'none' }}>
                                      {markData.is_absent ? 'অনু' : (markData.obtained_marks ? toBanglaNumber(markData.obtained_marks) : '-')}
                                    </span>
                                    <button
                                      onClick={() => handleAbsentToggle(student.id, subject.id)}
                                      className={`text-xs px-2 py-0.5 rounded transition-colors no-print ${
                                        markData.is_absent
                                          ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                      }`}
                                      title={markData.is_absent ? 'Mark as Present' : 'Mark as Absent'}
                                    >
                                      {markData.is_absent ? (
                                        <span className="flex items-center gap-1">
                                          <XMarkIcon className="h-3 w-3" />
                                          অনু
                                        </span>
                                      ) : (
                                        <span className="flex items-center gap-1">
                                          <CheckIcon className="h-3 w-3" />
                                          উপ
                                        </span>
                                      )}
                                    </button>
                                  </div>
                                </td>
                              );
                            })}
                            <td className="px-3 py-2 border text-center">
                              <div className="text-sm font-bold text-gray-900">
                                {toBanglaNumber(total.toFixed(2))}
                              </div>
                            </td>
                            <td className="px-3 py-2 border text-center">
                              <div className="text-sm font-bold text-gray-900">
                                {toBanglaNumber(average.toFixed(2))}
                              </div>
                            </td>
                            <td className="px-3 py-2 border text-center">
                              <div className={`text-sm font-bold ${
                                calculateGrade(total, marksData.exam.total_marks * filteredSubjects.length) === 'F' || 
                                calculateGrade(total, marksData.exam.total_marks * filteredSubjects.length).includes('راسب')
                                  ? 'text-red-600'
                                  : 'text-green-600'
                              }`}>
                                {calculateGrade(total, marksData.exam.total_marks * filteredSubjects.length)}
                              </div>
                            </td>
                            <td className="px-3 py-2 border text-center">
                              <div className="text-sm font-bold text-indigo-600">
                                {getMeritPosition(rankMap[student.id])}
                              </div>
                            </td>
                          </tr>
                        );
                      });
                      })()}
                    </tbody>
                  </table>
                </div>

                {/* Save Button */}
                <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end no-print">
                  <button
                    onClick={handleSaveMarks}
                    disabled={saving}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium"
                  >
                    {saving ? (
                      <>
                        <ArrowPathIcon className="h-5 w-5 animate-spin" />
                        সংরক্ষণ হচ্ছে...
                      </>
                    ) : (
                      <>
                        <CheckIcon className="h-5 w-5" />
                        নম্বর সংরক্ষণ করুন
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Print Footer */}
              <div className="mt-8 print-only" style={{ display: 'none' }}>
                <div className="flex justify-between items-end">
                  <div className="text-center">
                    <div className="border-t-2 border-gray-800 w-48 mb-2"></div>
                    <p className="text-sm font-medium">শ্রেণী শিক্ষকের স্বাক্ষর</p>
                  </div>
                  <div className="text-center">
                    <div className="border-t-2 border-gray-800 w-48 mb-2"></div>
                    <p className="text-sm font-medium">প্রধান শিক্ষকের স্বাক্ষর</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="mt-6 bg-blue-50 rounded-lg p-4 border border-blue-200 no-print">
              <h3 className="font-semibold text-blue-900 mb-2">📌 নির্দেশনা:</h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-blue-800">
                <li>পরীক্ষা নির্বাচন করুন এবং শ্রেণী বাছাই করুন</li>
                <li>প্রতিটি শিক্ষার্থীর জন্য বিষয়ভিত্তিক নম্বর দিন</li>
                <li>মোট এবং গড় নম্বর স্বয়ংক্রিয়ভাবে হিসাব হবে</li>
                <li>শিক্ষার্থী অনুপস্থিত থাকলে &quot;অনু&quot; বাটনে ক্লিক করুন</li>
                <li>সবুজ রঙ = পাস মার্ক বা তার বেশি</li>
                <li>লাল রঙ = পাস মার্কের কম বা অনুপস্থিত</li>
                <li>সব নম্বর দেওয়ার পর &quot;নম্বর সংরক্ষণ করুন&quot; বাটনে ক্লিক করুন</li>
                <li>&quot;PDF ডাউনলোড&quot; বাটনে ক্লিক করে সরাসরি PDF ডাউনলোড করুন</li>
                <li>&quot;প্রিন্ট করুন&quot; বাটনে ক্লিক করে রেজাল্ট প্রিন্ট করুন</li>
              </ul>
            </div>
          </>
        )}

        {/* Empty States */}
        {!loading && !marksData && selectedExamId && (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <p className="text-gray-500">এই পরীক্ষার জন্য কোন তথ্য পাওয়া যায়নি</p>
          </div>
        )}

        {!selectedExamId && !loading && (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <p className="text-gray-500">পরীক্ষা নির্বাচন করুন</p>
          </div>
        )}
      </div>
    </>
  );
}
