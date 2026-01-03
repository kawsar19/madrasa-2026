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
  ChevronDownIcon,
  ChevronRightIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';

interface SidebarProps {
  isMobileMenuOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ isMobileMenuOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [madrasaName, setMadrasaName] = useState<string>('মাদরাসা সিস্টেম');
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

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
    DocumentTextIcon,
  };

  const handleLinkClick = () => {
    // Close mobile menu when a link is clicked
    if (onClose) {
      onClose();
    }
  };

  const toggleExpanded = (itemName: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemName)) {
      newExpanded.delete(itemName);
    } else {
      newExpanded.add(itemName);
    }
    setExpandedItems(newExpanded);
  };

  const isItemActive = (item: { href?: string; children?: { href?: string }[] }) => {
    if (item.href && pathname === item.href) return true;
    if (item.children) {
      return item.children.some((child) => child.href && pathname === child.href);
    }
    return false;
  };

  const sidebarContent = (
    <div className="flex flex-col h-full w-64 bg-gradient-to-b from-indigo-800 via-indigo-800 to-indigo-900 text-white shadow-2xl">
      {/* Logo & Close Button (Mobile) */}
      <div className="flex items-center justify-between h-16 px-4 bg-gradient-to-r from-indigo-900/80 to-indigo-800/80 backdrop-blur-sm border-b border-indigo-700/50">
        <div className="flex items-center overflow-hidden">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center mr-3 shrink-0">
            <span className="text-lg font-bold text-white">ম</span>
          </div>
          <h1 className="text-lg font-bold truncate pr-2 ">{madrasaName}</h1>
        </div>
        {/* Close button for mobile */}
        <button
          onClick={onClose}
          className="lg:hidden text-white hover:text-indigo-200 transition-colors flex-shrink-0 p-1 rounded-md hover:bg-white/10"
          aria-label="Close menu"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>

      {/* User Info */}
      <div className="px-4 py-4 bg-gradient-to-r from-indigo-900/40 to-indigo-800/40 border-b border-indigo-700/50">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center shadow-lg ring-2 ring-white/20">
              <span className="text-lg font-bold text-white">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate text-white">{user?.name}</p>
            <p className="text-xs text-indigo-200 truncate">{user?.email}</p>
            <div className="mt-1">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-600/80 text-indigo-100">
                {getRoleDisplayName(user?.role || '')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {accessibleNavigation.map((item) => {
          const isActive = isItemActive(item);
          const isExpanded = expandedItems.has(item.name);
          const IconComponent = iconMap[item.icon];
          
          if (item.isCategory && item.children) {
            return (
              <div key={item.name} className="space-y-1">
                {/* Category Header */}
                <button
                  onClick={() => toggleExpanded(item.name)}
                  className={`
                    w-full flex items-center justify-between px-4 py-3 text-sm font-medium rounded-lg transition-colors
                    ${
                      isActive
                        ? 'bg-indigo-700 text-white'
                        : 'text-indigo-100 hover:bg-indigo-700/50 hover:text-white'
                    }
                  `}
                >
                  <div className="flex items-center">
                    <IconComponent className="mr-3 h-5 w-5 flex-shrink-0" aria-hidden={true} />
                    <span className="truncate">{item.name}</span>
                  </div>
                  {isExpanded ? (
                    <ChevronDownIcon className="h-4 w-4 flex-shrink-0" />
                  ) : (
                    <ChevronRightIcon className="h-4 w-4 flex-shrink-0" />
                  )}
                </button>
                
                {/* Submenu Items */}
                {isExpanded && (
                  <div className="ml-4 space-y-1 border-l border-indigo-600/30 pl-4">
                    {item.children.map((child) => {
                      const isChildActive = pathname === child.href;
                      const ChildIconComponent = iconMap[child.icon];
                      return (
                        <Link
                          key={child.name}
                          href={child.href || '#'}
                          onClick={handleLinkClick}
                          className={`
                            flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors
                            ${
                              isChildActive
                                ? 'bg-indigo-600/80 text-white'
                                : 'text-indigo-200 hover:bg-indigo-700/40 hover:text-white'
                            }
                          `}
                        >
                          <ChildIconComponent className="mr-2 h-4 w-4 flex-shrink-0" aria-hidden={true} />
                          <span className="truncate">{child.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          } else {
            // Regular menu item
            return (
              <Link
                key={item.name}
                href={item.href || '#'}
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
                <IconComponent className="mr-3 h-5 w-5 flex-shrink-0" aria-hidden={true} />
                <span className="truncate">{item.name}</span>
              </Link>
            );
          }
        })}
      </nav>

      {/* Logout Button */}
      <div className="px-2 py-4 border-t border-indigo-700/50 bg-indigo-900/20">
        <button
          onClick={() => {
            logout();
            if (onClose) onClose();
          }}
          className="flex items-center w-full px-4 py-3 text-sm font-medium text-indigo-100 rounded-lg hover:bg-red-600/80 hover:text-white transition-all duration-200 group"
        >
          <ArrowRightOnRectangleIcon className="mr-3 h-5 w-5 flex-shrink-0 group-hover:scale-110 transition-transform" aria-hidden={true} />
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

