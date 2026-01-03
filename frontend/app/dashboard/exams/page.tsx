'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { examAPI, classAPI, subjectAPI, examRoutineAPI } from '@/lib/api';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  AcademicCapIcon,
  ClockIcon,
  CheckCircleIcon,
  DocumentTextIcon,
  PrinterIcon,
} from '@heroicons/react/24/outline';

interface Exam {
  id: number;
  name: string;
  description?: string;
  exam_type?: string;
  start_date: string;
  end_date: string;
  total_marks: number;
  pass_marks: number;
  is_active: boolean;
  examSubjects?: Array<{ 
    subject: { 
      id: number; 
      name: string;
      class_id: number;
      class: { id: number; name: string };
    } 
  }>;
  _count?: { results: number };
}

interface Class {
  id: number;
  name: string;
}

interface Subject {
  id: number;
  name: string;
  class_id: number;
}

interface RoutineEntry {
  id: string;
  subjectId: number | '';
  examDate: string;
  startTime: string;
  endTime: string;
}

interface PreparedRoutineEntry {
  subjectId: number;
  examDate: string;
  startTime: string;
  endTime: string;
}

interface PreparedRoutineData {
  routineTitle: string;
  selectedClass?: Class;
  selectedExam?: Exam;
  note: string;
  entries: PreparedRoutineEntry[];
}

export default function ExamsPage() {
  const { user } = useAuth();
  const [exams, setExams] = useState<Exam[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [stats, setStats] = useState({
    total_exams: 0,
    upcoming_exams: 0,
    ongoing_exams: 0,
    completed_exams: 0,
  });

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    exam_type: 'mid_term',
    start_date: '',
    end_date: '',
    total_marks: '100',
    pass_marks: '40',
  });
  const [selectedSubjects, setSelectedSubjects] = useState<number[]>([]);
  const [selectedClasses, setSelectedClasses] = useState<number[]>([]);
  const [isRoutineModalOpen, setIsRoutineModalOpen] = useState(false);
  const [routineExamId, setRoutineExamId] = useState<number | ''>('');
  const [routineClassId, setRoutineClassId] = useState<number | ''>('');
  const [routineEntries, setRoutineEntries] = useState<RoutineEntry[]>([]);
  const [customRoutineTitle, setCustomRoutineTitle] = useState('');
  const [routineNote, setRoutineNote] = useState('');
  const [routineId, setRoutineId] = useState<number | null>(null);
  const [routineSaving, setRoutineSaving] = useState(false);
  const [applySameTime, setApplySameTime] = useState(false);
  const [bulkStartTime, setBulkStartTime] = useState('');
  const [bulkEndTime, setBulkEndTime] = useState('');

  useEffect(() => {
    if (user?.madrasa_id) {
      fetchExams();
      fetchClasses();
      fetchSubjects();
      fetchStats();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.madrasa_id]);

  useEffect(() => {
    // Filter subjects by selected classes
    if (selectedClasses.length > 0) {
      const filteredIds = subjects
        .filter((subject) => selectedClasses.includes(subject.class_id))
        .map((subject) => subject.id);

      const validSubjects = selectedSubjects.filter((id) => filteredIds.includes(id));
      if (validSubjects.length !== selectedSubjects.length) {
        setSelectedSubjects(validSubjects);
      }
    } else {
      setSelectedSubjects([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClasses, subjects]);

  const fetchExams = async () => {
    try {
      setLoading(true);
      const response = await examAPI.getAll({ madrasa_id: user?.madrasa_id });
      setExams(response.data.data);
    } catch (error) {
      console.error('Error fetching exams:', error);
      const err = error as { response?: { data?: { message?: string } } };
      alert(err.response?.data?.message || 'পরীক্ষা লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await classAPI.getAll();
      setClasses(response.data.data);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchSubjects = async () => {
    try {
      const response = await subjectAPI.getAll();
      setSubjects(response.data.data);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await examAPI.getStats(user?.madrasa_id);
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedSubjects.length === 0) {
      alert('অন্তত একটি বিষয় নির্বাচন করুন');
      return;
    }

    try {
      if (editingExam) {
        await examAPI.update(editingExam.id, {
          name: formData.name,
          description: formData.description,
          exam_type: formData.exam_type,
          start_date: formData.start_date,
          end_date: formData.end_date,
          total_marks: parseInt(formData.total_marks),
          pass_marks: parseInt(formData.pass_marks),
        });
        alert('পরীক্ষা সফলভাবে আপডেট করা হয়েছে');
      } else {
        await examAPI.create({
          ...formData,
          subject_ids: selectedSubjects,  // Multiple subjects from multiple classes
          total_marks: parseInt(formData.total_marks),
          pass_marks: parseInt(formData.pass_marks),
        });
        alert('পরীক্ষা সফলভাবে তৈরি করা হয়েছে');
      }

      setIsModalOpen(false);
      resetForm();
      fetchExams();
      fetchStats();
    } catch (error) {
      console.error('Error saving exam:', error);
      const err = error as { response?: { data?: { message?: string } } };
      alert(err.response?.data?.message || 'পরীক্ষা সংরক্ষণ করতে সমস্যা হয়েছে');
    }
  };

  const handleEdit = (exam: Exam) => {
    setEditingExam(exam);
    setFormData({
      name: exam.name,
      description: exam.description || '',
      exam_type: exam.exam_type || 'mid_term',
      start_date: exam.start_date.split('T')[0],
      end_date: exam.end_date.split('T')[0],
      total_marks: exam.total_marks.toString(),
      pass_marks: exam.pass_marks.toString(),
    });
    // Set selected subjects and classes from exam
    const subjects = exam.examSubjects?.map(es => es.subject.id) || [];
    const classes = [...new Set(exam.examSubjects?.map(es => es.subject.class_id) || [])];
    
    setSelectedSubjects(subjects);
    setSelectedClasses(classes);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('আপনি কি এই পরীক্ষা মুছে ফেলতে চান?')) return;

    try {
      await examAPI.delete(id);
      alert('পরীক্ষা সফলভাবে মুছে ফেলা হয়েছে');
      fetchExams();
      fetchStats();
    } catch (error) {
      console.error('Error deleting exam:', error);
      const err = error as { response?: { data?: { message?: string } } };
      alert(err.response?.data?.message || 'পরীক্ষা মুছে ফেলতে সমস্যা হয়েছে');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      exam_type: 'mid_term',
      start_date: '',
      end_date: '',
      total_marks: '100',
      pass_marks: '40',
    });
    setSelectedSubjects([]);
    setSelectedClasses([]);
    setEditingExam(null);
  };

  const getExamStatus = (exam: Exam) => {
    const now = new Date();
    const startDate = new Date(exam.start_date);
    const endDate = new Date(exam.end_date);

    if (now < startDate) return { status: 'আসন্ন', color: 'text-blue-600 bg-blue-50' };
    if (now >= startDate && now <= endDate) return { status: 'চলমান', color: 'text-green-600 bg-green-50' };
    return { status: 'সম্পন্ন', color: 'text-gray-600 bg-gray-50' };
  };

  const examTypes = [
    { value: 'mid_term', label: 'মধ্যবার্ষিক' },
    { value: 'final', label: 'বার্ষিক' },
    { value: 'class_test', label: 'ক্লাস টেস্ট' },
    { value: 'monthly', label: 'মাসিক' },
    { value: 'annual', label: 'বার্ষিক পরীক্ষা' },
  ];

  const routineAvailableSubjects = useMemo(() => {
    if (!routineClassId) return [];
    return subjects.filter((subject) => subject.class_id === Number(routineClassId));
  }, [routineClassId, subjects]);

  const createEmptyRoutineEntry = (overrides?: Partial<RoutineEntry>): RoutineEntry => ({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    subjectId: '',
    examDate: '',
    startTime: '',
    endTime: '',
    ...overrides,
  });

  const resetRoutineForm = () => {
    setRoutineExamId('');
    setRoutineClassId('');
    setRoutineEntries([createEmptyRoutineEntry()]);
    setCustomRoutineTitle('');
    setRoutineNote('');
    setRoutineId(null);
    setApplySameTime(false);
    setBulkStartTime('');
    setBulkEndTime('');
  };

  const handleOpenRoutineModal = () => {
    resetRoutineForm();
    setIsRoutineModalOpen(true);
  };

  const handleRoutineEntryChange = (
    id: string,
    field: 'subjectId' | 'examDate' | 'startTime' | 'endTime',
    value: string
  ) => {
    setRoutineEntries((prev) =>
      prev.map((entry) => {
        if (entry.id !== id) return entry;
        if (field === 'subjectId') {
          return { ...entry, subjectId: value ? Number(value) : '' };
        }
        return { ...entry, [field]: value };
      })
    );
  };

  const handleAddRoutineEntry = () => {
    setRoutineEntries((prev) => [
      ...prev,
      createEmptyRoutineEntry({
        startTime: applySameTime ? bulkStartTime : '',
        endTime: applySameTime ? bulkEndTime : '',
      }),
    ]);
  };

  const handleRemoveRoutineEntry = (id: string) => {
    setRoutineEntries((prev) => (prev.length > 1 ? prev.filter((entry) => entry.id !== id) : prev));
  };

  const handleRoutineClassChange = (value: string) => {
    const classId = value ? Number(value) : '';
    setRoutineClassId(classId);
    setRoutineEntries((prev) =>
      prev.map((entry) => ({
        ...entry,
        subjectId: '',
        startTime: applySameTime ? bulkStartTime : '',
        endTime: applySameTime ? bulkEndTime : '',
      }))
    );
  };

  const handleRoutineExamChange = (value: string) => {
    const examId = value ? Number(value) : '';
    setRoutineExamId(examId);
    const matchedExam = exams.find((exam) => exam.id === examId);
    setCustomRoutineTitle(matchedExam?.name || '');
  };

  const handleToggleApplySameTime = (checked: boolean) => {
    setApplySameTime(checked);

    if (checked) {
      const firstEntry = routineEntries[0];
      const start = firstEntry?.startTime || '';
      const end = firstEntry?.endTime || '';
      setBulkStartTime(start);
      setBulkEndTime(end);

      if (start || end) {
        setRoutineEntries((prev) =>
          prev.map((entry) => ({
            ...entry,
            startTime: start || entry.startTime,
            endTime: end || entry.endTime,
          }))
        );
      }
    } else {
      setBulkStartTime('');
      setBulkEndTime('');
    }
  };

  const handleBulkStartTimeChange = (value: string) => {
    setBulkStartTime(value);
    if (!applySameTime) return;

    setRoutineEntries((prev) =>
      prev.map((entry) => ({
        ...entry,
        startTime: value,
      }))
    );
  };

  const handleBulkEndTimeChange = (value: string) => {
    setBulkEndTime(value);
    if (!applySameTime) return;

    setRoutineEntries((prev) =>
      prev.map((entry) => ({
        ...entry,
        endTime: value,
      }))
    );
  };

  const formatBanglaDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(`${dateString}T00:00:00`);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('bn-BD', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatBanglaTime = (timeString: string) => {
    if (!timeString) return '';
    const date = new Date(`2000-01-01T${timeString}`);
    if (Number.isNaN(date.getTime())) return timeString;
    return date.toLocaleTimeString('bn-BD', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const prepareRoutineData = (): PreparedRoutineData | null => {
    if (!routineClassId) {
      alert('অনুগ্রহ করে ক্লাস নির্বাচন করুন');
      return null;
    }

    const hasIncompleteRow = routineEntries.some(
      (entry) => !entry.subjectId || !entry.examDate || !entry.startTime || !entry.endTime
    );

    if (hasIncompleteRow) {
      alert('রুটিনের প্রতিটি সারিতে বিষয়, তারিখ এবং সময় পূরণ করুন');
      return null;
    }

    const selectedClass = classes.find((cls) => cls.id === Number(routineClassId));
    const selectedExam = routineExamId ? exams.find((exam) => exam.id === Number(routineExamId)) : undefined;
    const routineTitle = customRoutineTitle.trim() || selectedExam?.name || 'পরীক্ষার রুটিন';
    const note = routineNote.trim();

    const sortedEntries = [...routineEntries]
      .sort((a, b) => {
        if (a.examDate === b.examDate) {
          return a.startTime.localeCompare(b.startTime);
        }
        return a.examDate.localeCompare(b.examDate);
      })
      .map((entry) => ({
        subjectId: typeof entry.subjectId === 'number' ? entry.subjectId : Number(entry.subjectId),
        examDate: entry.examDate,
        startTime: entry.startTime,
        endTime: entry.endTime,
      }));

    return {
      selectedClass,
      selectedExam,
      routineTitle,
      note,
      entries: sortedEntries,
    };
  };

  const handlePrintRoutine = (prepared?: PreparedRoutineData) => {
    const data = prepared ?? prepareRoutineData();
    if (!data) {
      return;
    }

    const subjectMap = new Map(subjects.map((subject) => [subject.id, subject.name]));

    const rowsHtml = data.entries
      .map((entry, index) => {
        const subjectName = subjectMap.get(entry.subjectId) || '';
        return `
          <tr>
            <td>${index + 1}</td>
            <td>${formatBanglaDate(entry.examDate)}</td>
            <td>${subjectName}</td>
            <td>${formatBanglaTime(entry.startTime)} - ${formatBanglaTime(entry.endTime)}</td>
          </tr>
        `;
      })
      .join('');

    const printWindow = window.open('', '_blank', 'width=900,height=650');

    if (!printWindow) {
      alert('প্রিন্ট উইন্ডো খোলা সম্ভব হয়নি। ব্রাউজারের পপ-আপ অনুমতি দিন।');
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="bn">
        <head>
          <meta charSet="utf-8" />
          <title>${data.routineTitle}</title>
          <style>
            body {
              font-family: "Kalpurush", "Noto Sans Bengali", Arial, sans-serif;
              margin: 40px;
              color: #1f2937;
              background: #ffffff;
            }
            h1 {
              text-align: center;
              font-size: 26px;
              margin-bottom: 8px;
            }
            h2 {
              text-align: center;
              font-size: 20px;
              margin-bottom: 4px;
              color: #4b5563;
            }
            p {
              text-align: center;
              margin-bottom: 20px;
              color: #6b7280;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
            }
            th, td {
              border: 1px solid #d1d5db;
              padding: 12px;
              text-align: center;
            }
            th {
              background-color: #111827;
              color: #ffffff;
            }
            tbody tr:nth-child(even) {
              background-color: #f9fafb;
            }
            .note {
              margin-top: 24px;
              font-size: 14px;
              color: #1f2937;
              white-space: pre-wrap;
            }
            @media print {
              body {
                margin: 0;
              }
            }
          </style>
        </head>
        <body>
          <h1>${data.routineTitle}</h1>
          ${data.selectedExam?.description ? `<h2>${data.selectedExam.description}</h2>` : ''}
          <p>ক্লাস: ${data.selectedClass?.name || ''}${data.selectedExam ? ` | পরীক্ষা: ${data.selectedExam.name}` : ''}</p>
          <table>
            <thead>
              <tr>
                <th>ক্রমিক</th>
                <th>তারিখ</th>
                <th>বিষয়</th>
                <th>পরীক্ষার সময়</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
          ${data.note ? `<div class="note">নোটঃ ${data.note}</div>` : ''}
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  const handleSaveRoutine = async ({ printAfter = false }: { printAfter?: boolean } = {}) => {
    const preparedData = prepareRoutineData();
    if (!preparedData) {
      return;
    }

    const classId = Number(routineClassId);
    const examId = routineExamId ? Number(routineExamId) : null;

    const payload: {
      madrasa_id?: number;
      exam_id?: number | null;
      class_id: number;
      title: string;
      note?: string;
      entries: {
        subject_id: number;
        exam_date: string;
        start_time: string;
        end_time: string;
        order_index: number;
      }[];
    } = {
      class_id: classId,
      title: preparedData.routineTitle,
      entries: preparedData.entries.map((entry, index) => ({
        subject_id: entry.subjectId,
        exam_date: entry.examDate,
        start_time: entry.startTime,
        end_time: entry.endTime,
        order_index: index + 1,
      })),
    };

    if (examId !== null) {
      payload.exam_id = examId;
    } else {
      payload.exam_id = null;
    }

    if (preparedData.note) {
      payload.note = preparedData.note;
    }

    if (user?.madrasa_id) {
      payload.madrasa_id = user.madrasa_id;
    }

    try {
      setRoutineSaving(true);
      const response = await examRoutineAPI.save(payload);
      const responseData = response.data as {
        success?: boolean;
        message?: string;
        data?: { id?: number };
      };

      if (responseData?.data?.id) {
        setRoutineId(responseData.data.id);
      }

      alert(responseData?.message || 'পরীক্ষার রুটিন সফলভাবে সংরক্ষণ করা হয়েছে');

      if (printAfter) {
        handlePrintRoutine(preparedData);
      }
    } catch (error) {
      console.error('Error saving exam routine:', error);
      const err = error as { response?: { data?: { message?: string } } };
      alert(err.response?.data?.message || 'রুটিন সংরক্ষণ করতে সমস্যা হয়েছে');
    } finally {
      setRoutineSaving(false);
    }
  };

  const handleRoutineModalSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (routineSaving) return;
    await handleSaveRoutine({ printAfter: true });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Remove debug info and replace with a clean, non-intrusive modal trigger */}
      {/* Modal trigger button is already present in the header below, so nothing extra is needed here */}
      
      {/* Header */}
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">পরীক্ষা ব্যবস্থাপনা</h1>
          <p className="mt-1 text-sm text-gray-600">পরীক্ষা তৈরি, আপডেট এবং পরিচালনা করুন</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            onClick={handleOpenRoutineModal}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700 transition-colors"
          >
            <PrinterIcon className="h-5 w-5" />
            ক্লাস রুটিন প্রিন্ট
          </button>
          <button
            onClick={() => {
              console.log('Button clicked!');
              resetForm();
              setIsModalOpen(true);
              console.log('Modal should be open now');
            }}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <PlusIcon className="h-5 w-5" />
            নতুন পরীক্ষা
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-indigo-500 rounded-md p-3">
              <AcademicCapIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">মোট পরীক্ষা</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.total_exams}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
              <ClockIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">আসন্ন</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.upcoming_exams}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
              <CheckCircleIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">চলমান</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.ongoing_exams}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-gray-500 rounded-md p-3">
              <CheckCircleIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">সম্পন্ন</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.completed_exams}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Exams List */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  পরীক্ষার নাম
                </th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                  ক্লাসসমূহ
                </th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                  বিষয়সমূহ
                </th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
                  তারিখ
                </th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  অবস্থা
                </th>
                <th className="px-4 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {exams.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    কোন পরীক্ষা পাওয়া যায়নি
                  </td>
                </tr>
              ) : (
                exams.map((exam) => {
                  const status = getExamStatus(exam);
                  return (
                    <tr key={exam.id} className="hover:bg-gray-50">
                      <td className="px-4 sm:px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{exam.name}</div>
                          {/* Mobile: Show classes */}
                          <div className="flex flex-wrap gap-1 mt-1 md:hidden">
                            {[...new Set(exam.examSubjects?.map(es => es.subject.class.name))].map((className, idx) => (
                              <span key={idx} className="inline-block px-2 py-0.5 text-xs bg-green-100 text-green-800 rounded">
                                {className}
                              </span>
                            ))}
                          </div>
                          {/* Mobile: Show few subjects */}
                          <div className="flex flex-wrap gap-1 mt-1 md:hidden">
                            {exam.examSubjects?.slice(0, 2).map((es, idx) => (
                              <span key={idx} className="inline-block px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded">
                                {es.subject.name}
                              </span>
                            ))}
                            {(exam.examSubjects?.length || 0) > 2 && (
                              <span className="inline-block px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded">
                                +{(exam.examSubjects?.length || 0) - 2}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-500 sm:hidden mt-1">
                            {new Date(exam.start_date).toLocaleDateString('bn-BD')} - {new Date(exam.end_date).toLocaleDateString('bn-BD')}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-sm text-gray-500 hidden md:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {[...new Set(exam.examSubjects?.map(es => es.subject.class.name))].map((className, idx) => (
                            <span key={idx} className="inline-block px-2 py-1 text-xs bg-green-100 text-green-800 rounded font-medium">
                              {className}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-sm text-gray-500 hidden md:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {exam.examSubjects?.map((es, idx) => (
                            <span key={idx} className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                              {es.subject.name}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-sm text-gray-500 hidden sm:table-cell">
                        <div>{new Date(exam.start_date).toLocaleDateString('bn-BD')}</div>
                        <div className="text-xs">থেকে {new Date(exam.end_date).toLocaleDateString('bn-BD')}</div>
                      </td>
                      <td className="px-4 sm:px-6 py-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${status.color}`}>
                          {status.status}
                        </span>
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-right text-sm font-medium">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/dashboard/exams/${exam.id}/admit-cards`}
                            className="text-green-600 hover:text-green-900"
                            title="Admit Cards"
                          >
                            <DocumentTextIcon className="h-5 w-5" />
                          </Link>
                          <button
                            onClick={() => handleEdit(exam)}
                            className="text-indigo-600 hover:text-indigo-900"
                            title="Edit"
                          >
                            <PencilIcon className="h-5 w-5" />
                          </button>
                          <button
                            onClick={() => handleDelete(exam.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete"
                          >
                            <TrashIcon className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[999] overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          {/* Background overlay */}
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setIsModalOpen(false)}></div>

          {/* Modal panel */}
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full">
              <form onSubmit={handleSubmit}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">
                      {editingExam ? 'পরীক্ষা সম্পাদনা করুন' : 'নতুন পরীক্ষা তৈরি করুন'}
                    </h3>
                    <button type="button" onClick={() => setIsModalOpen(false)}>
                      <XMarkIcon className="h-6 w-6 text-gray-400 hover:text-gray-500" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        পরীক্ষার নাম *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        পরীক্ষার ধরন
                      </label>
                      <select
                        value={formData.exam_type}
                        onChange={(e) => setFormData({ ...formData, exam_type: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        {examTypes.map((type) => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Class-wise Subject Selection */}
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        ক্লাস ও বিষয় নির্বাচন করুন * <span className="text-xs text-gray-500">(একাধিক ক্লাস এবং বিষয় নির্বাচন করতে পারেন)</span>
                      </label>
                      
                      <div className="border border-gray-300 rounded-md p-4 max-h-96 overflow-y-auto bg-gray-50">
                        {classes.length > 0 ? (
                          <div className="space-y-4">
                            {classes.map((cls) => {
                              const classSubjects = subjects.filter(s => s.class_id === cls.id);
                              const isClassSelected = selectedClasses.includes(cls.id);
                              const classSubjectsCount = classSubjects.filter(s => selectedSubjects.includes(s.id)).length;
                              
                              return (
                                <div key={cls.id} className="bg-white border border-gray-200 rounded-lg p-3">
                                  {/* Class Header with Checkbox */}
                                  <label className="flex items-center p-2 hover:bg-indigo-50 rounded cursor-pointer mb-2 bg-green-50">
                                    <input
                                      type="checkbox"
                                      checked={isClassSelected}
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          setSelectedClasses([...selectedClasses, cls.id]);
                                        } else {
                                          setSelectedClasses(selectedClasses.filter(id => id !== cls.id));
                                          // Also remove all subjects from this class
                                          setSelectedSubjects(selectedSubjects.filter(
                                            id => !classSubjects.find(s => s.id === id)
                                          ));
                                        }
                                      }}
                                      className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                                    />
                                    <span className="ml-3 text-sm font-semibold text-gray-900">
                                      {cls.name}
                                    </span>
                                    {classSubjectsCount > 0 && (
                                      <span className="ml-2 text-xs text-green-600">
                                        ({classSubjectsCount} টি বিষয় নির্বাচিত)
                                      </span>
                                    )}
                                  </label>
                                  
                                  {/* Subjects under this class */}
                                  {isClassSelected && classSubjects.length > 0 && (
                                    <div className="pl-6 space-y-1 border-l-2 border-green-200 ml-2">
                                      {classSubjects.map((subject) => (
                                        <label
                                          key={subject.id}
                                          className="flex items-center p-2 hover:bg-indigo-50 rounded cursor-pointer transition-colors"
                                        >
                                          <input
                                            type="checkbox"
                                            checked={selectedSubjects.includes(subject.id)}
                                            onChange={(e) => {
                                              if (e.target.checked) {
                                                setSelectedSubjects([...selectedSubjects, subject.id]);
                                              } else {
                                                setSelectedSubjects(selectedSubjects.filter(id => id !== subject.id));
                                              }
                                            }}
                                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                          />
                                          <span className="ml-3 text-sm text-gray-700">{subject.name}</span>
                                        </label>
                                      ))}
                                    </div>
                                  )}
                                  
                                  {isClassSelected && classSubjects.length === 0 && (
                                    <p className="text-xs text-gray-500 pl-6 italic">এই ক্লাসে কোন বিষয় নেই</p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500 text-center">কোন ক্লাস পাওয়া যায়নি</p>
                        )}
                      </div>
                      
                      {/* Summary */}
                      {(selectedClasses.length > 0 || selectedSubjects.length > 0) && (
                        <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-md">
                          <div className="flex items-center justify-between">
                            <div className="text-xs">
                              <span className="font-medium text-green-800">
                                ✓ {selectedClasses.length} টি ক্লাস, {selectedSubjects.length} টি বিষয় নির্বাচিত
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedClasses([]);
                                setSelectedSubjects([]);
                              }}
                              className="text-xs text-red-600 hover:text-red-800 font-medium"
                            >
                              সব সাফ করুন
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        শুরুর তারিখ *
                      </label>
                      <input
                        type="date"
                        required
                        value={formData.start_date}
                        onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        শেষের তারিখ *
                      </label>
                      <input
                        type="date"
                        required
                        value={formData.end_date}
                        onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        মোট নম্বর *
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={formData.total_marks}
                        onChange={(e) => setFormData({ ...formData, total_marks: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        পাশ নম্বর *
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={formData.pass_marks}
                        onChange={(e) => setFormData({ ...formData, pass_marks: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        বিবরণ
                      </label>
                      <textarea
                        rows={3}
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      ></textarea>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse gap-2">
                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none sm:text-sm"
                  >
                    {editingExam ? 'আপডেট করুন' : 'তৈরি করুন'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="mt-3 sm:mt-0 w-full sm:w-auto inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:text-sm"
                  >
                    বাতিল
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Routine Print Modal */}
      {isRoutineModalOpen && (
        <div className="fixed inset-0 z-[999] overflow-y-auto" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setIsRoutineModalOpen(false)}></div>
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="relative bg-white rounded-lg shadow-xl max-w-3xl w-full">
              <form onSubmit={handleRoutineModalSubmit}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">ক্লাসভিত্তিক পরীক্ষার রুটিন প্রিন্ট</h3>
                    <button type="button" onClick={() => setIsRoutineModalOpen(false)}>
                      <XMarkIcon className="h-6 w-6 text-gray-400 hover:text-gray-500" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        পরীক্ষা নির্বাচন করুন
                      </label>
                      <select
                        value={routineExamId}
                        onChange={(e) => handleRoutineExamChange(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        <option value="">-- পরীক্ষা নির্বাচন করুন --</option>
                        {exams.map((exam) => (
                          <option key={exam.id} value={exam.id}>
                            {exam.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        ক্লাস নির্বাচন করুন *
                      </label>
                      <select
                        required
                        value={routineClassId}
                        onChange={(e) => handleRoutineClassChange(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        <option value="">-- ক্লাস নির্বাচন করুন --</option>
                        {classes.map((cls) => (
                          <option key={cls.id} value={cls.id}>
                            {cls.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        রুটিনের শিরোনাম
                      </label>
                      <input
                        type="text"
                        value={customRoutineTitle}
                        onChange={(e) => setCustomRoutineTitle(e.target.value)}
                        placeholder="উদাহরণ: ২০২৫ সালের বার্ষিক পরীক্ষা রুটিন"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        বিষয় ও সময়সূচি *
                      </label>

                      <div className="space-y-3">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 rounded-md border border-dashed border-emerald-300 bg-emerald-50/60 p-3">
                          <label className="inline-flex items-center gap-2">
                            <input
                              type="checkbox"
                              className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                              checked={applySameTime}
                              onChange={(e) => handleToggleApplySameTime(e.target.checked)}
                            />
                            <span className="text-sm font-medium text-emerald-700">
                              সব সারিতে একই শুরু ও শেষ সময় ব্যবহার করুন
                            </span>
                          </label>

                          {applySameTime && (
                            <div className="flex flex-col md:flex-row md:items-center gap-2 w-full lg:w-auto">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-medium text-gray-600">শুরু</span>
                                <input
                                  type="time"
                                  value={bulkStartTime}
                                  onChange={(e) => handleBulkStartTimeChange(e.target.value)}
                                  className="w-full md:w-40 px-2 py-1.5 border border-emerald-300 rounded-md focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                                />
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-medium text-gray-600">শেষ</span>
                                <input
                                  type="time"
                                  value={bulkEndTime}
                                  onChange={(e) => handleBulkEndTimeChange(e.target.value)}
                                  className="w-full md:w-40 px-2 py-1.5 border border-emerald-300 rounded-md focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                                />
                              </div>
                              <p className="text-xs text-emerald-700 md:ml-2">
                                প্রয়োগের পর প্রয়োজন হলে সারি অনুযায়ী সম্পাদনা করুন
                              </p>
                            </div>
                          )}
                        </div>

                        {routineEntries.map((entry, index) => (
                          <div key={entry.id} className="border border-gray-200 rounded-md p-3 bg-gray-50">
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-sm font-semibold text-gray-700">সারি {index + 1}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveRoutineEntry(entry.id)}
                                className="text-xs text-red-600 hover:text-red-700"
                                disabled={routineEntries.length === 1}
                              >
                                মুছে ফেলুন
                              </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">তারিখ *</label>
                                <input
                                  type="date"
                                  required
                                  value={entry.examDate}
                                  onChange={(e) => handleRoutineEntryChange(entry.id, 'examDate', e.target.value)}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                />
                              </div>
                              <div className="md:col-span-2">
                                <label className="block text-xs font-medium text-gray-600 mb-1">বিষয় *</label>
                                <select
                                  required
                                  value={entry.subjectId}
                                  onChange={(e) => handleRoutineEntryChange(entry.id, 'subjectId', e.target.value)}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                  disabled={!routineClassId}
                                >
                                  <option value="">-- বিষয় নির্বাচন করুন --</option>
                                  {routineAvailableSubjects.length === 0 && (
                                    <option value="" disabled>
                                      {routineClassId ? 'এই ক্লাসে কোন বিষয় পাওয়া যায়নি' : 'প্রথমে ক্লাস নির্বাচন করুন'}
                                    </option>
                                  )}
                                  {routineAvailableSubjects.map((subject) => (
                                    <option key={subject.id} value={subject.id}>
                                      {subject.name}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">সময় *</label>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="time"
                                    required
                                    value={entry.startTime}
                                    onChange={(e) => handleRoutineEntryChange(entry.id, 'startTime', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                  />
                                  <span className="text-sm text-gray-500">থেকে</span>
                                  <input
                                    type="time"
                                    required
                                    value={entry.endTime}
                                    onChange={(e) => handleRoutineEntryChange(entry.id, 'endTime', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}

                        <button
                          type="button"
                          onClick={handleAddRoutineEntry}
                          className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-indigo-600 border border-dashed border-indigo-300 rounded-md hover:bg-indigo-50"
                        >
                          <PlusIcon className="h-4 w-4" />
                          নতুন সারি যোগ করুন
                        </button>
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        অতিরিক্ত নোট (ঐচ্ছিক)
                      </label>
                      <textarea
                        rows={3}
                        value={routineNote}
                        onChange={(e) => setRoutineNote(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="রুটিন সম্পর্কিত গুরুত্বপূর্ণ নির্দেশনা বা মন্তব্য লিখুন"
                      ></textarea>
                    </div>
                  </div>

                  <div className="mt-6">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">প্রিভিউ</h4>
                    <div className="border border-gray-200 rounded-md overflow-hidden">
                      <table className="min-w-full divide-y divide-gray-200 text-sm">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="px-3 py-2 text-left font-medium text-gray-700">ক্রমিক</th>
                            <th className="px-3 py-2 text-left font-medium text-gray-700">তারিখ</th>
                            <th className="px-3 py-2 text-left font-medium text-gray-700">বিষয়</th>
                            <th className="px-3 py-2 text-left font-medium text-gray-700">সময়</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {routineEntries.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="px-3 py-4 text-center text-gray-500">
                                কোন তথ্য প্রদান করা হয়নি
                              </td>
                            </tr>
                          ) : (
                            routineEntries.map((entry, index) => {
                              const subjectName =
                                entry.subjectId && routineAvailableSubjects.find((sub) => sub.id === Number(entry.subjectId))?.name;
                              return (
                                <tr key={entry.id}>
                                  <td className="px-3 py-2 text-gray-600">{index + 1}</td>
                                  <td className="px-3 py-2 text-gray-600">{entry.examDate ? formatBanglaDate(entry.examDate) : '--'}</td>
                                  <td className="px-3 py-2 text-gray-600">{subjectName || '--'}</td>
                                  <td className="px-3 py-2 text-gray-600">
                                    {entry.startTime && entry.endTime
                                      ? `${formatBanglaTime(entry.startTime)} - ${formatBanglaTime(entry.endTime)}`
                                      : '--'}
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse gap-2">
                  <button
                    type="submit"
                    disabled={routineSaving}
                    className={`w-full sm:w-auto inline-flex justify-center items-center gap-2 rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white focus:outline-none sm:text-sm ${
                      routineSaving
                        ? 'bg-emerald-400 cursor-not-allowed opacity-75'
                        : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    <PrinterIcon className="h-5 w-5" />
                    {routineSaving ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ ও প্রিন্ট'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveRoutine()}
                    disabled={routineSaving}
                    className={`mt-3 sm:mt-0 w-full sm:w-auto inline-flex justify-center rounded-md border shadow-sm px-4 py-2 text-base font-medium focus:outline-none sm:text-sm ${
                      routineSaving
                        ? 'border-indigo-200 bg-indigo-100 text-indigo-500 cursor-not-allowed opacity-80'
                        : 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                    }`}
                  >
                    {routineSaving ? 'সংরক্ষণ হচ্ছে...' : routineId ? 'পরিবর্তন সংরক্ষণ করুন' : 'শুধু সংরক্ষণ করুন'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRoutineModalOpen(false)}
                    disabled={routineSaving}
                    className={`mt-3 sm:mt-0 w-full sm:w-auto inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 text-base font-medium focus:outline-none sm:text-sm ${
                      routineSaving ? 'bg-gray-100 text-gray-400 cursor-not-allowed opacity-80' : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    বাতিল
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

