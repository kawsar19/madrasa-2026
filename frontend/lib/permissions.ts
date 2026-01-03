import { User } from './types';

export type Permission = 
  | 'view_dashboard'
  | 'manage_madrasas'
  | 'manage_classes'
  | 'manage_subjects'
  | 'manage_teachers'
  | 'view_teachers'
  | 'manage_students'
  | 'manage_employees'
  | 'view_employees'
  | 'manage_subscriptions'
  | 'manage_sms_templates'
  | 'manage_donors'
  | 'manage_attendance'
  | 'view_attendance'
  | 'manage_exams'
  | 'view_exams'
  | 'manage_grade_settings'
  | 'manage_sms_balance'
  | 'view_sms_balance'
  | 'view_sms_history'
  | 'manage_income_expense'
  | 'view_income_expense'
  | 'manage_teacher_attendance'
  | 'view_teacher_attendance'
  | 'manage_teacher_leaves'
  | 'view_teacher_leaves'
  | 'approve_teacher_leaves'
  | 'print_student_id_cards'
  | 'print_notices'
  | 'manage_landing_page'
  | 'manage_faqs'
  | 'view_own_attendance'
  | 'edit_delete_classes'
  | 'edit_delete_subjects';

export interface RolePermissions {
  [key: string]: Permission[];
}

// Define permissions for each role
export const ROLE_PERMISSIONS: RolePermissions = {
  super_admin: [
    'view_dashboard',
    'manage_madrasas',
    'manage_subscriptions',
    'manage_sms_balance',
    'view_sms_balance',
    'edit_delete_classes',
    'edit_delete_subjects',
  ],
  madrasa_principal: [
    'view_dashboard',
    'manage_classes',
    'manage_subjects',
    'manage_teachers',
    'view_teachers',
    'manage_students',
    'manage_sms_templates',
    'manage_donors',
    'manage_attendance',
    'view_attendance',
    'manage_exams',
    'view_exams',
    'manage_grade_settings',
    'view_sms_balance',
    'view_sms_history',
    'manage_income_expense',
    'view_income_expense',
    'manage_teacher_attendance',
    'view_teacher_attendance',
    'approve_teacher_leaves',
    'view_teacher_leaves',
    'print_student_id_cards',
    'print_notices',
    'manage_landing_page',
    'manage_faqs',
    'manage_employees',
    'view_employees',
    'edit_delete_classes',
    'edit_delete_subjects',
  ],
  teacher: [
    'view_dashboard',
    'manage_classes',
    'manage_subjects',
    'manage_students',
    'view_teachers',
    'manage_attendance',
    'view_attendance',
    'manage_exams',
    'view_exams',
    'view_sms_balance',
    'view_sms_history',
    'view_income_expense',
    'view_teacher_attendance',
    'manage_teacher_leaves',
    'view_teacher_leaves',
    'print_student_id_cards',
  ],
  student: [
    'view_dashboard',
    'view_exams',
    'view_own_attendance',
  ],
  employee: [
    'view_dashboard',
    'manage_classes',
    'manage_subjects',
    'manage_students',
    'view_teachers',
    'view_income_expense',
    'print_student_id_cards',
  ],
};

// Navigation items with required permissions
export interface NavigationItem {
  name: string;
  href?: string;
  icon: string;
  permission: Permission;
  children?: NavigationItem[];
  isCategory?: boolean;
}

export const NAVIGATION_ITEMS: NavigationItem[] = [
  {
    name: 'ড্যাশবোর্ড',
    href: '/dashboard',
    icon: 'HomeIcon',
    permission: 'view_dashboard',
  },
  {
    name: 'মাদরাসা ব্যবস্থাপনা',
    href: '/dashboard/madrasas',
    icon: 'BuildingOfficeIcon',
    permission: 'manage_madrasas',
  },
  {
    name: 'শিক্ষা ব্যবস্থাপনা',
    icon: 'AcademicCapIcon',
    permission: 'manage_classes',
    isCategory: true,
    children: [
      {
        name: 'ক্লাস',
        href: '/dashboard/classes',
        icon: 'AcademicCapIcon',
        permission: 'manage_classes',
      },
      {
        name: 'বিষয়',
        href: '/dashboard/subjects',
        icon: 'BookOpenIcon',
        permission: 'manage_subjects',
      },
      {
        name: 'পরীক্ষা',
        href: '/dashboard/exams',
        icon: 'AcademicCapIcon',
        permission: 'manage_exams',
      },
      {
        name: 'পরীক্ষার নম্বর',
        href: '/dashboard/exam-marks',
        icon: 'ClipboardDocumentCheckIcon',
        permission: 'manage_exams',
      },
      {
        name: 'গ্রেড সেটিংস',
        href: '/dashboard/grade-settings',
        icon: 'AcademicCapIcon',
        permission: 'manage_grade_settings',
      },
    ],
  },
  {
    name: 'ব্যক্তি ব্যবস্থাপনা',
    icon: 'UserGroupIcon',
    permission: 'view_teachers',
    isCategory: true,
    children: [
      {
        name: 'শিক্ষক',
        href: '/dashboard/teachers',
        icon: 'UserGroupIcon',
        permission: 'view_teachers',
      },
      {
        name: 'শিক্ষার্থী',
        href: '/dashboard/students',
        icon: 'UserGroupIcon',
        permission: 'manage_students',
      },
      {
        name: 'কর্মচারী',
        href: '/dashboard/employees',
        icon: 'UserGroupIcon',
        permission: 'manage_employees',
      },
    ],
  },
  {
    name: 'উপস্থিতি ব্যবস্থাপনা',
    icon: 'ClipboardDocumentCheckIcon',
    permission: 'manage_attendance',
    isCategory: true,
    children: [
      {
        name: 'উপস্থিতি নিন',
        href: '/dashboard/attendance/take',
        icon: 'ClipboardDocumentCheckIcon',
        permission: 'manage_attendance',
      },
      {
        name: 'উপস্থিতি দেখুন',
        href: '/dashboard/attendance/view',
        icon: 'CalendarDaysIcon',
        permission: 'view_attendance',
      },
      {
        name: 'শিক্ষক উপস্থিতি',
        href: '/dashboard/teacher-attendance',
        icon: 'ClipboardDocumentCheckIcon',
        permission: 'view_teacher_attendance',
      },
      {
        name: 'আমার উপস্থিতি',
        href: '/dashboard/my-attendance',
        icon: 'CalendarDaysIcon',
        permission: 'view_own_attendance',
      },
    ],
  },
  {
    name: 'ছুটি ব্যবস্থাপনা',
    icon: 'CalendarDaysIcon',
    permission: 'manage_teacher_leaves',
    isCategory: true,
    children: [
      {
        name: 'ছুটির আবেদন',
        href: '/dashboard/teacher-leaves/request',
        icon: 'CalendarDaysIcon',
        permission: 'manage_teacher_leaves',
      },
      {
        name: 'ছুটির ইতিহাস',
        href: '/dashboard/teacher-leaves/history',
        icon: 'ClipboardDocumentCheckIcon',
        permission: 'view_teacher_leaves',
      },
      {
        name: 'ছুটি অনুমোদন',
        href: '/dashboard/teacher-leaves/approvals',
        icon: 'CheckCircleIcon',
        permission: 'approve_teacher_leaves',
      },
    ],
  },
  {
    name: 'এসএমএস ব্যবস্থাপনা',
    icon: 'ChatBubbleLeftRightIcon',
    permission: 'manage_sms_templates',
    isCategory: true,
    children: [
      {
        name: 'এসএমএস টেমপ্লেট',
        href: '/dashboard/sms-templates',
        icon: 'ChatBubbleLeftRightIcon',
        permission: 'manage_sms_templates',
      },
      {
        name: 'এসএমএস ক্যাটাগরি',
        href: '/dashboard/sms-template-categories',
        icon: 'TagIcon',
        permission: 'manage_sms_templates',
      },
      {
        name: 'SMS History',
        href: '/dashboard/sms-history',
        icon: 'ChatBubbleLeftRightIcon',
        permission: 'view_sms_history',
      },
    ],
  },
  {
    name: 'আর্থিক ব্যবস্থাপনা',
    icon: 'BanknotesIcon',
    permission: 'view_income_expense',
    isCategory: true,
    children: [
      {
        name: 'দাতা তালিকা',
        href: '/dashboard/donors',
        icon: 'BanknotesIcon',
        permission: 'manage_donors',
      },
      {
        name: 'আয়-ব্যয়',
        href: '/dashboard/income-expense',
        icon: 'ChartBarIcon',
        permission: 'view_income_expense',
      },
    ],
  },
  {
    name: 'ওয়েবসাইট ব্যবস্থাপনা',
    icon: 'GlobeAltIcon',
    permission: 'manage_landing_page',
    isCategory: true,
    children: [
      {
        name: 'Landing Page সেটিংস',
        href: '/dashboard/landing-page/settings',
        icon: 'GlobeAltIcon',
        permission: 'manage_landing_page',
      },
      {
        name: 'Gallery ব্যবস্থাপনা',
        href: '/dashboard/landing-page/gallery',
        icon: 'PhotoIcon',
        permission: 'manage_landing_page',
      },
      {
        name: 'ঘোষণা ব্যবস্থাপনা',
        href: '/dashboard/landing-page/announcements',
        icon: 'MegaphoneIcon',
        permission: 'manage_landing_page',
      },
      {
        name: 'FAQ ব্যবস্থাপনা',
        href: '/dashboard/faqs',
        icon: 'ChatBubbleLeftRightIcon',
        permission: 'manage_faqs',
      },
    ],
  },
  {
    name: 'প্রিন্ট ব্যবস্থাপনা',
    icon: 'IdentificationIcon',
    permission: 'print_student_id_cards',
    isCategory: true,
    children: [
      {
        name: 'আইডি কার্ড প্রিন্ট',
        href: '/dashboard/students/id-cards',
        icon: 'IdentificationIcon',
        permission: 'print_student_id_cards',
      },
      {
        name: 'নোটিশ প্রিন্ট',
        href: '/dashboard/print/notice',
        icon: 'DocumentTextIcon',
        permission: 'print_notices',
      },
    ],
  },
  {
    name: 'সাবস্ক্রিপশন',
    href: '/dashboard/subscriptions',
    icon: 'ChartBarIcon',
    permission: 'manage_subscriptions',
  },
];

// Check if user has specific permission
export function hasPermission(user: User | null, permission: Permission): boolean {
  if (!user) return false;
  
  const userPermissions = ROLE_PERMISSIONS[user.role] || [];
  return userPermissions.includes(permission);
}

// Get navigation items user can access
export function getAccessibleNavigation(user: User | null): NavigationItem[] {
  if (!user) return [];
  
  return NAVIGATION_ITEMS.filter(item => {
    if (!hasPermission(user, item.permission)) return false;
    
    // If item has children, filter them too
    if (item.children) {
      const accessibleChildren = item.children.filter(child => 
        hasPermission(user, child.permission)
      );
      return accessibleChildren.length > 0;
    }
    
    return true;
  }).map(item => {
    // Filter children for accessible items
    if (item.children) {
      return {
        ...item,
        children: item.children.filter(child => hasPermission(user, child.permission))
      };
    }
    return item;
  });
}

// Check if user can access a specific route
export function canAccessRoute(user: User | null, route: string): boolean {
  if (!user) return false;
  
  const item = NAVIGATION_ITEMS.find(nav => nav.href === route);
  if (!item) return false;
  
  return hasPermission(user, item.permission);
}

// Get user role display name
export function getRoleDisplayName(role: string): string {
  const roleNames: { [key: string]: string } = {
    super_admin: 'সুপার অ্যাডমিন',
    madrasa_principal: 'মাদরাসা অধ্যক্ষ',
    teacher: 'শিক্ষক',
    student: 'শিক্ষার্থী',
    employee: 'কর্মচারী',
  };
  
  return roleNames[role] || role;
}
