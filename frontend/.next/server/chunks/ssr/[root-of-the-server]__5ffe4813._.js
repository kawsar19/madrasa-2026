module.exports = [
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/util [external] (util, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("util", () => require("util"));

module.exports = mod;
}),
"[externals]/stream [external] (stream, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("stream", () => require("stream"));

module.exports = mod;
}),
"[externals]/path [external] (path, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),
"[externals]/http [external] (http, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("http", () => require("http"));

module.exports = mod;
}),
"[externals]/https [external] (https, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("https", () => require("https"));

module.exports = mod;
}),
"[externals]/url [external] (url, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("url", () => require("url"));

module.exports = mod;
}),
"[externals]/fs [external] (fs, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[externals]/assert [external] (assert, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("assert", () => require("assert"));

module.exports = mod;
}),
"[externals]/tty [external] (tty, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("tty", () => require("tty"));

module.exports = mod;
}),
"[externals]/os [external] (os, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("os", () => require("os"));

module.exports = mod;
}),
"[externals]/zlib [external] (zlib, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("zlib", () => require("zlib"));

module.exports = mod;
}),
"[externals]/events [external] (events, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("events", () => require("events"));

module.exports = mod;
}),
"[project]/frontend/lib/api.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "attendanceAPI",
    ()=>attendanceAPI,
    "authAPI",
    ()=>authAPI,
    "classAPI",
    ()=>classAPI,
    "default",
    ()=>__TURBOPACK__default__export__,
    "donorAPI",
    ()=>donorAPI,
    "employeeAPI",
    ()=>employeeAPI,
    "examAPI",
    ()=>examAPI,
    "examRoutineAPI",
    ()=>examRoutineAPI,
    "madrasaAPI",
    ()=>madrasaAPI,
    "smsAPI",
    ()=>smsAPI,
    "smsTemplateAPI",
    ()=>smsTemplateAPI,
    "smsTemplateCategoryAPI",
    ()=>smsTemplateCategoryAPI,
    "studentAPI",
    ()=>studentAPI,
    "studentRemarksAPI",
    ()=>studentRemarksAPI,
    "subjectAPI",
    ()=>subjectAPI,
    "subscriptionAPI",
    ()=>subscriptionAPI,
    "teacherAPI",
    ()=>teacherAPI,
    "teacherLeavesAPI",
    ()=>teacherLeavesAPI,
    "userAPI",
    ()=>userAPI
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/axios/lib/axios.js [app-ssr] (ecmascript)");
;
const API_URL = ("TURBOPACK compile-time value", "http://localhost:8000/api") || 'http://localhost:8000/api';
console.log('API_URL:', API_URL); // Debug log
// Create axios instance
const api = __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});
// Request interceptor to add token
api.interceptors.request.use((config)=>{
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error)=>{
    return Promise.reject(error);
});
// Response interceptor to handle errors
api.interceptors.response.use((response)=>response, (error)=>{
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
});
const __TURBOPACK__default__export__ = api;
const authAPI = {
    login: (email, password)=>api.post('/auth/login', {
            email,
            password
        }),
    register: (data)=>api.post('/auth/register', data),
    changePassword: (currentPassword, newPassword)=>api.post('/auth/change-password', {
            currentPassword,
            newPassword
        }),
    getProfile: ()=>api.get('/auth/profile')
};
const madrasaAPI = {
    getAll: ()=>api.get('/madrasas'),
    getById: (id)=>api.get(`/madrasas/${id}`),
    getDashboard: (id)=>api.get(`/madrasas/${id}/dashboard`),
    search: (query)=>api.get(`/madrasas/search?q=${query}`),
    getStats: ()=>api.get('/madrasas/stats'),
    create: (data)=>api.post('/madrasas', data),
    update: (id, data)=>api.put(`/madrasas/${id}`, data),
    updateSubscription: (id, data)=>api.put(`/madrasas/${id}/subscription`, data),
    updateSubscriptionDates: (id, data)=>api.put(`/madrasas/${id}/subscription/dates`, data),
    getSubscriptionStatus: (id)=>api.get(`/madrasas/${id}/subscription/status`),
    extendSubscription: (id, extensionDays)=>api.post(`/madrasas/${id}/subscription/extend`, {
            extension_days: extensionDays
        }),
    getExpiringSubscriptions: (days = 7)=>api.get(`/madrasas/subscriptions/expiring?days=${days}`),
    getExpiredSubscriptions: ()=>api.get('/madrasas/subscriptions/expired'),
    delete: (id)=>api.delete(`/madrasas/${id}`),
    getUsersByRole: (id, role)=>api.get(`/madrasas/${id}/users/${role}`),
    getClasses: (id)=>api.get(`/madrasas/${id}/classes`)
};
const classAPI = {
    getAll: ()=>api.get('/classes'),
    getById: (id)=>api.get(`/classes/${id}`),
    getStudents: (id)=>api.get(`/classes/${id}/students`),
    getStats: ()=>api.get('/classes/stats'),
    search: (query)=>api.get(`/classes/search?q=${query}`),
    create: (data)=>api.post('/classes', data),
    update: (id, data)=>api.put(`/classes/${id}`, data),
    delete: (id)=>api.delete(`/classes/${id}`),
    activate: (id)=>api.put(`/classes/${id}/activate`),
    assignTeacher: (id, teacherId)=>api.put(`/classes/${id}/assign-teacher`, {
            teacher_id: teacherId
        })
};
const subjectAPI = {
    getAll: ()=>api.get('/subjects'),
    getByClass: (classId)=>api.get(`/subjects/class/${classId}`),
    getById: (id)=>api.get(`/subjects/${id}`),
    getStats: ()=>api.get('/subjects/stats'),
    getClassStats: (classId)=>api.get(`/subjects/stats/class/${classId}`),
    search: (query)=>api.get(`/subjects/search?q=${query}`),
    create: (data)=>api.post('/subjects', data),
    update: (id, data)=>api.put(`/subjects/${id}`, data),
    delete: (id)=>api.delete(`/subjects/${id}`),
    activate: (id)=>api.put(`/subjects/${id}/activate`),
    assignTeacher: (id, teacherId)=>api.put(`/subjects/${id}/assign-teacher`, {
            teacher_id: teacherId
        })
};
const userAPI = {
    getAll: ()=>api.get('/users'),
    getById: (id)=>api.get(`/users/${id}`),
    create: (data)=>api.post('/users', data),
    update: (id, data)=>api.put(`/users/${id}`, data),
    delete: (id)=>api.delete(`/users/${id}`)
};
const subscriptionAPI = {
    getExpired: ()=>api.get('/subscriptions/expired'),
    getExpiring: (days = 7)=>api.get(`/subscriptions/expiring?days=${days}`),
    getExpiredUsers: ()=>api.get('/subscriptions/expired/users'),
    extendSubscription: (madrasaId, extensionDays)=>api.post(`/subscriptions/extend/${madrasaId}`, {
            extension_days: extensionDays
        }),
    getStatus: (madrasaId)=>api.get(`/subscriptions/status/${madrasaId}`),
    updateSubscription: (madrasaId, data)=>api.put(`/subscriptions/${madrasaId}`, data),
    getAnalytics: ()=>api.get('/subscriptions/analytics')
};
const teacherAPI = {
    getAll: ()=>api.get('/teachers'),
    getById: (id)=>api.get(`/teachers/${id}`),
    create: (data)=>api.post('/teachers', data, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        }),
    update: (id, data)=>api.put(`/teachers/${id}`, data, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        }),
    delete: (id)=>api.delete(`/teachers/${id}`),
    getByMadrasa: (madrasaId)=>api.get(`/teachers/madrasa/${madrasaId}`),
    getStats: (madrasaId)=>api.get(`/teachers/stats/${madrasaId}`),
    uploadProfilePicture: (id, file)=>{
        const formData = new FormData();
        formData.append('profile_picture', file);
        return api.post(`/teachers/${id}/upload-profile`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
    },
    getProfilePicture: (id)=>api.get(`/teachers/${id}/profile-picture`)
};
const studentAPI = {
    getAll: (params)=>{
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
    getById: (id)=>api.get(`/students/${id}`),
    getStats: (madrasaId)=>{
        const params = new URLSearchParams();
        if (madrasaId) params.append('madrasa_id', madrasaId.toString());
        return api.get(`/students/stats?${params.toString()}`);
    },
    getEnrollments: (id)=>api.get(`/students/${id}/enrollments`),
    create: (data)=>api.post('/students', data),
    update: (id, data)=>api.put(`/students/${id}`, data),
    delete: (id)=>api.delete(`/students/${id}`),
    activate: (id)=>api.patch(`/students/${id}/activate`),
    deactivate: (id)=>api.patch(`/students/${id}/deactivate`),
    enroll: (id, classId)=>api.post(`/students/${id}/enroll`, {
            class_id: classId
        }),
    getByClass: (classId)=>api.get(`/students/class/${classId}`),
    uploadProfilePicture: (id, file)=>{
        const formData = new FormData();
        formData.append('profile_picture', file);
        return api.post(`/students/${id}/upload-profile`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
    }
};
const employeeAPI = {
    getAll: (params)=>{
        const queryParams = new URLSearchParams();
        if (params?.search) queryParams.append('search', params.search);
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        return api.get(`/employees?${queryParams.toString()}`);
    },
    getById: (id)=>api.get(`/employees/${id}`),
    create: (data)=>api.post('/employees', data),
    update: (id, data)=>api.put(`/employees/${id}`, data),
    delete: (id)=>api.delete(`/employees/${id}`)
};
const smsTemplateAPI = {
    getAll: (params)=>{
        const queryParams = new URLSearchParams();
        if (params?.category) queryParams.append('category', params.category);
        if (params?.search) queryParams.append('search', params.search);
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        return api.get(`/sms-templates?${queryParams.toString()}`);
    },
    getById: (id)=>api.get(`/sms-templates/${id}`),
    getCategories: ()=>api.get('/sms-templates/categories'),
    create: (data)=>api.post('/sms-templates', data),
    update: (id, data)=>api.put(`/sms-templates/${id}`, data),
    delete: (id)=>api.delete(`/sms-templates/${id}`),
    duplicate: (id, name)=>api.post(`/sms-templates/${id}/duplicate`, {
            name
        })
};
const smsTemplateCategoryAPI = {
    getAll: ()=>api.get('/sms-template-categories'),
    getById: (id)=>api.get(`/sms-template-categories/${id}`),
    create: (data)=>api.post('/sms-template-categories', data),
    update: (id, data)=>api.put(`/sms-template-categories/${id}`, data),
    delete: (id)=>api.delete(`/sms-template-categories/${id}`),
    activate: (id)=>api.put(`/sms-template-categories/${id}/activate`),
    deactivate: (id)=>api.put(`/sms-template-categories/${id}/deactivate`)
};
const donorAPI = {
    getAll: (params)=>{
        const queryParams = new URLSearchParams();
        if (params?.madrasaId) queryParams.append('madrasa_id', params.madrasaId.toString());
        if (params?.search) queryParams.append('search', params.search);
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        return api.get(`/donors?${queryParams.toString()}`);
    },
    getById: (id)=>api.get(`/donors/${id}`),
    getStats: (madrasaId)=>{
        const queryParams = madrasaId ? `?madrasa_id=${madrasaId}` : '';
        return api.get(`/donors/stats${queryParams}`);
    },
    create: (data)=>api.post('/donors', data),
    update: (id, data)=>api.put(`/donors/${id}`, data),
    delete: (id)=>api.delete(`/donors/${id}`),
    activate: (id)=>api.patch(`/donors/${id}/activate`),
    deactivate: (id)=>api.patch(`/donors/${id}/deactivate`),
    // Donation History
    getDonations: (donorId, params)=>{
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        return api.get(`/donors/${donorId}/donations?${queryParams.toString()}`);
    },
    getDonationStats: (donorId)=>api.get(`/donors/${donorId}/donations/stats`),
    addDonation: (donorId, data)=>api.post(`/donors/${donorId}/donations`, data),
    updateDonation: (donationId, data)=>api.put(`/donors/donations/${donationId}`, data),
    deleteDonation: (donationId)=>api.delete(`/donors/donations/${donationId}`)
};
const smsAPI = {
    sendToDonors: (data)=>api.post('/sms/send-to-donors', data),
    sendToStudents: (data)=>api.post('/sms/send-to-students', data),
    sendCustom: (data)=>api.post('/sms/send-custom', data),
    getHistory: (params)=>{
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.recipient_type) queryParams.append('recipient_type', params.recipient_type);
        if (params?.status !== undefined) queryParams.append('status', params.status.toString());
        return api.get(`/sms/history?${queryParams.toString()}`);
    },
    getStats: ()=>api.get('/sms/stats')
};
const attendanceAPI = {
    take: (data)=>api.post('/attendance/take', data),
    view: (classId, month, year)=>api.get(`/attendance/view?class_id=${classId}&month=${month}&year=${year}`),
    getTodayByClass: (classId)=>api.get(`/attendance/class/${classId}/today`),
    getMyAttendance: (month, year)=>{
        const params = new URLSearchParams();
        if (month) params.append('month', month.toString());
        if (year) params.append('year', year.toString());
        return api.get(`/attendance/my-attendance?${params.toString()}`);
    }
};
const examAPI = {
    getAll: (params)=>{
        const queryParams = new URLSearchParams();
        if (params?.madrasa_id) queryParams.append('madrasa_id', params.madrasa_id.toString());
        return api.get(`/exams?${queryParams.toString()}`);
    },
    getById: (id)=>api.get(`/exams/${id}`),
    getStats: (madrasaId)=>{
        const queryParams = madrasaId ? `?madrasa_id=${madrasaId}` : '';
        return api.get(`/exams/stats/summary${queryParams}`);
    },
    create: (data)=>api.post('/exams', data),
    update: (id, data)=>api.put(`/exams/${id}`, data),
    delete: (id)=>api.delete(`/exams/${id}`),
    getAdmitCards: (id)=>api.get(`/exams/${id}/admit-cards`)
};
const examRoutineAPI = {
    get: (params)=>{
        const queryParams = new URLSearchParams();
        if (params.madrasa_id) queryParams.append('madrasa_id', params.madrasa_id.toString());
        if (params.class_id) queryParams.append('class_id', params.class_id.toString());
        if (params.exam_id) queryParams.append('exam_id', params.exam_id.toString());
        const queryString = queryParams.toString();
        return api.get(`/exam-routines${queryString ? `?${queryString}` : ''}`);
    },
    getById: (id)=>api.get(`/exam-routines/${id}`),
    save: (data)=>api.post('/exam-routines', data)
};
const teacherLeavesAPI = {
    getAll: (params)=>{
        const queryParams = new URLSearchParams();
        if (params?.status) queryParams.append('status', params.status);
        if (params?.teacher_id) queryParams.append('teacher_id', params.teacher_id.toString());
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        return api.get(`/teacher-leaves?${queryParams.toString()}`);
    },
    getById: (id)=>api.get(`/teacher-leaves/${id}`),
    create: (data)=>api.post('/teacher-leaves', data),
    update: (id, data)=>api.put(`/teacher-leaves/${id}`, data),
    cancel: (id)=>api.patch(`/teacher-leaves/${id}/cancel`),
    review: (id, data)=>api.patch(`/teacher-leaves/${id}/review`, data),
    getStats: ()=>api.get('/teacher-leaves/stats/summary')
};
const studentRemarksAPI = {
    getByStudent: (studentId)=>api.get(`/student-remarks/student/${studentId}`),
    getStats: (studentId)=>api.get(`/student-remarks/student/${studentId}/stats`),
    create: (data)=>api.post('/student-remarks', data),
    update: (id, data)=>api.put(`/student-remarks/${id}`, data),
    delete: (id)=>api.delete(`/student-remarks/${id}`)
};
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[project]/frontend/context/AuthContext.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AuthProvider",
    ()=>AuthProvider,
    "useAuth",
    ()=>useAuth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/navigation.js [app-ssr] (ecmascript)");
'use client';
;
;
;
;
const AuthContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createContext"])(undefined);
const AuthProvider = ({ children })=>{
    const [user, setUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [token, setToken] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRouter"])();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        // Check if user is logged in on mount
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        if (storedToken && storedUser) {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);
    const login = async (email, password)=>{
        try {
            console.log('Attempting login with:', {
                email,
                password
            });
            const response = await __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["authAPI"].login(email, password);
            console.log('Login response:', response.data);
            // Validate response structure
            if (!response.data || !response.data.data) {
                console.error('Invalid response structure:', response.data);
                throw new Error('সার্ভার থেকে ভুল response এসেছে।');
            }
            // Handle the correct API response structure
            const { data } = response.data;
            if (!data.token || !data.user) {
                console.error('Missing token or user in response:', data);
                throw new Error('লগইন তথ্য পাওয়া যায়নি।');
            }
            const { token, user } = data;
            console.log('Extracted token:', token);
            console.log('Extracted user:', user);
            // Only update state and redirect if we have valid token and user
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            setToken(token);
            setUser(user);
            // Small delay to ensure state is updated before redirect
            setTimeout(()=>{
                router.push('/dashboard');
            }, 100);
        } catch (error) {
            console.error('Login error caught:', error);
            // Clear any partial state that might have been set
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setToken(null);
            setUser(null);
            // Provide better error messages in Bengali
            let errorMessage = 'লগইন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।';
            // Type guard for axios error
            if (error && typeof error === 'object' && 'response' in error) {
                const axiosError = error;
                console.log('Error response:', axiosError.response?.data);
                if (axiosError.response) {
                    const status = axiosError.response.status;
                    const apiMessage = axiosError.response?.data?.message;
                    if (status === 401) {
                        errorMessage = 'ভুল ইমেইল বা পাসওয়ার্ড। অনুগ্রহ করে আবার চেষ্টা করুন।';
                    } else if (status === 404) {
                        errorMessage = 'এই ইমেইল দিয়ে কোন অ্যাকাউন্ট পাওয়া যায়নি।';
                    } else if (status === 500) {
                        errorMessage = 'সার্ভার এ সমস্যা হয়েছে। কিছুক্ষণ পর চেষ্টা করুন।';
                    } else if (apiMessage) {
                        errorMessage = apiMessage;
                    }
                } else if (axiosError.request) {
                    errorMessage = 'ইন্টারনেট সংযোগ সমস্যা। আপনার ইন্টারনেট চেক করুন।';
                }
            } else if (error instanceof Error) {
                // If it's already an Error we threw, use its message
                errorMessage = error.message;
            }
            throw new Error(errorMessage);
        }
    };
    const logout = ()=>{
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
        router.push('/login');
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(AuthContext.Provider, {
        value: {
            user,
            token,
            login,
            logout,
            loading
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/frontend/context/AuthContext.tsx",
        lineNumber: 123,
        columnNumber: 5
    }, ("TURBOPACK compile-time value", void 0));
};
const useAuth = ()=>{
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useContext"])(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
}),
"[project]/frontend/components/PWAInstallPrompt.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>PWAInstallPrompt
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f40$heroicons$2f$react$2f$24$2f$outline$2f$esm$2f$XMarkIcon$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__XMarkIcon$3e$__ = __turbopack_context__.i("[project]/frontend/node_modules/@heroicons/react/24/outline/esm/XMarkIcon.js [app-ssr] (ecmascript) <export default as XMarkIcon>");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f40$heroicons$2f$react$2f$24$2f$outline$2f$esm$2f$DevicePhoneMobileIcon$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__DevicePhoneMobileIcon$3e$__ = __turbopack_context__.i("[project]/frontend/node_modules/@heroicons/react/24/outline/esm/DevicePhoneMobileIcon.js [app-ssr] (ecmascript) <export default as DevicePhoneMobileIcon>");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f40$heroicons$2f$react$2f$24$2f$outline$2f$esm$2f$ComputerDesktopIcon$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ComputerDesktopIcon$3e$__ = __turbopack_context__.i("[project]/frontend/node_modules/@heroicons/react/24/outline/esm/ComputerDesktopIcon.js [app-ssr] (ecmascript) <export default as ComputerDesktopIcon>");
'use client';
;
;
;
function PWAInstallPrompt() {
    const [deferredPrompt, setDeferredPrompt] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [showInstallPrompt, setShowInstallPrompt] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isIOS, setIsIOS] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isStandalone, setIsStandalone] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        // Check if running on iOS
        const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
        setIsIOS(iOS);
        // Check if already installed (standalone mode)
        const standalone = window.matchMedia('(display-mode: standalone)').matches;
        setIsStandalone(standalone);
        // Listen for the beforeinstallprompt event
        const handleBeforeInstallPrompt = (e)=>{
            e.preventDefault();
            setDeferredPrompt(e);
            // Show install prompt after a delay (not immediately)
            setTimeout(()=>{
                setShowInstallPrompt(true);
            }, 3000);
        };
        // Listen for app installed event
        const handleAppInstalled = ()=>{
            setShowInstallPrompt(false);
            setDeferredPrompt(null);
        };
        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        window.addEventListener('appinstalled', handleAppInstalled);
        return ()=>{
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
            window.removeEventListener('appinstalled', handleAppInstalled);
        };
    }, []);
    const handleInstallClick = async ()=>{
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            console.log('User accepted the install prompt');
        } else {
            console.log('User dismissed the install prompt');
        }
        setDeferredPrompt(null);
        setShowInstallPrompt(false);
    };
    const handleDismiss = ()=>{
        setShowInstallPrompt(false);
        // Don't show again for this session
        sessionStorage.setItem('pwa-install-dismissed', 'true');
    };
    // Don't show if already installed or dismissed in this session
    if (isStandalone || !showInstallPrompt || sessionStorage.getItem('pwa-install-dismissed')) {
        return null;
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-4 md:max-w-sm",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex items-start justify-between",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-center space-x-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex-shrink-0",
                                    children: isIOS ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f40$heroicons$2f$react$2f$24$2f$outline$2f$esm$2f$DevicePhoneMobileIcon$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__DevicePhoneMobileIcon$3e$__["DevicePhoneMobileIcon"], {
                                        className: "h-8 w-8 text-blue-600"
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                                        lineNumber: 90,
                                        columnNumber: 17
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f40$heroicons$2f$react$2f$24$2f$outline$2f$esm$2f$ComputerDesktopIcon$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__ComputerDesktopIcon$3e$__["ComputerDesktopIcon"], {
                                        className: "h-8 w-8 text-blue-600"
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                                        lineNumber: 92,
                                        columnNumber: 17
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                                    lineNumber: 88,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex-1 min-w-0",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                            className: "text-sm font-medium text-gray-900 dark:text-white",
                                            children: "Install MadrasaMS"
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                                            lineNumber: 96,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs text-gray-500 dark:text-gray-400 mt-1",
                                            children: isIOS ? 'Add to home screen for quick access' : 'Install app for better experience'
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                                            lineNumber: 99,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                                    lineNumber: 95,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                            lineNumber: 87,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            onClick: handleDismiss,
                            className: "flex-shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f40$heroicons$2f$react$2f$24$2f$outline$2f$esm$2f$XMarkIcon$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__XMarkIcon$3e$__["XMarkIcon"], {
                                className: "h-5 w-5"
                            }, void 0, false, {
                                fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                                lineNumber: 111,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                            lineNumber: 107,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                    lineNumber: 86,
                    columnNumber: 9
                }, this),
                !isIOS && deferredPrompt && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mt-3 flex space-x-2",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            onClick: handleInstallClick,
                            className: "flex-1 bg-blue-600 text-white text-xs font-medium py-2 px-3 rounded-md hover:bg-blue-700 transition-colors",
                            children: "Install"
                        }, void 0, false, {
                            fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                            lineNumber: 117,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            onClick: handleDismiss,
                            className: "flex-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-medium py-2 px-3 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors",
                            children: "Later"
                        }, void 0, false, {
                            fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                            lineNumber: 123,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                    lineNumber: 116,
                    columnNumber: 11
                }, this),
                isIOS && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mt-3",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "text-xs text-gray-500 dark:text-gray-400 mb-2",
                            children: "To install this app on your iOS device:"
                        }, void 0, false, {
                            fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                            lineNumber: 134,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ol", {
                            className: "text-xs text-gray-600 dark:text-gray-300 space-y-1",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                    children: "1. Tap the share button"
                                }, void 0, false, {
                                    fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                                    lineNumber: 138,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                    children: '2. Scroll down and tap "Add to Home Screen"'
                                }, void 0, false, {
                                    fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                                    lineNumber: 139,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                    children: '3. Tap "Add" to confirm'
                                }, void 0, false, {
                                    fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                                    lineNumber: 140,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                            lineNumber: 137,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                    lineNumber: 133,
                    columnNumber: 11
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
            lineNumber: 85,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
        lineNumber: 84,
        columnNumber: 5
    }, this);
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__5ffe4813._.js.map