import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

console.log('API_URL:', API_URL); // Debug log

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const errorData = error.response.data;
      
      // Skip auto-redirect for login endpoint - let the component handle it
      const isLoginRequest = error.config?.url?.includes('/auth/login');
      
      if (!isLoginRequest) {
        // Check if it's a subscription expiry error
        if (errorData.subscription_expired) {
          // Show subscription expiry message
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        } else {
          // Clear local storage and redirect to login
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// API endpoints
export const authAPI = {
  login: (email: string, password: string) => 
    api.post('/auth/login', { email, password }),
  
  register: (data: any) => 
    api.post('/auth/register', data),
  
  changePassword: (currentPassword: string, newPassword: string) =>
    api.post('/auth/change-password', { currentPassword, newPassword }),
  
  getProfile: () => 
    api.get('/auth/profile'),
};

export const madrasaAPI = {
  getAll: () => api.get('/madrasas'),
  getById: (id: number) => api.get(`/madrasas/${id}`),
  getDashboard: (id: number) => api.get(`/madrasas/${id}/dashboard`),
  search: (query: string) => api.get(`/madrasas/search?q=${query}`),
  getStats: () => api.get('/madrasas/stats'),
  create: (data: any) => api.post('/madrasas', data),
  update: (id: number, data: any) => api.put(`/madrasas/${id}`, data),
  updateSubscription: (id: number, data: any) => api.put(`/madrasas/${id}/subscription`, data),
  updateSubscriptionDates: (id: number, data: any) => api.put(`/madrasas/${id}/subscription/dates`, data),
  getSubscriptionStatus: (id: number) => api.get(`/madrasas/${id}/subscription/status`),
  extendSubscription: (id: number, extensionDays: number) => api.post(`/madrasas/${id}/subscription/extend`, { extension_days: extensionDays }),
  getExpiringSubscriptions: (days: number = 7) => api.get(`/madrasas/subscriptions/expiring?days=${days}`),
  getExpiredSubscriptions: () => api.get('/madrasas/subscriptions/expired'),
  delete: (id: number) => api.delete(`/madrasas/${id}`),
  getUsersByRole: (id: number, role: string) => api.get(`/madrasas/${id}/users/${role}`),
  getClasses: (id: number) => api.get(`/madrasas/${id}/classes`),
};

export const classAPI = {
  getAll: () => api.get('/classes'),
  getById: (id: number) => api.get(`/classes/${id}`),
  getStudents: (id: number) => api.get(`/classes/${id}/students`),
  getStats: () => api.get('/classes/stats'),
  search: (query: string) => api.get(`/classes/search?q=${query}`),
  create: (data: any) => api.post('/classes', data),
  update: (id: number, data: any) => api.put(`/classes/${id}`, data),
  delete: (id: number) => api.delete(`/classes/${id}`),
  activate: (id: number) => api.put(`/classes/${id}/activate`),
  assignTeacher: (id: number, teacherId: number) => 
    api.put(`/classes/${id}/assign-teacher`, { teacher_id: teacherId }),
};

export const subjectAPI = {
  getAll: () => api.get('/subjects'),
  getByClass: (classId: number) => api.get(`/subjects/class/${classId}`),
  getById: (id: number) => api.get(`/subjects/${id}`),
  getStats: () => api.get('/subjects/stats'),
  getClassStats: (classId: number) => api.get(`/subjects/stats/class/${classId}`),
  search: (query: string) => api.get(`/subjects/search?q=${query}`),
  create: (data: any) => api.post('/subjects', data),
  update: (id: number, data: any) => api.put(`/subjects/${id}`, data),
  delete: (id: number) => api.delete(`/subjects/${id}`),
  activate: (id: number) => api.put(`/subjects/${id}/activate`),
  assignTeacher: (id: number, teacherId: number) => 
    api.put(`/subjects/${id}/assign-teacher`, { teacher_id: teacherId }),
};

export const userAPI = {
  getAll: () => api.get('/users'),
  getById: (id: number) => api.get(`/users/${id}`),
  create: (data: any) => api.post('/users', data),
  update: (id: number, data: any) => api.put(`/users/${id}`, data),
  delete: (id: number) => api.delete(`/users/${id}`),
};

export const subscriptionAPI = {
  getExpired: () => api.get('/subscriptions/expired'),
  getExpiring: (days: number = 7) => api.get(`/subscriptions/expiring?days=${days}`),
  getExpiredUsers: () => api.get('/subscriptions/expired/users'),
  extendSubscription: (madrasaId: number, extensionDays: number) => 
    api.post(`/subscriptions/extend/${madrasaId}`, { extension_days: extensionDays }),
  getStatus: (madrasaId: number) => api.get(`/subscriptions/status/${madrasaId}`),
  updateSubscription: (madrasaId: number, data: any) => 
    api.put(`/subscriptions/${madrasaId}`, data),
  getAnalytics: () => api.get('/subscriptions/analytics'),
};

export const teacherAPI = {
  getAll: () => api.get('/teachers'),
  getById: (id: number) => api.get(`/teachers/${id}`),
  create: (data: FormData) => api.post('/teachers', data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  update: (id: number, data: FormData) => api.put(`/teachers/${id}`, data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  delete: (id: number) => api.delete(`/teachers/${id}`),
  getByMadrasa: (madrasaId: number) => api.get(`/teachers/madrasa/${madrasaId}`),
  getStats: (madrasaId: number) => api.get(`/teachers/stats/${madrasaId}`),
  uploadProfilePicture: (id: number, file: File) => {
    const formData = new FormData();
    formData.append('profile_picture', file);
    return api.post(`/teachers/${id}/upload-profile`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  getProfilePicture: (id: number) => api.get(`/teachers/${id}/profile-picture`),
};

export const studentAPI = {
  getAll: (params?: { 
    madrasaId?: number; 
    search?: string; 
    classId?: number; 
    page?: number; 
    limit?: number;
    gender?: string;
    district?: string;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.madrasaId) queryParams.append('madrasa_id', params.madrasaId.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.classId) queryParams.append('class_id', params.classId.toString());
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.gender) queryParams.append('gender', params.gender);
    if (params?.district) queryParams.append('district', params.district);
    return api.get(`/students?${queryParams.toString()}`);
  },
  getById: (id: number) => api.get(`/students/${id}`),
  getStats: (madrasaId?: number) => {
    const params = new URLSearchParams();
    if (madrasaId) params.append('madrasa_id', madrasaId.toString());
    return api.get(`/students/stats?${params.toString()}`);
  },
  getEnrollments: (id: number) => api.get(`/students/${id}/enrollments`),
  create: (data: any) => api.post('/students', data),
  update: (id: number, data: any) => api.put(`/students/${id}`, data),
  delete: (id: number) => api.delete(`/students/${id}`),
  activate: (id: number) => api.patch(`/students/${id}/activate`),
  deactivate: (id: number) => api.patch(`/students/${id}/deactivate`),
  enroll: (id: number, classId: number) => api.post(`/students/${id}/enroll`, { class_id: classId }),
  getByClass: (classId: number) => api.get(`/students/class/${classId}`),
  uploadProfilePicture: (id: number, file: File) => {
    const formData = new FormData();
    formData.append('profile_picture', file);
    return api.post(`/students/${id}/upload-profile`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

export const employeeAPI = {
  getAll: (params?: { search?: string; page?: number; limit?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.append('search', params.search);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    return api.get(`/employees?${queryParams.toString()}`);
  },
  getById: (id: number) => api.get(`/employees/${id}`),
  create: (data: any) => api.post('/employees', data),
  update: (id: number, data: any) => api.put(`/employees/${id}`, data),
  delete: (id: number) => api.delete(`/employees/${id}`),
};

export const smsTemplateAPI = {
  getAll: (params?: { category?: string; search?: string; page?: number; limit?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.category) queryParams.append('category', params.category);
    if (params?.search) queryParams.append('search', params.search);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    return api.get(`/sms-templates?${queryParams.toString()}`);
  },
  getById: (id: number) => api.get(`/sms-templates/${id}`),
  getCategories: () => api.get('/sms-templates/categories'),
  create: (data: { name: string; content: string; category?: string }) => 
    api.post('/sms-templates', data),
  update: (id: number, data: { name: string; content: string; category?: string }) => 
    api.put(`/sms-templates/${id}`, data),
  delete: (id: number) => api.delete(`/sms-templates/${id}`),
  duplicate: (id: number, name?: string) => 
    api.post(`/sms-templates/${id}/duplicate`, { name }),
};

export const smsTemplateCategoryAPI = {
  getAll: () => api.get('/sms-template-categories'),
  getById: (id: number) => api.get(`/sms-template-categories/${id}`),
  create: (data: { name: string; description?: string }) => 
    api.post('/sms-template-categories', data),
  update: (id: number, data: { name: string; description?: string }) => 
    api.put(`/sms-template-categories/${id}`, data),
  delete: (id: number) => api.delete(`/sms-template-categories/${id}`),
  activate: (id: number) => api.put(`/sms-template-categories/${id}/activate`),
  deactivate: (id: number) => api.put(`/sms-template-categories/${id}/deactivate`),
};

export const donorAPI = {
  getAll: (params?: { 
    madrasaId?: number; 
    search?: string; 
    page?: number; 
    limit?: number;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.madrasaId) queryParams.append('madrasa_id', params.madrasaId.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    return api.get(`/donors?${queryParams.toString()}`);
  },
  getById: (id: number) => api.get(`/donors/${id}`),
  getStats: (madrasaId?: number) => {
    const queryParams = madrasaId ? `?madrasa_id=${madrasaId}` : '';
    return api.get(`/donors/stats${queryParams}`);
  },
  create: (data: any) => api.post('/donors', data),
  update: (id: number, data: any) => api.put(`/donors/${id}`, data),
  delete: (id: number) => api.delete(`/donors/${id}`),
  activate: (id: number) => api.patch(`/donors/${id}/activate`),
  deactivate: (id: number) => api.patch(`/donors/${id}/deactivate`),
  
  // Donation History
  getDonations: (donorId: number, params?: { page?: number; limit?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    return api.get(`/donors/${donorId}/donations?${queryParams.toString()}`);
  },
  getDonationStats: (donorId: number) => api.get(`/donors/${donorId}/donations/stats`),
  addDonation: (donorId: number, data: any) => api.post(`/donors/${donorId}/donations`, data),
  updateDonation: (donationId: number, data: any) => api.put(`/donors/donations/${donationId}`, data),
  deleteDonation: (donationId: number) => api.delete(`/donors/donations/${donationId}`),
};

export const smsAPI = {
  sendToDonors: (data: { recipient_ids: number[]; message: string; template_id?: number }) =>
    api.post('/sms/send-to-donors', data),
  sendToStudents: (data: { recipient_ids: number[]; message: string; template_id?: number }) =>
    api.post('/sms/send-to-students', data),
  sendCustom: (data: { mobile: string; message: string; recipient_name?: string; template_id?: number }) =>
    api.post('/sms/send-custom', data),
  getHistory: (params?: { page?: number; limit?: number; recipient_type?: string; status?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.recipient_type) queryParams.append('recipient_type', params.recipient_type);
    if (params?.status !== undefined) queryParams.append('status', params.status.toString());
    return api.get(`/sms/history?${queryParams.toString()}`);
  },
  getStats: () => api.get('/sms/stats'),
};

export const attendanceAPI = {
  take: (data: { class_id: number; date: string; attendance: Array<{ student_id: number; status: string; notes?: string }> }) =>
    api.post('/attendance/take', data),
  view: (classId: number, month: number, year: number) =>
    api.get(`/attendance/view?class_id=${classId}&month=${month}&year=${year}`),
  getTodayByClass: (classId: number) =>
    api.get(`/attendance/class/${classId}/today`),
  getMyAttendance: (month?: number, year?: number) => {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    return api.get(`/attendance/my-attendance?${params.toString()}`);
  },
};

export const examAPI = {
  getAll: (params?: { madrasa_id?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.madrasa_id) queryParams.append('madrasa_id', params.madrasa_id.toString());
    return api.get(`/exams?${queryParams.toString()}`);
  },
  getById: (id: number) => api.get(`/exams/${id}`),
  getStats: (madrasaId?: number) => {
    const queryParams = madrasaId ? `?madrasa_id=${madrasaId}` : '';
    return api.get(`/exams/stats/summary${queryParams}`);
  },
  create: (data: {
    name: string;
    description?: string;
    exam_type?: string;
    subject_ids: number[]; // Multiple subjects (can be from different classes)
    start_date: string;
    end_date: string;
    total_marks?: number;
    pass_marks?: number;
  }) => api.post('/exams', data),
  update: (id: number, data: {
    name?: string;
    description?: string;
    exam_type?: string;
    start_date?: string;
    end_date?: string;
    total_marks?: number;
    pass_marks?: number;
    is_active?: boolean;
  }) => api.put(`/exams/${id}`, data),
  delete: (id: number) => api.delete(`/exams/${id}`),
  getAdmitCards: (id: number) => api.get(`/exams/${id}/admit-cards`),
};

export const examRoutineAPI = {
  get: (params: { madrasa_id?: number; class_id?: number; exam_id?: number }) => {
    const queryParams = new URLSearchParams();
    if (params.madrasa_id) queryParams.append('madrasa_id', params.madrasa_id.toString());
    if (params.class_id) queryParams.append('class_id', params.class_id.toString());
    if (params.exam_id) queryParams.append('exam_id', params.exam_id.toString());
    const queryString = queryParams.toString();
    return api.get(`/exam-routines${queryString ? `?${queryString}` : ''}`);
  },
  getById: (id: number) => api.get(`/exam-routines/${id}`),
  save: (data: {
    madrasa_id?: number;
    exam_id?: number | null;
    class_id: number;
    title: string;
    note?: string;
    entries: Array<{
      subject_id: number;
      exam_date: string;
      start_time: string;
      end_time: string;
      order_index?: number;
    }>;
  }) => api.post('/exam-routines', data),
};

export const teacherLeavesAPI = {
  getAll: (params?: { status?: string; teacher_id?: number; page?: number; limit?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.status) queryParams.append('status', params.status);
    if (params?.teacher_id) queryParams.append('teacher_id', params.teacher_id.toString());
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    return api.get(`/teacher-leaves?${queryParams.toString()}`);
  },
  getById: (id: number) => api.get(`/teacher-leaves/${id}`),
  create: (data: {
    leave_type: string;
    start_date: string;
    end_date: string;
    reason: string;
  }) => api.post('/teacher-leaves', data),
  update: (id: number, data: {
    leave_type?: string;
    start_date?: string;
    end_date?: string;
    reason?: string;
  }) => api.put(`/teacher-leaves/${id}`, data),
  cancel: (id: number) => api.patch(`/teacher-leaves/${id}/cancel`),
  review: (id: number, data: {
    status: 'approved' | 'rejected';
    review_notes?: string;
  }) => api.patch(`/teacher-leaves/${id}/review`, data),
  getStats: () => api.get('/teacher-leaves/stats/summary'),
};

export const studentRemarksAPI = {
  getByStudent: (studentId: number) => api.get(`/student-remarks/student/${studentId}`),
  getStats: (studentId: number) => api.get(`/student-remarks/student/${studentId}/stats`),
  create: (data: {
    student_id: number;
    remark_type?: string;
    title: string;
    content: string;
    is_positive?: boolean;
    is_private?: boolean;
  }) => api.post('/student-remarks', data),
  update: (id: number, data: {
    title?: string;
    content?: string;
    is_positive?: boolean;
    is_private?: boolean;
    remark_type?: string;
  }) => api.put(`/student-remarks/${id}`, data),
  delete: (id: number) => api.delete(`/student-remarks/${id}`),
};
