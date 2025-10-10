import React from 'react';

interface AdmitCardProps {
  exam: {
    id: number;
    name: string;
    exam_type?: string;
    start_date: string;
    end_date: string;
    total_marks: number;
    pass_marks: number;
  };
  studentData: {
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
  };
  index: number;
  madrasaName?: string;
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('bn-BD', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

const getExamTypeText = (type?: string) => {
  const typeMap: { [key: string]: string } = {
    'mid_term': 'মধ্যবার্ষিক পরীক্ষা',
    'final': 'বার্ষিক পরীক্ষা',
    'class_test': 'ক্লাস টেস্ট',
    'monthly': 'মাসিক পরীক্ষা',
    'annual': 'বার্ষিক পরীক্ষা',
  };
  return typeMap[type || ''] || 'পরীক্ষা';
};

// Template 1: Classic Simple Design - Compact
export const Template1: React.FC<AdmitCardProps> = ({ exam, studentData, index, madrasaName }) => (
  <div className="admit-card bg-white border-4 border-blue-600 rounded-lg p-6 page-break shadow-lg max-w-4xl mx-auto">
    {/* Header */}
    <div className="text-center border-b-2 border-blue-600 pb-3 mb-4">
      <h1 className="text-2xl font-bold text-blue-900 mb-1">{madrasaName || 'মাদরাসা'}</h1>
      <h2 className="text-lg font-bold text-gray-800">পরীক্ষা প্রবেশপত্র</h2>
    </div>

    {/* Exam & Student Info - Two Columns */}
    <div className="grid grid-cols-2 gap-4 mb-4">
      {/* Left: Student Info */}
      <div className="bg-gray-50 border border-gray-300 rounded-lg p-3">
        <h3 className="text-sm font-bold text-gray-800 mb-2 border-b pb-1">শিক্ষার্থীর তথ্য</h3>
        <div className="space-y-1.5">
          <div>
            <p className="text-xs text-gray-600">নাম:</p>
            <p className="text-sm font-bold text-gray-900">{studentData.student.name}</p>
          </div>
          <div>
            <p className="text-xs text-gray-600">ID: <span className="font-bold text-blue-700">{studentData.student.id}</span></p>
          </div>
          {studentData.student.father_name && (
            <div>
              <p className="text-xs text-gray-600">পিতা: {studentData.student.father_name}</p>
            </div>
          )}
        </div>
      </div>

      {/* Right: Exam Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <h3 className="text-sm font-bold text-blue-800 mb-2 border-b pb-1">পরীক্ষার তথ্য</h3>
        <div className="space-y-1.5">
          <div>
            <p className="text-xs text-gray-600">নাম:</p>
            <p className="text-sm font-bold text-gray-900">{exam.name}</p>
          </div>
          <div>
            <p className="text-xs text-gray-600">ধরন: <span className="font-semibold">{getExamTypeText(exam.exam_type)}</span></p>
          </div>
          <div>
            <p className="text-xs text-gray-600">তারিখ: {formatDate(exam.start_date)}</p>
          </div>
        </div>
      </div>
    </div>

    {/* Class & Subjects - Compact */}
    <div className="mb-4">
      <h3 className="text-sm font-bold text-gray-800 mb-2">বিষয়সমূহ</h3>
      {studentData.classes.map((classInfo) => (
        <div key={classInfo.id} className="mb-2 bg-blue-50 p-2 rounded border border-blue-200">
          <p className="text-xs font-bold text-blue-800 mb-1">{classInfo.name}</p>
          <div className="flex flex-wrap gap-1">
            {classInfo.subjects.map((subject, idx) => (
              <span key={idx} className="px-2 py-0.5 text-xs font-medium bg-blue-600 text-white rounded">
                {subject}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>

    {/* Instructions - Compact */}
    <div className="mb-3 bg-yellow-50 border-l-4 border-yellow-500 p-2 rounded-r">
      <ul className="text-xs text-gray-700 space-y-0.5">
        <li>• ৩০ মিনিট আগে উপস্থিত থাকুন | • প্রবেশপত্র বাধ্যতামূলক</li>
        <li>• মোবাইল নিষিদ্ধ | • নীল/কালো কালি ব্যবহার করুন</li>
      </ul>
    </div>

    {/* Signatures */}
    <div className="grid grid-cols-2 gap-8 pt-3 border-t border-gray-300">
      <div className="text-center">
        <div className="border-t border-gray-500 pt-1 mt-6 inline-block w-32">
          <p className="text-xs text-gray-600">শিক্ষার্থী</p>
        </div>
      </div>
      <div className="text-center">
        <div className="border-t border-gray-500 pt-1 mt-6 inline-block w-32">
          <p className="text-xs text-gray-600">নিয়ন্ত্রক</p>
        </div>
      </div>
    </div>

    {/* Footer */}
    <div className="text-center mt-2 text-xs text-gray-500">
      Serial: {String(index + 1).padStart(4, '0')}
    </div>
  </div>
);

// Template 2: Islamic Traditional Design - Compact
export const Template2: React.FC<AdmitCardProps> = ({ exam, studentData, index, madrasaName }) => (
  <div className="admit-card bg-gradient-to-b from-teal-50 to-cyan-50 border-4 border-teal-700 rounded-lg p-5 page-break shadow-xl max-w-4xl mx-auto">
    {/* Islamic Pattern Header - Compact */}
    <div className="text-center mb-4 bg-gradient-to-r from-teal-700 to-cyan-700 text-white rounded-lg p-4 shadow-lg">
      <div className="text-2xl mb-1">☪️</div>
      <h1 className="text-xl font-bold mb-1">{madrasaName || 'মাদরাসা'}</h1>
      <h2 className="text-base font-bold">পরীক্ষা প্রবেশপত্র</h2>
      <p className="text-xs opacity-75 mt-1">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم</p>
    </div>

    {/* Student Info with Islamic Design */}
    <div className="mb-6 bg-white rounded-lg p-6 shadow-md border-2 border-teal-300">
      <div className="flex items-start mb-4">
        <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-teal-600 to-cyan-600 rounded-lg flex items-center justify-center text-white text-2xl font-bold shadow-md">
          {studentData.student.name.charAt(0)}
        </div>
        <div className="ml-4 flex-1">
          <p className="text-xs text-teal-600 font-bold uppercase tracking-wide">শিক্ষার্থীর নাম</p>
          <p className="text-xl font-bold text-gray-900 mb-1">{studentData.student.name}</p>
          <div className="flex gap-4 text-sm">
            <span className="text-teal-700 font-semibold">ID: {studentData.student.id}</span>
            {studentData.student.phone && (
              <span className="text-gray-600">📱 {studentData.student.phone}</span>
            )}
          </div>
        </div>
      </div>
      {(studentData.student.father_name || studentData.student.mother_name) && (
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
          {studentData.student.father_name && (
            <div>
              <p className="text-xs text-teal-600 font-semibold">পিতার নাম</p>
              <p className="text-sm text-gray-900">{studentData.student.father_name}</p>
            </div>
          )}
          {studentData.student.mother_name && (
            <div>
              <p className="text-xs text-teal-600 font-semibold">মাতার নাম</p>
              <p className="text-sm text-gray-900">{studentData.student.mother_name}</p>
            </div>
          )}
        </div>
      )}
    </div>

    {/* Exam Details */}
    <div className="mb-6 bg-white rounded-lg p-6 shadow-md border-2 border-cyan-300">
      <h3 className="text-base font-bold text-cyan-900 mb-4 flex items-center">
        <span className="text-2xl mr-2">📖</span>
        পরীক্ষার তথ্য
      </h3>
      <div className="space-y-3">
        <div className="flex items-center border-b border-gray-200 pb-2">
          <span className="text-sm text-gray-600 w-32">পরীক্ষা:</span>
          <span className="text-sm font-bold text-gray-900">{exam.name}</span>
        </div>
        <div className="flex items-center border-b border-gray-200 pb-2">
          <span className="text-sm text-gray-600 w-32">ধরন:</span>
          <span className="text-sm font-semibold text-gray-900">{getExamTypeText(exam.exam_type)}</span>
        </div>
        <div className="flex items-center border-b border-gray-200 pb-2">
          <span className="text-sm text-gray-600 w-32">তারিখ:</span>
          <span className="text-sm font-semibold text-gray-900">
            {formatDate(exam.start_date)} - {formatDate(exam.end_date)}
          </span>
        </div>
        <div className="flex items-center">
          <span className="text-sm text-gray-600 w-32">মোট নম্বর:</span>
          <span className="text-sm font-bold text-teal-700">{exam.total_marks}</span>
          <span className="text-sm text-gray-600 ml-4">পাশ নম্বর:</span>
          <span className="text-sm font-bold text-teal-700 ml-2">{exam.pass_marks}</span>
        </div>
      </div>
    </div>

    {/* Subjects */}
    <div className="mb-6 bg-white rounded-lg p-6 shadow-md border-2 border-teal-300">
      <h3 className="text-base font-bold text-teal-900 mb-3">বিষয়সমূহ</h3>
      {studentData.classes.map((classInfo) => (
        <div key={classInfo.id} className="mb-3">
          <p className="text-sm font-bold text-teal-700 mb-2 pb-1 border-b border-teal-200">{classInfo.name}</p>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {classInfo.subjects.map((subject, idx) => (
              <div key={idx} className="flex items-center bg-teal-50 p-2 rounded border-l-4 border-teal-600">
                <span className="text-teal-700 mr-2">✓</span>
                <span className="text-sm font-medium text-gray-900">{subject}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>

    {/* Instructions */}
    <div className="mb-6 bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-500 rounded-lg p-4">
      <h3 className="text-sm font-bold text-yellow-900 mb-2">📌 নির্দেশনা</h3>
      <ul className="text-xs text-gray-700 space-y-1">
        <li>✦ পরীক্ষা শুরু হওয়ার ৩০ মিনিট আগে উপস্থিত থাকতে হবে</li>
        <li>✦ প্রবেশপত্র বাধ্যতামূলক</li>
        <li>✦ ইলেকট্রনিক ডিভাইস নিষিদ্ধ</li>
        <li>✦ নীল/কালো কালি ব্যবহার করুন</li>
      </ul>
    </div>

    {/* Signatures */}
    <div className="grid grid-cols-3 gap-8 pt-6 border-t-2 border-gray-400">
      <div className="text-center">
        <div className="border-t-2 border-gray-600 pt-2 mt-8">
          <p className="text-xs font-bold text-gray-700">শিক্ষার্থী</p>
        </div>
      </div>
      <div className="text-center">
        <div className="border-t-2 border-gray-600 pt-2 mt-8">
          <p className="text-xs font-bold text-gray-700">অভিভাবক</p>
        </div>
      </div>
      <div className="text-center">
        <div className="border-t-2 border-gray-600 pt-2 mt-8">
          <p className="text-xs font-bold text-gray-700">নিয়ন্ত্রক</p>
        </div>
      </div>
    </div>

    {/* Footer */}
    <div className="text-center mt-6 text-xs text-gray-500 font-mono">
      Serial: {String(index + 1).padStart(4, '0')} | Generated: {new Date().toLocaleDateString('bn-BD')}
    </div>
  </div>
);

// Template 3: Elegant Bordered Design
export const Template3: React.FC<AdmitCardProps> = ({ exam, studentData, index, madrasaName }) => (
  <div className="admit-card bg-white border-8 border-double border-green-700 rounded-lg p-8 page-break shadow-xl">
    {/* Decorative Header */}
    <div className="text-center mb-6 relative">
      <div className="absolute top-0 left-0 w-20 h-20 border-t-4 border-l-4 border-green-700 rounded-tl-lg"></div>
      <div className="absolute top-0 right-0 w-20 h-20 border-t-4 border-r-4 border-green-700 rounded-tr-lg"></div>
      <div className="py-6">
        <div className="text-5xl mb-2">🕌</div>
        <h1 className="text-3xl font-bold text-green-900 mb-2">{madrasaName || 'মাদরাসা'}</h1>
        <div className="inline-block bg-green-700 text-white px-6 py-2 rounded-full">
          <h2 className="text-lg font-bold">পরীক্ষা প্রবেশপত্র</h2>
        </div>
      </div>
    </div>

    {/* Student Card */}
    <div className="mb-6 bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-700 p-6 rounded-r-lg shadow-md">
      <h3 className="text-base font-bold text-green-900 mb-4 flex items-center">
        <span className="text-2xl mr-2">👤</span>
        শিক্ষার্থীর তথ্য
      </h3>
      <div className="space-y-3">
        <div className="flex">
          <span className="text-sm text-gray-600 font-medium w-32">নাম:</span>
          <span className="text-sm font-bold text-gray-900">{studentData.student.name}</span>
        </div>
        <div className="flex">
          <span className="text-sm text-gray-600 font-medium w-32">Student ID:</span>
          <span className="text-sm font-bold text-green-700">{studentData.student.id}</span>
        </div>
        {studentData.student.father_name && (
          <div className="flex">
            <span className="text-sm text-gray-600 font-medium w-32">পিতার নাম:</span>
            <span className="text-sm text-gray-900">{studentData.student.father_name}</span>
          </div>
        )}
        {studentData.student.mother_name && (
          <div className="flex">
            <span className="text-sm text-gray-600 font-medium w-32">মাতার নাম:</span>
            <span className="text-sm text-gray-900">{studentData.student.mother_name}</span>
          </div>
        )}
      </div>
    </div>

    {/* Exam Info */}
    <div className="mb-6 grid grid-cols-2 gap-4">
      <div className="bg-green-700 text-white p-4 rounded-lg text-center">
        <p className="text-xs opacity-90 mb-1">পরীক্ষা</p>
        <p className="text-base font-bold">{exam.name}</p>
      </div>
      <div className="bg-emerald-600 text-white p-4 rounded-lg text-center">
        <p className="text-xs opacity-90 mb-1">ধরন</p>
        <p className="text-base font-bold">{getExamTypeText(exam.exam_type)}</p>
      </div>
      <div className="bg-teal-600 text-white p-4 rounded-lg text-center">
        <p className="text-xs opacity-90 mb-1">শুরু</p>
        <p className="text-sm font-bold">{formatDate(exam.start_date)}</p>
      </div>
      <div className="bg-cyan-600 text-white p-4 rounded-lg text-center">
        <p className="text-xs opacity-90 mb-1">শেষ</p>
        <p className="text-sm font-bold">{formatDate(exam.end_date)}</p>
      </div>
    </div>

    {/* Subjects */}
    <div className="mb-6">
      <h3 className="text-base font-bold text-green-900 mb-3 flex items-center">
        <span className="text-xl mr-2">📖</span>
        বিষয়সমূহ
      </h3>
      {studentData.classes.map((classInfo) => (
        <div key={classInfo.id} className="mb-2">
          <div className="flex flex-wrap gap-2">
            {classInfo.subjects.map((subject, idx) => (
              <span key={idx} className="px-4 py-2 text-sm font-medium border-2 border-green-600 text-green-800 rounded-md bg-white">
                {subject}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>

    {/* Signatures */}
    <div className="grid grid-cols-2 gap-16 pt-8">
      <div className="text-center">
        <div className="border-t-2 border-green-800 pt-2">
          <p className="text-sm font-medium text-gray-700">শিক্ষার্থীর স্বাক্ষর</p>
        </div>
      </div>
      <div className="text-center">
        <div className="border-t-2 border-green-800 pt-2">
          <p className="text-sm font-medium text-gray-700">পরীক্ষা নিয়ন্ত্রক</p>
        </div>
      </div>
    </div>

    {/* Bottom Corners */}
    <div className="relative mt-6">
      <div className="absolute bottom-0 left-0 w-20 h-20 border-b-4 border-l-4 border-green-700 rounded-bl-lg"></div>
      <div className="absolute bottom-0 right-0 w-20 h-20 border-b-4 border-r-4 border-green-700 rounded-br-lg"></div>
    </div>
  </div>
);

// Template 3: Colorful Modern Design
export const Template4: React.FC<AdmitCardProps> = ({ exam, studentData, index, madrasaName }) => (
  <div className="admit-card bg-white rounded-2xl overflow-hidden page-break shadow-2xl border-4 border-orange-500">
    {/* Header Strip */}
    <div className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-white p-6 text-center">
      <h1 className="text-3xl font-bold mb-1">{madrasaName || 'মাদরাসা'}</h1>
      <div className="inline-block bg-white text-orange-600 px-6 py-2 rounded-full font-bold text-lg shadow-lg">
        পরীক্ষা প্রবেশপত্র
      </div>
    </div>

    <div className="p-8">
      {/* Student Badge */}
      <div className="mb-6 flex items-center bg-gradient-to-r from-orange-100 to-pink-100 rounded-xl p-5 border-l-8 border-orange-500 shadow-md">
        <div className="flex-shrink-0 w-20 h-20 bg-gradient-to-br from-orange-500 to-pink-500 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg">
          {studentData.student.name.charAt(0)}
        </div>
        <div className="ml-5">
          <p className="text-xs text-orange-600 font-semibold uppercase tracking-wide">Student</p>
          <p className="text-2xl font-bold text-gray-900">{studentData.student.name}</p>
          <p className="text-sm text-orange-600 font-semibold">Roll: {studentData.student.id}</p>
          {studentData.student.father_name && (
            <p className="text-sm text-gray-600">S/O: {studentData.student.father_name}</p>
          )}
        </div>
      </div>

      {/* Exam Info Grid */}
      <div className="mb-6 grid grid-cols-2 gap-4">
        <div className="bg-orange-50 border-2 border-orange-300 rounded-lg p-4">
          <p className="text-xs text-orange-700 font-semibold mb-1">📝 পরীক্ষার নাম</p>
          <p className="text-base font-bold text-gray-900">{exam.name}</p>
        </div>
        <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
          <p className="text-xs text-red-700 font-semibold mb-1">🎯 পরীক্ষার ধরন</p>
          <p className="text-base font-bold text-gray-900">{getExamTypeText(exam.exam_type)}</p>
        </div>
        <div className="bg-pink-50 border-2 border-pink-300 rounded-lg p-4">
          <p className="text-xs text-pink-700 font-semibold mb-1">📅 শুরুর তারিখ</p>
          <p className="text-sm font-semibold text-gray-900">{formatDate(exam.start_date)}</p>
        </div>
        <div className="bg-purple-50 border-2 border-purple-300 rounded-lg p-4">
          <p className="text-xs text-purple-700 font-semibold mb-1">📅 শেষের তারিখ</p>
          <p className="text-sm font-semibold text-gray-900">{formatDate(exam.end_date)}</p>
        </div>
      </div>

      {/* Subjects */}
      <div className="mb-6">
        <h3 className="text-base font-bold text-orange-900 mb-3 flex items-center">
          <span className="text-2xl mr-2">📚</span>
          পরীক্ষার বিষয়সমূহ
        </h3>
        {studentData.classes.map((classInfo) => (
          <div key={classInfo.id} className="mb-3 bg-gradient-to-r from-orange-50 to-yellow-50 p-4 rounded-lg border border-orange-300">
            <p className="text-sm font-bold text-orange-800 mb-2">Class: {classInfo.name}</p>
            <div className="flex flex-wrap gap-2">
              {classInfo.subjects.map((subject, idx) => (
                <span key={idx} className="px-3 py-1.5 text-sm font-semibold bg-white border-2 border-orange-500 text-orange-700 rounded-full shadow-sm">
                  {subject}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Important Notice */}
      <div className="mb-6 bg-red-50 border-l-4 border-red-600 p-4 rounded-r-lg">
        <h3 className="text-sm font-bold text-red-900 mb-2 flex items-center">
          <span className="text-lg mr-2">⚠️</span>
          গুরুত্বপূর্ণ নির্দেশনা
        </h3>
        <ul className="text-xs text-gray-700 space-y-1 list-disc list-inside">
          <li>পরীক্ষা শুরু হওয়ার ৩০ মিনিট আগে উপস্থিত থাকতে হবে</li>
          <li>প্রবেশপত্র ছাড়া পরীক্ষা দিতে পারবেন না</li>
          <li>মোবাইল ফোন সম্পূর্ণ নিষিদ্ধ</li>
        </ul>
      </div>

      {/* Signatures */}
      <div className="grid grid-cols-2 gap-12">
        <div className="text-center">
          <div className="border-t-2 border-gray-700 pt-2 inline-block min-w-[150px]">
            <p className="text-sm font-semibold text-gray-700">শিক্ষার্থীর স্বাক্ষর</p>
          </div>
        </div>
        <div className="text-center">
          <div className="border-t-2 border-gray-700 pt-2 inline-block min-w-[150px]">
            <p className="text-sm font-semibold text-gray-700">নিয়ন্ত্রকের স্বাক্ষর</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Template 4: Professional Minimalist
export const Template5: React.FC<AdmitCardProps> = ({ exam, studentData, index, madrasaName }) => (
  <div className="admit-card bg-white border-2 border-gray-800 rounded-lg p-10 page-break shadow-lg">
    {/* Header */}
    <div className="text-center border-b-4 border-gray-800 pb-4 mb-6">
      <h1 className="text-4xl font-bold text-gray-900 mb-3" style={{ letterSpacing: '2px' }}>
        {madrasaName || 'মাদরাসা'}
      </h1>
      <div className="bg-gray-800 text-white inline-block px-8 py-3 text-xl font-bold tracking-wider">
        ADMIT CARD
      </div>
    </div>

    {/* Two Column Layout */}
    <div className="grid grid-cols-2 gap-8 mb-6">
      {/* Left: Student */}
      <div className="border-2 border-gray-300 rounded p-5">
        <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-4 border-b pb-2">Student Information</h3>
        <div className="space-y-3">
          <div>
            <p className="text-xs text-gray-500 uppercase mb-1">Name</p>
            <p className="text-lg font-bold text-gray-900">{studentData.student.name}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase mb-1">Student ID</p>
            <p className="text-base font-bold text-gray-800">{studentData.student.id}</p>
          </div>
          {studentData.student.father_name && (
            <div>
              <p className="text-xs text-gray-500 uppercase mb-1">Father&apos;s Name</p>
              <p className="text-sm text-gray-900">{studentData.student.father_name}</p>
            </div>
          )}
        </div>
      </div>

      {/* Right: Exam */}
      <div className="border-2 border-gray-300 rounded p-5">
        <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-4 border-b pb-2">Examination Details</h3>
        <div className="space-y-3">
          <div>
            <p className="text-xs text-gray-500 uppercase mb-1">Exam Name</p>
            <p className="text-base font-bold text-gray-900">{exam.name}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase mb-1">Type</p>
            <p className="text-sm font-semibold text-gray-800">{getExamTypeText(exam.exam_type)}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-xs text-gray-500 uppercase mb-1">From</p>
              <p className="text-xs font-semibold text-gray-900">{formatDate(exam.start_date)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase mb-1">To</p>
              <p className="text-xs font-semibold text-gray-900">{formatDate(exam.end_date)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* Subjects Table */}
    <div className="mb-6">
      <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3 border-b-2 pb-2">Subjects</h3>
      {studentData.classes.map((classInfo) => (
        <div key={classInfo.id} className="mb-3">
          <p className="text-xs text-gray-600 font-bold mb-2 uppercase">{classInfo.name}</p>
          <div className="grid grid-cols-3 gap-2">
            {classInfo.subjects.map((subject, idx) => (
              <div key={idx} className="border border-gray-400 p-2 text-center text-sm font-medium text-gray-800 bg-gray-50">
                {subject}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>

    {/* Instructions Box */}
    <div className="mb-6 border-2 border-gray-400 p-4">
      <h3 className="text-sm font-bold text-gray-900 uppercase mb-2">Instructions</h3>
      <ul className="text-xs text-gray-700 space-y-1 list-decimal list-inside">
        <li>Report 30 minutes before examination</li>
        <li>Bring this admit card compulsorily</li>
        <li>Electronic devices strictly prohibited</li>
        <li>Use blue/black ink pen only</li>
      </ul>
    </div>

    {/* Signatures */}
    <div className="grid grid-cols-2 gap-16 pt-4">
      <div className="text-center">
        <div className="border-t-2 border-black pt-2 inline-block w-40">
          <p className="text-xs font-bold text-gray-900 uppercase">Student</p>
        </div>
      </div>
      <div className="text-center">
        <div className="border-t-2 border-black pt-2 inline-block w-40">
          <p className="text-xs font-bold text-gray-900 uppercase">Controller</p>
        </div>
      </div>
    </div>

    {/* Serial */}
    <div className="text-right mt-4 text-xs text-gray-500 font-mono">
      #{String(index + 1).padStart(4, '0')}
    </div>
  </div>
);
