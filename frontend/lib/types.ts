export interface User {
  id: number;
  name: string;
  email: string;
  role: 'super_admin' | 'madrasa_principal' | 'teacher' | 'student' | 'employee';
  madrasa_id?: number;
  phone?: string;
  age?: number;
  profile_picture?: string;
  is_active: boolean;
  has_edit_permission?: boolean;
  father_name?: string;
  mother_name?: string;
  village?: string;
  union?: string;
  upozilla?: string;
  district?: string;
  gender?: 'male' | 'female' | 'other';
  created_at: string;
  updated_at: string;
  madrasa?: {
    id: number;
    name: string;
    address: string;
  };
}

export interface Madrasa {
  id: number;
  name: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  principal_name: string;
  slug?: string;
  custom_domain?: string;
  domain_verified?: boolean;
  is_active: boolean;
  subscription_plan: 'basic' | 'premium' | 'enterprise';
  subscription_expires_at?: string;
  subscription_start_date?: string;
  subscription_end_date?: string;
  sms_balance: number;
  created_at: string;
  updated_at: string;
}

export interface Class {
  id: number;
  name: string;
  description?: string;
  teacher_id?: number;
  teacher_name?: string;
  teacher_email?: string;
  madrasa_id: number;
  madrasa_name?: string;
  start_date?: string;
  end_date?: string;
  is_past_class: boolean;
  enrolled_students?: number;
  total_subjects?: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Subject {
  id: number;
  name: string;
  description?: string;
  class_id: number;
  class_name?: string;
  class?: {
    id: number;
    name: string;
  };
  teacher_id?: number;
  teacher_name?: string;
  teacher_email?: string;
  madrasa_id: number;
  madrasa_name?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  total_students?: number;
  total_teachers?: number;
  total_classes?: number;
  total_subjects?: number;
  total_users?: number;
  total_donors?: number;
  total_donations?: number;
  active_students?: number;
  active_teachers?: number;
  active_classes?: number;
  active_subjects?: number;
}

export interface Student {
  id: number;
  name: string;
  email: string;
  phone?: string;
  age?: number;
  gender?: 'male' | 'female' | 'other';
  madrasa_id: number;
  madrasa_name?: string;
  profile_picture?: string;
  father_name?: string;
  mother_name?: string;
  village?: string;
  union?: string;
  upozilla?: string;
  district?: string;
  birth_certificate_number?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  madrasa?: {
    id: number;
    name: string;
    address: string;
  };
  enrollments?: StudentEnrollment[];
}

export interface StudentEnrollment {
  id: number;
  student_id: number;
  class_id: number;
  class_name?: string;
  enrolled_at: string;
  is_active: boolean;
  class?: {
    id: number;
    name: string;
    description?: string;
  };
}

export interface StudentStats {
  total_students: number;
  active_students: number;
  inactive_students: number;
  male_students: number;
  female_students: number;
  students_by_age_group: { [key: string]: number };
  students_by_district: { [key: string]: number };
}

export interface SMSTemplate {
  id: number;
  name: string;
  content: string;
  category?: string;
  madrasa_id: number;
  created_by: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  creator?: {
    id: number;
    name: string;
    email: string;
  };
}

export interface SMSTemplatePagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface SMSTemplateResponse {
  success: boolean;
  data: SMSTemplate[];
  pagination: SMSTemplatePagination;
}

export interface SMSTemplateCategory {
  id: number;
  name: string;
  description?: string;
  madrasa_id: number;
  created_by: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  creator?: {
    id: number;
    name: string;
    email: string;
  };
  madrasa?: {
    id: number;
    name: string;
  };
  templates?: SMSTemplate[];
  _count?: {
    templates: number;
  };
}

export interface Donor {
  id: number;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  donation_amount: number;
  donation_date?: string;
  notes?: string;
  madrasa_id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  madrasa?: {
    id: number;
    name: string;
  };
}

export interface DonorStats {
  total_donors: number;
  total_donations: number;
  average_donation: number;
}

export interface DonationHistory {
  id: number;
  donor_id: number;
  amount: number;
  donation_date: string;
  payment_method?: string;
  receipt_number?: string;
  notes?: string;
  created_by?: number;
  created_at: string;
  updated_at: string;
  donor?: {
    id: number;
    name: string;
  };
}

export interface DonorDonationStats {
  total_donations: number;
  total_amount: number;
  average_amount: number;
  last_donation_date?: string;
  last_donation_amount: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  count?: number;
}

