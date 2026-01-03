(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/frontend/lib/api.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/frontend/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/axios/lib/axios.js [app-client] (ecmascript)");
;
const API_URL = ("TURBOPACK compile-time value", "http://localhost:8000/api") || 'http://localhost:8000/api';
console.log('API_URL:', API_URL); // Debug log
// Create axios instance
const api = __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});
// Request interceptor to add token
api.interceptors.request.use((config)=>{
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = "Bearer ".concat(token);
    }
    return config;
}, (error)=>{
    return Promise.reject(error);
});
// Response interceptor to handle errors
api.interceptors.response.use((response)=>response, (error)=>{
    var _error_response;
    if (((_error_response = error.response) === null || _error_response === void 0 ? void 0 : _error_response.status) === 401) {
        var _error_config_url, _error_config;
        const errorData = error.response.data;
        // Skip auto-redirect for login endpoint - let the component handle it
        const isLoginRequest = (_error_config = error.config) === null || _error_config === void 0 ? void 0 : (_error_config_url = _error_config.url) === null || _error_config_url === void 0 ? void 0 : _error_config_url.includes('/auth/login');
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
    getById: (id)=>api.get("/madrasas/".concat(id)),
    getDashboard: (id)=>api.get("/madrasas/".concat(id, "/dashboard")),
    search: (query)=>api.get("/madrasas/search?q=".concat(query)),
    getStats: ()=>api.get('/madrasas/stats'),
    create: (data)=>api.post('/madrasas', data),
    update: (id, data)=>api.put("/madrasas/".concat(id), data),
    updateSubscription: (id, data)=>api.put("/madrasas/".concat(id, "/subscription"), data),
    updateSubscriptionDates: (id, data)=>api.put("/madrasas/".concat(id, "/subscription/dates"), data),
    getSubscriptionStatus: (id)=>api.get("/madrasas/".concat(id, "/subscription/status")),
    extendSubscription: (id, extensionDays)=>api.post("/madrasas/".concat(id, "/subscription/extend"), {
            extension_days: extensionDays
        }),
    getExpiringSubscriptions: function() {
        let days = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : 7;
        return api.get("/madrasas/subscriptions/expiring?days=".concat(days));
    },
    getExpiredSubscriptions: ()=>api.get('/madrasas/subscriptions/expired'),
    delete: (id)=>api.delete("/madrasas/".concat(id)),
    getUsersByRole: (id, role)=>api.get("/madrasas/".concat(id, "/users/").concat(role)),
    getClasses: (id)=>api.get("/madrasas/".concat(id, "/classes"))
};
const classAPI = {
    getAll: ()=>api.get('/classes'),
    getById: (id)=>api.get("/classes/".concat(id)),
    getStudents: (id)=>api.get("/classes/".concat(id, "/students")),
    getStats: ()=>api.get('/classes/stats'),
    search: (query)=>api.get("/classes/search?q=".concat(query)),
    create: (data)=>api.post('/classes', data),
    update: (id, data)=>api.put("/classes/".concat(id), data),
    delete: (id)=>api.delete("/classes/".concat(id)),
    activate: (id)=>api.put("/classes/".concat(id, "/activate")),
    assignTeacher: (id, teacherId)=>api.put("/classes/".concat(id, "/assign-teacher"), {
            teacher_id: teacherId
        })
};
const subjectAPI = {
    getAll: ()=>api.get('/subjects'),
    getByClass: (classId)=>api.get("/subjects/class/".concat(classId)),
    getById: (id)=>api.get("/subjects/".concat(id)),
    getStats: ()=>api.get('/subjects/stats'),
    getClassStats: (classId)=>api.get("/subjects/stats/class/".concat(classId)),
    search: (query)=>api.get("/subjects/search?q=".concat(query)),
    create: (data)=>api.post('/subjects', data),
    update: (id, data)=>api.put("/subjects/".concat(id), data),
    delete: (id)=>api.delete("/subjects/".concat(id)),
    activate: (id)=>api.put("/subjects/".concat(id, "/activate")),
    assignTeacher: (id, teacherId)=>api.put("/subjects/".concat(id, "/assign-teacher"), {
            teacher_id: teacherId
        })
};
const userAPI = {
    getAll: ()=>api.get('/users'),
    getById: (id)=>api.get("/users/".concat(id)),
    create: (data)=>api.post('/users', data),
    update: (id, data)=>api.put("/users/".concat(id), data),
    delete: (id)=>api.delete("/users/".concat(id))
};
const subscriptionAPI = {
    getExpired: ()=>api.get('/subscriptions/expired'),
    getExpiring: function() {
        let days = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : 7;
        return api.get("/subscriptions/expiring?days=".concat(days));
    },
    getExpiredUsers: ()=>api.get('/subscriptions/expired/users'),
    extendSubscription: (madrasaId, extensionDays)=>api.post("/subscriptions/extend/".concat(madrasaId), {
            extension_days: extensionDays
        }),
    getStatus: (madrasaId)=>api.get("/subscriptions/status/".concat(madrasaId)),
    updateSubscription: (madrasaId, data)=>api.put("/subscriptions/".concat(madrasaId), data),
    getAnalytics: ()=>api.get('/subscriptions/analytics')
};
const teacherAPI = {
    getAll: ()=>api.get('/teachers'),
    getById: (id)=>api.get("/teachers/".concat(id)),
    create: (data)=>api.post('/teachers', data, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        }),
    update: (id, data)=>api.put("/teachers/".concat(id), data, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        }),
    delete: (id)=>api.delete("/teachers/".concat(id)),
    getByMadrasa: (madrasaId)=>api.get("/teachers/madrasa/".concat(madrasaId)),
    getStats: (madrasaId)=>api.get("/teachers/stats/".concat(madrasaId)),
    uploadProfilePicture: (id, file)=>{
        const formData = new FormData();
        formData.append('profile_picture', file);
        return api.post("/teachers/".concat(id, "/upload-profile"), formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
    },
    getProfilePicture: (id)=>api.get("/teachers/".concat(id, "/profile-picture"))
};
const studentAPI = {
    getAll: (params)=>{
        const queryParams = new URLSearchParams();
        if (params === null || params === void 0 ? void 0 : params.madrasaId) queryParams.append('madrasa_id', params.madrasaId.toString());
        if (params === null || params === void 0 ? void 0 : params.search) queryParams.append('search', params.search);
        if (params === null || params === void 0 ? void 0 : params.classId) queryParams.append('class_id', params.classId.toString());
        if (params === null || params === void 0 ? void 0 : params.page) queryParams.append('page', params.page.toString());
        if (params === null || params === void 0 ? void 0 : params.limit) queryParams.append('limit', params.limit.toString());
        if (params === null || params === void 0 ? void 0 : params.gender) queryParams.append('gender', params.gender);
        if (params === null || params === void 0 ? void 0 : params.district) queryParams.append('district', params.district);
        return api.get("/students?".concat(queryParams.toString()));
    },
    getById: (id)=>api.get("/students/".concat(id)),
    getStats: (madrasaId)=>{
        const params = new URLSearchParams();
        if (madrasaId) params.append('madrasa_id', madrasaId.toString());
        return api.get("/students/stats?".concat(params.toString()));
    },
    getEnrollments: (id)=>api.get("/students/".concat(id, "/enrollments")),
    create: (data)=>api.post('/students', data),
    update: (id, data)=>api.put("/students/".concat(id), data),
    delete: (id)=>api.delete("/students/".concat(id)),
    activate: (id)=>api.patch("/students/".concat(id, "/activate")),
    deactivate: (id)=>api.patch("/students/".concat(id, "/deactivate")),
    enroll: (id, classId)=>api.post("/students/".concat(id, "/enroll"), {
            class_id: classId
        }),
    getByClass: (classId)=>api.get("/students/class/".concat(classId)),
    uploadProfilePicture: (id, file)=>{
        const formData = new FormData();
        formData.append('profile_picture', file);
        return api.post("/students/".concat(id, "/upload-profile"), formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
    }
};
const employeeAPI = {
    getAll: (params)=>{
        const queryParams = new URLSearchParams();
        if (params === null || params === void 0 ? void 0 : params.search) queryParams.append('search', params.search);
        if (params === null || params === void 0 ? void 0 : params.page) queryParams.append('page', params.page.toString());
        if (params === null || params === void 0 ? void 0 : params.limit) queryParams.append('limit', params.limit.toString());
        return api.get("/employees?".concat(queryParams.toString()));
    },
    getById: (id)=>api.get("/employees/".concat(id)),
    create: (data)=>api.post('/employees', data),
    update: (id, data)=>api.put("/employees/".concat(id), data),
    delete: (id)=>api.delete("/employees/".concat(id))
};
const smsTemplateAPI = {
    getAll: (params)=>{
        const queryParams = new URLSearchParams();
        if (params === null || params === void 0 ? void 0 : params.category) queryParams.append('category', params.category);
        if (params === null || params === void 0 ? void 0 : params.search) queryParams.append('search', params.search);
        if (params === null || params === void 0 ? void 0 : params.page) queryParams.append('page', params.page.toString());
        if (params === null || params === void 0 ? void 0 : params.limit) queryParams.append('limit', params.limit.toString());
        return api.get("/sms-templates?".concat(queryParams.toString()));
    },
    getById: (id)=>api.get("/sms-templates/".concat(id)),
    getCategories: ()=>api.get('/sms-templates/categories'),
    create: (data)=>api.post('/sms-templates', data),
    update: (id, data)=>api.put("/sms-templates/".concat(id), data),
    delete: (id)=>api.delete("/sms-templates/".concat(id)),
    duplicate: (id, name)=>api.post("/sms-templates/".concat(id, "/duplicate"), {
            name
        })
};
const smsTemplateCategoryAPI = {
    getAll: ()=>api.get('/sms-template-categories'),
    getById: (id)=>api.get("/sms-template-categories/".concat(id)),
    create: (data)=>api.post('/sms-template-categories', data),
    update: (id, data)=>api.put("/sms-template-categories/".concat(id), data),
    delete: (id)=>api.delete("/sms-template-categories/".concat(id)),
    activate: (id)=>api.put("/sms-template-categories/".concat(id, "/activate")),
    deactivate: (id)=>api.put("/sms-template-categories/".concat(id, "/deactivate"))
};
const donorAPI = {
    getAll: (params)=>{
        const queryParams = new URLSearchParams();
        if (params === null || params === void 0 ? void 0 : params.madrasaId) queryParams.append('madrasa_id', params.madrasaId.toString());
        if (params === null || params === void 0 ? void 0 : params.search) queryParams.append('search', params.search);
        if (params === null || params === void 0 ? void 0 : params.page) queryParams.append('page', params.page.toString());
        if (params === null || params === void 0 ? void 0 : params.limit) queryParams.append('limit', params.limit.toString());
        return api.get("/donors?".concat(queryParams.toString()));
    },
    getById: (id)=>api.get("/donors/".concat(id)),
    getStats: (madrasaId)=>{
        const queryParams = madrasaId ? "?madrasa_id=".concat(madrasaId) : '';
        return api.get("/donors/stats".concat(queryParams));
    },
    create: (data)=>api.post('/donors', data),
    update: (id, data)=>api.put("/donors/".concat(id), data),
    delete: (id)=>api.delete("/donors/".concat(id)),
    activate: (id)=>api.patch("/donors/".concat(id, "/activate")),
    deactivate: (id)=>api.patch("/donors/".concat(id, "/deactivate")),
    // Donation History
    getDonations: (donorId, params)=>{
        const queryParams = new URLSearchParams();
        if (params === null || params === void 0 ? void 0 : params.page) queryParams.append('page', params.page.toString());
        if (params === null || params === void 0 ? void 0 : params.limit) queryParams.append('limit', params.limit.toString());
        return api.get("/donors/".concat(donorId, "/donations?").concat(queryParams.toString()));
    },
    getDonationStats: (donorId)=>api.get("/donors/".concat(donorId, "/donations/stats")),
    addDonation: (donorId, data)=>api.post("/donors/".concat(donorId, "/donations"), data),
    updateDonation: (donationId, data)=>api.put("/donors/donations/".concat(donationId), data),
    deleteDonation: (donationId)=>api.delete("/donors/donations/".concat(donationId))
};
const smsAPI = {
    sendToDonors: (data)=>api.post('/sms/send-to-donors', data),
    sendToStudents: (data)=>api.post('/sms/send-to-students', data),
    sendCustom: (data)=>api.post('/sms/send-custom', data),
    getHistory: (params)=>{
        const queryParams = new URLSearchParams();
        if (params === null || params === void 0 ? void 0 : params.page) queryParams.append('page', params.page.toString());
        if (params === null || params === void 0 ? void 0 : params.limit) queryParams.append('limit', params.limit.toString());
        if (params === null || params === void 0 ? void 0 : params.recipient_type) queryParams.append('recipient_type', params.recipient_type);
        if ((params === null || params === void 0 ? void 0 : params.status) !== undefined) queryParams.append('status', params.status.toString());
        return api.get("/sms/history?".concat(queryParams.toString()));
    },
    getStats: ()=>api.get('/sms/stats')
};
const attendanceAPI = {
    take: (data)=>api.post('/attendance/take', data),
    view: (classId, month, year)=>api.get("/attendance/view?class_id=".concat(classId, "&month=").concat(month, "&year=").concat(year)),
    getTodayByClass: (classId)=>api.get("/attendance/class/".concat(classId, "/today")),
    getMyAttendance: (month, year)=>{
        const params = new URLSearchParams();
        if (month) params.append('month', month.toString());
        if (year) params.append('year', year.toString());
        return api.get("/attendance/my-attendance?".concat(params.toString()));
    }
};
const examAPI = {
    getAll: (params)=>{
        const queryParams = new URLSearchParams();
        if (params === null || params === void 0 ? void 0 : params.madrasa_id) queryParams.append('madrasa_id', params.madrasa_id.toString());
        return api.get("/exams?".concat(queryParams.toString()));
    },
    getById: (id)=>api.get("/exams/".concat(id)),
    getStats: (madrasaId)=>{
        const queryParams = madrasaId ? "?madrasa_id=".concat(madrasaId) : '';
        return api.get("/exams/stats/summary".concat(queryParams));
    },
    create: (data)=>api.post('/exams', data),
    update: (id, data)=>api.put("/exams/".concat(id), data),
    delete: (id)=>api.delete("/exams/".concat(id)),
    getAdmitCards: (id)=>api.get("/exams/".concat(id, "/admit-cards"))
};
const examRoutineAPI = {
    get: (params)=>{
        const queryParams = new URLSearchParams();
        if (params.madrasa_id) queryParams.append('madrasa_id', params.madrasa_id.toString());
        if (params.class_id) queryParams.append('class_id', params.class_id.toString());
        if (params.exam_id) queryParams.append('exam_id', params.exam_id.toString());
        const queryString = queryParams.toString();
        return api.get("/exam-routines".concat(queryString ? "?".concat(queryString) : ''));
    },
    getById: (id)=>api.get("/exam-routines/".concat(id)),
    save: (data)=>api.post('/exam-routines', data)
};
const teacherLeavesAPI = {
    getAll: (params)=>{
        const queryParams = new URLSearchParams();
        if (params === null || params === void 0 ? void 0 : params.status) queryParams.append('status', params.status);
        if (params === null || params === void 0 ? void 0 : params.teacher_id) queryParams.append('teacher_id', params.teacher_id.toString());
        if (params === null || params === void 0 ? void 0 : params.page) queryParams.append('page', params.page.toString());
        if (params === null || params === void 0 ? void 0 : params.limit) queryParams.append('limit', params.limit.toString());
        return api.get("/teacher-leaves?".concat(queryParams.toString()));
    },
    getById: (id)=>api.get("/teacher-leaves/".concat(id)),
    create: (data)=>api.post('/teacher-leaves', data),
    update: (id, data)=>api.put("/teacher-leaves/".concat(id), data),
    cancel: (id)=>api.patch("/teacher-leaves/".concat(id, "/cancel")),
    review: (id, data)=>api.patch("/teacher-leaves/".concat(id, "/review"), data),
    getStats: ()=>api.get('/teacher-leaves/stats/summary')
};
const studentRemarksAPI = {
    getByStudent: (studentId)=>api.get("/student-remarks/student/".concat(studentId)),
    getStats: (studentId)=>api.get("/student-remarks/student/".concat(studentId, "/stats")),
    create: (data)=>api.post('/student-remarks', data),
    update: (id, data)=>api.put("/student-remarks/".concat(id), data),
    delete: (id)=>api.delete("/student-remarks/".concat(id))
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/frontend/context/AuthContext.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AuthProvider",
    ()=>AuthProvider,
    "useAuth",
    ()=>useAuth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/lib/api.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/navigation.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
;
const AuthContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(undefined);
const AuthProvider = (param)=>{
    let { children } = param;
    _s();
    const [user, setUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [token, setToken] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "AuthProvider.useEffect": ()=>{
            // Check if user is logged in on mount
            const storedToken = localStorage.getItem('token');
            const storedUser = localStorage.getItem('user');
            if (storedToken && storedUser) {
                setToken(storedToken);
                setUser(JSON.parse(storedUser));
            }
            setLoading(false);
        }
    }["AuthProvider.useEffect"], []);
    const login = async (email, password)=>{
        try {
            console.log('Attempting login with:', {
                email,
                password
            });
            const response = await __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["authAPI"].login(email, password);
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
                var _axiosError_response;
                const axiosError = error;
                console.log('Error response:', (_axiosError_response = axiosError.response) === null || _axiosError_response === void 0 ? void 0 : _axiosError_response.data);
                if (axiosError.response) {
                    var _axiosError_response_data, _axiosError_response1;
                    const status = axiosError.response.status;
                    const apiMessage = (_axiosError_response1 = axiosError.response) === null || _axiosError_response1 === void 0 ? void 0 : (_axiosError_response_data = _axiosError_response1.data) === null || _axiosError_response_data === void 0 ? void 0 : _axiosError_response_data.message;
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
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AuthContext.Provider, {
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
_s(AuthProvider, "PbNA1f39UoOYe1R45Fy24SktfoU=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
    ];
});
_c = AuthProvider;
const useAuth = ()=>{
    _s1();
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
_s1(useAuth, "b9L3QQ+jgeyIrH0NfHrJ8nn7VMU=");
var _c;
__turbopack_context__.k.register(_c, "AuthProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/frontend/components/PWAInstallPrompt.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>PWAInstallPrompt
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f40$heroicons$2f$react$2f$24$2f$outline$2f$esm$2f$XMarkIcon$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__XMarkIcon$3e$__ = __turbopack_context__.i("[project]/frontend/node_modules/@heroicons/react/24/outline/esm/XMarkIcon.js [app-client] (ecmascript) <export default as XMarkIcon>");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f40$heroicons$2f$react$2f$24$2f$outline$2f$esm$2f$DevicePhoneMobileIcon$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__DevicePhoneMobileIcon$3e$__ = __turbopack_context__.i("[project]/frontend/node_modules/@heroicons/react/24/outline/esm/DevicePhoneMobileIcon.js [app-client] (ecmascript) <export default as DevicePhoneMobileIcon>");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f40$heroicons$2f$react$2f$24$2f$outline$2f$esm$2f$ComputerDesktopIcon$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ComputerDesktopIcon$3e$__ = __turbopack_context__.i("[project]/frontend/node_modules/@heroicons/react/24/outline/esm/ComputerDesktopIcon.js [app-client] (ecmascript) <export default as ComputerDesktopIcon>");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
function PWAInstallPrompt() {
    _s();
    const [deferredPrompt, setDeferredPrompt] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [showInstallPrompt, setShowInstallPrompt] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isIOS, setIsIOS] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isStandalone, setIsStandalone] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "PWAInstallPrompt.useEffect": ()=>{
            // Check if running on iOS
            const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
            setIsIOS(iOS);
            // Check if already installed (standalone mode)
            const standalone = window.matchMedia('(display-mode: standalone)').matches;
            setIsStandalone(standalone);
            // Listen for the beforeinstallprompt event
            const handleBeforeInstallPrompt = {
                "PWAInstallPrompt.useEffect.handleBeforeInstallPrompt": (e)=>{
                    e.preventDefault();
                    setDeferredPrompt(e);
                    // Show install prompt after a delay (not immediately)
                    setTimeout({
                        "PWAInstallPrompt.useEffect.handleBeforeInstallPrompt": ()=>{
                            setShowInstallPrompt(true);
                        }
                    }["PWAInstallPrompt.useEffect.handleBeforeInstallPrompt"], 3000);
                }
            }["PWAInstallPrompt.useEffect.handleBeforeInstallPrompt"];
            // Listen for app installed event
            const handleAppInstalled = {
                "PWAInstallPrompt.useEffect.handleAppInstalled": ()=>{
                    setShowInstallPrompt(false);
                    setDeferredPrompt(null);
                }
            }["PWAInstallPrompt.useEffect.handleAppInstalled"];
            window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
            window.addEventListener('appinstalled', handleAppInstalled);
            return ({
                "PWAInstallPrompt.useEffect": ()=>{
                    window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
                    window.removeEventListener('appinstalled', handleAppInstalled);
                }
            })["PWAInstallPrompt.useEffect"];
        }
    }["PWAInstallPrompt.useEffect"], []);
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
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-4 md:max-w-sm",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex items-start justify-between",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-center space-x-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex-shrink-0",
                                    children: isIOS ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f40$heroicons$2f$react$2f$24$2f$outline$2f$esm$2f$DevicePhoneMobileIcon$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__DevicePhoneMobileIcon$3e$__["DevicePhoneMobileIcon"], {
                                        className: "h-8 w-8 text-blue-600"
                                    }, void 0, false, {
                                        fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                                        lineNumber: 90,
                                        columnNumber: 17
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f40$heroicons$2f$react$2f$24$2f$outline$2f$esm$2f$ComputerDesktopIcon$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ComputerDesktopIcon$3e$__["ComputerDesktopIcon"], {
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
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex-1 min-w-0",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                            className: "text-sm font-medium text-gray-900 dark:text-white",
                                            children: "Install MadrasaMS"
                                        }, void 0, false, {
                                            fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                                            lineNumber: 96,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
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
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            onClick: handleDismiss,
                            className: "flex-shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f40$heroicons$2f$react$2f$24$2f$outline$2f$esm$2f$XMarkIcon$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__XMarkIcon$3e$__["XMarkIcon"], {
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
                !isIOS && deferredPrompt && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mt-3 flex space-x-2",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            onClick: handleInstallClick,
                            className: "flex-1 bg-blue-600 text-white text-xs font-medium py-2 px-3 rounded-md hover:bg-blue-700 transition-colors",
                            children: "Install"
                        }, void 0, false, {
                            fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                            lineNumber: 117,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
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
                isIOS && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mt-3",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "text-xs text-gray-500 dark:text-gray-400 mb-2",
                            children: "To install this app on your iOS device:"
                        }, void 0, false, {
                            fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                            lineNumber: 134,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ol", {
                            className: "text-xs text-gray-600 dark:text-gray-300 space-y-1",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                    children: "1. Tap the share button"
                                }, void 0, false, {
                                    fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                                    lineNumber: 138,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                    children: '2. Scroll down and tap "Add to Home Screen"'
                                }, void 0, false, {
                                    fileName: "[project]/frontend/components/PWAInstallPrompt.tsx",
                                    lineNumber: 139,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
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
_s(PWAInstallPrompt, "Xb9z0mBZA96eAquoB4fSLgeHTSs=");
_c = PWAInstallPrompt;
var _c;
__turbopack_context__.k.register(_c, "PWAInstallPrompt");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=frontend_8ee1ae07._.js.map