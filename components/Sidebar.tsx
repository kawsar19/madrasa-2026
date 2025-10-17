'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getAccessibleNavigation, getRoleDisplayName } from '@/lib/permissions';
import { madrasaAPI } from '@/lib/api';
import { useEffect, useState } from 'react';
import {
  HomeIcon,
  AcademicCapIcon,
  BookOpenIcon,
  UserGroupIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  BuildingOfficeIcon,
  ChartBarIcon,
  ChatBubbleLeftRightIcon,
  BanknotesIcon,
  ClipboardDocumentCheckIcon,
  CalendarDaysIcon,
  XMarkIcon,
  CheckCircleIcon,
  IdentificationIcon,
  GlobeAltIcon,
  PhotoIcon,
  MegaphoneIcon,
  TagIcon,
} from '@heroicons/react/24/outline';

interface SidebarProps {
  isMobileMenuOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ isMobileMenuOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [madrasaName, setMadrasaName] = useState<string>('মাদরাসা সিস্টেম');

  // Fetch madrasa name when user is available
  useEffect(() => {
    const fetchMadrasaName = async () => {
      if (user?.madrasa_id && user.role !== 'super_admin') {
        try {
          const response = await madrasaAPI.getById(user.madrasa_id);
          if (response.data?.data?.name) {
            setMadrasaName(response.data.data.name);
          }
        } catch (error) {
          console.error('Error fetching madrasa name:', error);
          // Keep default name if fetch fails
        }
      }
    };

    fetchMadrasaName();
  }, [user?.madrasa_id, user?.role]);

  // Get navigation items based on user role
  const accessibleNavigation = getAccessibleNavigation(user);

  // Icon mapping
  const iconMap: { [key: string]: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }> } = {
    HomeIcon,
    AcademicCapIcon,
    BookOpenIcon,
    UserGroupIcon,
    Cog6ToothIcon,
    BuildingOfficeIcon,
    ChartBarIcon,
    ChatBubbleLeftRightIcon,
    BanknotesIcon,
    ClipboardDocumentCheckIcon,
    CalendarDaysIcon,
    CheckCircleIcon,
    IdentificationIcon,
    GlobeAltIcon,
    PhotoIcon,
    MegaphoneIcon,
    TagIcon,
  };

  const handleLinkClick = () => {
    // Close mobile menu when a link is clicked
    if (onClose) {
      onClose();
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full w-64 bg-gradient-to-b from-indigo-800 to-indigo-900 text-white">
      {/* Logo & Close Button (Mobile) */}
      <div className="flex items-center justify-between h-16 px-4 bg-indigo-900/50">
        <h1 className="text-xl font-bold truncate pr-2">{madrasaName}</h1>
        {/* Close button for mobile */}
        <button
          onClick={onClose}
          className="lg:hidden text-white hover:text-indigo-200 transition-colors flex-shrink-0"
          aria-label="Close menu"
        >
          <XMarkIcon className="h-6 w-6" />
        </button>
      </div>

      {/* User Info */}
      <div className="px-4 py-4 bg-indigo-900/30 border-b border-indigo-700">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            <div className="h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center">
              <span className="text-lg font-semibold">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-indigo-300 truncate">{user?.email}</p>
            <p className="text-xs text-indigo-200 truncate">
              {getRoleDisplayName(user?.role || '')}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {accessibleNavigation.map((item) => {
          const isActive = pathname === item.href;
          const IconComponent = iconMap[item.icon];
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={handleLinkClick}
              className={`
                flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors
                ${
                  isActive
                    ? 'bg-indigo-700 text-white'
                    : 'text-indigo-100 hover:bg-indigo-700/50 hover:text-white'
                }
              `}
            >
              <IconComponent className="mr-3 h-6 w-6 flex-shrink-0" aria-hidden={true} />
              <span className="truncate">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout Button */}
      <div className="px-2 py-4 border-t border-indigo-700">
        <button
          onClick={() => {
            logout();
            if (onClose) onClose();
          }}
          className="flex items-center w-full px-4 py-3 text-sm font-medium text-indigo-100 rounded-lg hover:bg-indigo-700/50 hover:text-white transition-colors"
        >
          <ArrowRightOnRectangleIcon className="mr-3 h-6 w-6 flex-shrink-0" aria-hidden={true} />
          <span className="truncate">লগ আউট</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar - Always visible on large screens */}
      <aside className="hidden lg:block h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile Offcanvas Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity"
          onClick={onClose}
          aria-hidden={true}
        />
      )}

      {/* Mobile Offcanvas Sidebar */}
      <aside
        className={`
          lg:hidden fixed top-0 left-0 z-50 h-screen transition-transform duration-300 ease-in-out
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {sidebarContent}
      </aside>
    </>
  );
}

