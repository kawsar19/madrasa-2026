'use client';

import React, { useState, useEffect } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';

interface FAQ {
  id: number;
  question: string;
  answer: string;
  category?: string;
  display_order: number;
}

interface FAQSectionProps {
  madrasaId: number;
  title?: string;
  subtitle?: string;
  bgClass?: string;
  textColor?: string;
  borderColor?: string;
  accentColor?: string;
}

const FAQSection: React.FC<FAQSectionProps> = ({
  madrasaId,
  title = "প্রায়শই জিজ্ঞাসিত প্রশ্ন",
  subtitle = "আপনার প্রশ্নের উত্তর খুঁজে বের করুন",
  bgClass = "bg-gray-50",
  textColor = "text-gray-900",
  borderColor = "border-gray-200",
  accentColor = "text-blue-600"
}) => {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openItems, setOpenItems] = useState<Set<number>>(new Set());

  useEffect(() => {
    fetchFAQs();
  }, [madrasaId]);

  const fetchFAQs = async () => {
    try {
      setLoading(true);
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
      const response = await fetch(`${API_URL}/faqs/${madrasaId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch FAQs');
      }
      
      const data = await response.json();
      setFaqs(data.data || []);
    } catch (err) {
      console.error('Error fetching FAQs:', err);
      setError('FAQ গুলো লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  const toggleFAQ = (id: number) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(id)) {
      newOpenItems.delete(id);
    } else {
      newOpenItems.add(id);
    }
    setOpenItems(newOpenItems);
  };

  // Group FAQs by category if they have categories
  const groupedFAQs = faqs.reduce((acc, faq) => {
    const category = faq.category || 'সাধারণ';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(faq);
    return acc;
  }, {} as Record<string, FAQ[]>);

  const hasCategories = Object.keys(groupedFAQs).length > 1;

  if (loading) {
    return (
      <section className={`py-16 px-4 ${bgClass}`}>
        <div className="max-w-4xl mx-auto">
          <div className="text-center">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-300 rounded w-1/3 mx-auto mb-4"></div>
              <div className="h-4 bg-gray-300 rounded w-1/2 mx-auto mb-8"></div>
            </div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white p-6 rounded-lg shadow-md">
                  <div className="h-6 bg-gray-300 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className={`py-16 px-4 ${bgClass}`}>
        <div className="max-w-4xl mx-auto text-center">
          <h2 className={`text-4xl font-bold mb-4 ${textColor}`}>{title}</h2>
          <p className="text-red-600 mb-8">{error}</p>
        </div>
      </section>
    );
  }

  if (faqs.length === 0) {
    return null; // Don't show FAQ section if no FAQs
  }

  return (
    <section className={`py-16 px-4 ${bgClass}`}>
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className={`text-4xl font-bold mb-4 ${textColor}`}>
            {title}
          </h2>
          <p className={`text-lg ${textColor} opacity-80`}>
            {subtitle}
          </p>
        </div>

        {hasCategories ? (
          // Render with categories
          <div className="space-y-8">
            {Object.entries(groupedFAQs).map(([category, categoryFAQs]) => (
              <div key={category}>
                <h3 className={`text-2xl font-bold mb-6 ${accentColor}`}>
                  {category}
                </h3>
                <div className="space-y-4">
                  {categoryFAQs.map((faq) => (
                    <FAQItem
                      key={faq.id}
                      faq={faq}
                      isOpen={openItems.has(faq.id)}
                      onToggle={() => toggleFAQ(faq.id)}
                      borderColor={borderColor}
                      accentColor={accentColor}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          // Render without categories
          <div className="space-y-4">
            {faqs.map((faq) => (
              <FAQItem
                key={faq.id}
                faq={faq}
                isOpen={openItems.has(faq.id)}
                onToggle={() => toggleFAQ(faq.id)}
                borderColor={borderColor}
                accentColor={accentColor}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

interface FAQItemProps {
  faq: FAQ;
  isOpen: boolean;
  onToggle: () => void;
  borderColor: string;
  accentColor: string;
}

const FAQItem: React.FC<FAQItemProps> = ({ faq, isOpen, onToggle, borderColor, accentColor }) => {
  return (
    <div className={`bg-white rounded-lg shadow-md border-l-4 ${borderColor} hover:shadow-lg transition-shadow duration-200`}>
      <button
        onClick={onToggle}
        className="w-full px-6 py-4 text-left flex justify-between items-center hover:bg-gray-50 transition-colors duration-200"
        aria-expanded={isOpen}
      >
        <h4 className="text-lg font-semibold text-gray-900 pr-4">
          {faq.question}
        </h4>
        <div className={`flex-shrink-0 ${accentColor}`}>
          {isOpen ? (
            <ChevronUpIcon className="w-6 h-6" />
          ) : (
            <ChevronDownIcon className="w-6 h-6" />
          )}
        </div>
      </button>
      
      {isOpen && (
        <div className="px-6 pb-4">
          <div className="border-t border-gray-100 pt-4">
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">
              {faq.answer}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default FAQSection;
