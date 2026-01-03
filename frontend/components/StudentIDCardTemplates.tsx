import React from 'react';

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
    class: {
      id: number;
      name: string;
    };
  }>;
}

interface IDCardProps {
  student: Student;
  index: number;
}

// Template 1: Classic Blue Design
export const IDCardTemplate1: React.FC<IDCardProps> = ({ student }) => (
  <div className="max-w-md mx-auto bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl shadow-2xl overflow-hidden border-4 border-white">
    <div className="bg-white py-4 px-6 text-center border-b-4 border-yellow-400">
      <h2 className="text-xl font-bold text-gray-900">{student.madrasa?.name || 'মাদরাসা'}</h2>
      <p className="text-sm text-gray-600">{student.madrasa?.address || ''}</p>
      <div className="mt-2 inline-block bg-indigo-600 text-white px-4 py-1 rounded-full text-sm font-bold">
        ছাত্র/ছাত্রী পরিচয়পত্র
      </div>
    </div>

    <div className="p-6 text-white">
      <div className="flex justify-center mb-4">
        <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center border-4 border-yellow-400 shadow-lg">
          <span className="text-6xl font-bold text-indigo-600">
            {student.name.charAt(0).toUpperCase()}
          </span>
        </div>
      </div>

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
              {student.enrollments?.[0]?.class.name || 'N/A'}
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
            <p className="text-sm font-semibold">{student.village}, {student.district}</p>
          </div>
        )}

        {student.phone && (
          <div className="border-t border-white/30 pt-2">
            <p className="text-xs text-white/80">মোবাইল</p>
            <p className="text-sm font-semibold">{student.phone}</p>
          </div>
        )}
      </div>

      <div className="mt-6 flex justify-between items-end">
        <div className="text-center">
          <div className="border-t-2 border-white w-24 mb-1"></div>
          <p className="text-xs">ছাত্র/ছাত্রী</p>
        </div>
        <div className="text-center">
          <div className="border-t-2 border-white w-24 mb-1"></div>
          <p className="text-xs">অধ্যক্ষ</p>
        </div>
      </div>
    </div>

    <div className="bg-yellow-400 py-2 px-6 text-center">
      <p className="text-xs font-bold text-gray-900">
        জারি: {new Date().toLocaleDateString('bn-BD')}
      </p>
    </div>
  </div>
);

// Template 2: Green Islamic Design
export const IDCardTemplate2: React.FC<IDCardProps> = ({ student }) => (
  <div className="max-w-md mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden border-4 border-green-600">
    <div className="bg-gradient-to-r from-green-600 to-teal-600 py-5 px-6 text-center text-white">
      <div className="text-3xl mb-2">☪️</div>
      <h2 className="text-xl font-bold">{student.madrasa?.name || 'মাদরাসা'}</h2>
      <p className="text-sm opacity-90">{student.madrasa?.address || ''}</p>
      <p className="text-xs mt-2 opacity-75">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم</p>
    </div>

    <div className="p-6">
      <div className="text-center mb-4">
        <div className="inline-block bg-green-600 text-white px-6 py-2 rounded-full font-bold mb-4">
          ছাত্র/ছাত্রী পরিচয়পত্র
        </div>
      </div>

      <div className="flex justify-center mb-4">
        <div className="w-28 h-28 bg-gradient-to-br from-green-500 to-teal-500 rounded-lg flex items-center justify-center border-4 border-green-200 shadow-lg">
          <span className="text-5xl font-bold text-white">
            {student.name.charAt(0).toUpperCase()}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex border-b-2 border-green-100 pb-2">
          <span className="text-sm text-gray-600 w-32 font-semibold">নাম:</span>
          <span className="text-sm font-bold text-gray-900">{student.name}</span>
        </div>

        <div className="flex border-b-2 border-green-100 pb-2">
          <span className="text-sm text-gray-600 w-32 font-semibold">আইডি নম্বর:</span>
          <span className="text-sm font-bold text-green-700">{String(student.id).padStart(6, '0')}</span>
        </div>

        <div className="flex border-b-2 border-green-100 pb-2">
          <span className="text-sm text-gray-600 w-32 font-semibold">শ্রেণী:</span>
          <span className="text-sm font-bold text-gray-900">
            {student.enrollments?.[0]?.class.name || 'N/A'}
          </span>
        </div>

        {student.father_name && (
          <div className="flex border-b-2 border-green-100 pb-2">
            <span className="text-sm text-gray-600 w-32 font-semibold">পিতা:</span>
            <span className="text-sm text-gray-900">{student.father_name}</span>
          </div>
        )}

        {student.village && (
          <div className="flex border-b-2 border-green-100 pb-2">
            <span className="text-sm text-gray-600 w-32 font-semibold">গ্রাম:</span>
            <span className="text-sm text-gray-900">{student.village}</span>
          </div>
        )}

        {student.phone && (
          <div className="flex border-b-2 border-green-100 pb-2">
            <span className="text-sm text-gray-600 w-32 font-semibold">মোবাইল:</span>
            <span className="text-sm text-gray-900">{student.phone}</span>
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t-2 border-green-200 flex justify-between">
        <div className="text-center">
          <div className="border-t-2 border-gray-600 w-24 mb-1"></div>
          <p className="text-xs text-gray-600 font-semibold">ছাত্র/ছাত্রী</p>
        </div>
        <div className="text-center">
          <div className="border-t-2 border-gray-600 w-24 mb-1"></div>
          <p className="text-xs text-gray-600 font-semibold">অধ্যক্ষ</p>
        </div>
      </div>
    </div>

    <div className="bg-green-600 py-2 px-6 text-center text-white">
      <p className="text-xs font-bold">তারিখ: {new Date().toLocaleDateString('bn-BD')}</p>
    </div>
  </div>
);

// Template 3: Orange Modern Design
export const IDCardTemplate3: React.FC<IDCardProps> = ({ student }) => (
  <div className="max-w-md mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden border-4 border-orange-500">
    <div className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-white p-6 text-center">
      <h1 className="text-2xl font-bold mb-1">{student.madrasa?.name || 'মাদরাসা'}</h1>
      <div className="inline-block bg-white text-orange-600 px-6 py-2 rounded-full font-bold shadow-lg">
        পরিচয়পত্র
      </div>
    </div>

    <div className="p-6">
      <div className="flex items-center bg-gradient-to-r from-orange-100 to-pink-100 rounded-xl p-5 border-l-8 border-orange-500 shadow-md mb-4">
        <div className="flex-shrink-0 w-20 h-20 bg-gradient-to-br from-orange-500 to-pink-500 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg">
          {student.name.charAt(0)}
        </div>
        <div className="ml-5">
          <p className="text-xs text-orange-600 font-semibold uppercase tracking-wide">Student</p>
          <p className="text-xl font-bold text-gray-900">{student.name}</p>
          <p className="text-sm text-orange-600 font-semibold">ID: {String(student.id).padStart(6, '0')}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-orange-50 border-2 border-orange-300 rounded-lg p-3">
          <p className="text-xs text-orange-700 font-semibold mb-1">📚 শ্রেণী</p>
          <p className="text-sm font-bold text-gray-900">
            {student.enrollments?.[0]?.class.name || 'N/A'}
          </p>
        </div>
        <div className="bg-red-50 border-2 border-red-300 rounded-lg p-3">
          <p className="text-xs text-red-700 font-semibold mb-1">🎂 বয়স</p>
          <p className="text-sm font-bold text-gray-900">{student.age || 'N/A'}</p>
        </div>
      </div>

      {student.father_name && (
        <div className="bg-pink-50 border-l-4 border-pink-500 p-3 rounded-r-lg mb-3">
          <p className="text-xs text-pink-700 font-semibold">পিতার নাম</p>
          <p className="text-sm font-bold text-gray-900">{student.father_name}</p>
        </div>
      )}

      {student.village && (
        <div className="bg-purple-50 border-l-4 border-purple-500 p-3 rounded-r-lg mb-3">
          <p className="text-xs text-purple-700 font-semibold">ঠিকানা</p>
          <p className="text-sm text-gray-900">{student.village}, {student.district}</p>
        </div>
      )}

      <div className="mt-6 flex justify-between">
        <div className="text-center">
          <div className="border-t-2 border-gray-600 w-24 mb-1"></div>
          <p className="text-xs text-gray-600">স্বাক্ষর</p>
        </div>
        <div className="text-center">
          <div className="border-t-2 border-gray-600 w-24 mb-1"></div>
          <p className="text-xs text-gray-600">অধ্যক্ষ</p>
        </div>
      </div>
    </div>

    <div className="bg-orange-500 py-2 text-center text-white">
      <p className="text-xs font-bold">জারি: {new Date().toLocaleDateString('bn-BD')}</p>
    </div>
  </div>
);

// Template 4: Professional Minimal
export const IDCardTemplate4: React.FC<IDCardProps> = ({ student }) => (
  <div className="max-w-md mx-auto bg-white rounded-lg shadow-2xl overflow-hidden border-2 border-gray-800">
    <div className="bg-gray-800 text-white py-4 px-6 text-center">
      <h2 className="text-xl font-bold tracking-wide">{student.madrasa?.name || 'মাদরাসা'}</h2>
      <p className="text-sm opacity-90">{student.madrasa?.address || ''}</p>
      <div className="mt-3 inline-block bg-white text-gray-800 px-6 py-2 text-sm font-bold tracking-wider">
        STUDENT ID CARD
      </div>
    </div>

    <div className="p-8">
      <div className="flex items-center mb-6 border-2 border-gray-300 rounded-lg p-4">
        <div className="w-24 h-24 bg-gray-800 rounded flex items-center justify-center text-white text-4xl font-bold mr-4">
          {student.name.charAt(0)}
        </div>
        <div className="flex-1">
          <p className="text-xs text-gray-500 uppercase mb-1">Name</p>
          <p className="text-lg font-bold text-gray-900">{student.name}</p>
          <p className="text-sm text-gray-600 mt-1">ID: {String(student.id).padStart(6, '0')}</p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="border-2 border-gray-200 rounded p-3">
          <p className="text-xs text-gray-500 uppercase mb-1">Class</p>
          <p className="text-sm font-bold text-gray-900">
            {student.enrollments?.[0]?.class.name || 'N/A'}
          </p>
        </div>

        {student.father_name && (
          <div className="border-2 border-gray-200 rounded p-3">
            <p className="text-xs text-gray-500 uppercase mb-1">Father&apos;s Name</p>
            <p className="text-sm font-semibold text-gray-900">{student.father_name}</p>
          </div>
        )}

        {student.village && (
          <div className="border-2 border-gray-200 rounded p-3">
            <p className="text-xs text-gray-500 uppercase mb-1">Address</p>
            <p className="text-sm text-gray-900">{student.village}, {student.district}</p>
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-8">
        <div className="text-center">
          <div className="border-t-2 border-black w-full mb-1"></div>
          <p className="text-xs text-gray-900 font-bold uppercase">Student</p>
        </div>
        <div className="text-center">
          <div className="border-t-2 border-black w-full mb-1"></div>
          <p className="text-xs text-gray-900 font-bold uppercase">Principal</p>
        </div>
      </div>
    </div>

    <div className="bg-gray-800 py-2 text-center text-white">
      <p className="text-xs font-bold">Issue Date: {new Date().toLocaleDateString('bn-BD')}</p>
    </div>
  </div>
);

// Template 5: Purple Gradient Design
export const IDCardTemplate5: React.FC<IDCardProps> = ({ student }) => (
  <div className="max-w-md mx-auto bg-gradient-to-br from-purple-600 via-pink-500 to-red-500 rounded-3xl shadow-2xl overflow-hidden border-4 border-white p-2">
    <div className="bg-white rounded-2xl overflow-hidden">
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 px-6 text-center">
        <h2 className="text-xl font-bold">{student.madrasa?.name || 'মাদরাসা'}</h2>
        <p className="text-xs opacity-90 mt-1">{student.madrasa?.address || ''}</p>
      </div>

      <div className="p-6">
        <div className="text-center mb-4">
          <div className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 text-white px-5 py-1 rounded-full text-sm font-bold">
            পরিচয়পত্র
          </div>
        </div>

        <div className="flex justify-center mb-4">
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center shadow-xl border-4 border-purple-200">
            <span className="text-6xl font-bold text-white">
              {student.name.charAt(0)}
            </span>
          </div>
        </div>

        <div className="space-y-2 mb-6">
          <div className="bg-purple-50 p-3 rounded-lg">
            <p className="text-xs text-purple-700 font-semibold mb-1">নাম</p>
            <p className="text-base font-bold text-gray-900">{student.name}</p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="bg-pink-50 p-3 rounded-lg">
              <p className="text-xs text-pink-700 font-semibold mb-1">আইডি</p>
              <p className="text-sm font-bold text-gray-900">{String(student.id).padStart(6, '0')}</p>
            </div>
            <div className="bg-red-50 p-3 rounded-lg">
              <p className="text-xs text-red-700 font-semibold mb-1">শ্রেণী</p>
              <p className="text-sm font-bold text-gray-900">
                {student.enrollments?.[0]?.class.name || 'N/A'}
              </p>
            </div>
          </div>

          {student.father_name && (
            <div className="bg-indigo-50 p-3 rounded-lg">
              <p className="text-xs text-indigo-700 font-semibold mb-1">পিতার নাম</p>
              <p className="text-sm text-gray-900">{student.father_name}</p>
            </div>
          )}

          {student.village && (
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-xs text-blue-700 font-semibold mb-1">ঠিকানা</p>
              <p className="text-sm text-gray-900">{student.village}, {student.district}</p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 text-center text-xs text-gray-600">
          <div>
            <div className="border-t-2 border-purple-600 mb-1"></div>
            <p className="font-semibold">স্বাক্ষর</p>
          </div>
          <div>
            <div className="border-t-2 border-purple-600 mb-1"></div>
            <p className="font-semibold">অধ্যক্ষ</p>
          </div>
        </div>

        <p className="text-center text-xs text-gray-500 mt-4">
          {new Date().toLocaleDateString('bn-BD')}
        </p>
      </div>
    </div>
  </div>
);
