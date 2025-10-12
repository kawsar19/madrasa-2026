import React from 'react';
import Link from 'next/link';
import { PhoneIcon, EnvelopeIcon, MapPinIcon } from '@heroicons/react/24/outline';

interface LandingPageData {
  madrasa: {
    id: number;
    name: string;
    address?: string;
    phone?: string;
    email?: string;
    slug?: string;
  };
  settings: {
    template_id: number;
    hero_title?: string;
    hero_subtitle?: string;
    hero_image?: string;
    about_title?: string;
    about_description?: string;
    about_image?: string;
    contact_email?: string;
    contact_phone?: string;
    contact_address?: string;
    facebook_url?: string;
    youtube_url?: string;
    primary_color: string;
    secondary_color: string;
    show_classes: boolean;
    show_teachers: boolean;
    show_gallery: boolean;
    show_announcements: boolean;
    show_contact: boolean;
  };
  classes?: any[];
  users?: any[]; // teachers
  landing_page_gallery?: any[];
  landing_page_announcements?: any[];
}

interface TemplateProps {
  data: LandingPageData;
}

// Template 1: Modern Blue
export const LandingTemplate1: React.FC<TemplateProps> = ({ data }) => (
  <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
    {/* Navigation Menu */}
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-900">{data.madrasa.name}</h1>
          <div className="hidden md:flex space-x-6">
            <a href="#hero" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Home</a>
            <a href="#about" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">সম্পর্কে</a>
            {data.settings.show_classes && (
              <a href="#classes" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">ক্লাস</a>
            )}
            {data.settings.show_teachers && (
              <a href="#teachers" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">শিক্ষকগণ</a>
            )}
            {data.settings.show_gallery && (
              <a href="#gallery" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Gallery</a>
            )}
            {data.settings.show_announcements && (
              <a href="#announcements" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">খবর</a>
            )}
            {data.settings.show_contact && (
              <a href="#contact" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">যোগাযোগ</a>
            )}
          </div>
        </div>
      </div>
    </nav>

    {/* Hero Section */}
    <section id="hero" className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-20 px-4">
      <div className="max-w-6xl mx-auto text-center">
        <h1 className="text-5xl md:text-6xl font-bold mb-6">
          {data.settings.hero_title || data.madrasa.name}
        </h1>
        <p className="text-xl md:text-2xl mb-8 opacity-90">
          {data.settings.hero_subtitle || 'ইসলামী শিক্ষায় শিক্ষিত হোন'}
        </p>
        <Link 
          href={`/${data.madrasa.slug}/contact`}
          className="inline-block bg-white text-blue-600 px-8 py-4 rounded-full font-bold hover:bg-blue-50 transition-colors shadow-lg"
        >
          যোগাযোগ করুন
        </Link>
      </div>
    </section>

    {/* About Section */}
    <section id="about" className="py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">
          {data.settings.about_title || 'আমাদের সম্পর্কে'}
        </h2>
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-lg text-gray-700 leading-relaxed">
              {data.settings.about_description || 'আমরা একটি আধুনিক ইসলামী শিক্ষা প্রতিষ্ঠান...'}
            </p>
          </div>
          <div className="bg-blue-100 rounded-2xl h-64 flex items-center justify-center">
            <span className="text-6xl">🕌</span>
          </div>
        </div>
      </div>
    </section>

    {/* Classes Section */}
    {data.settings.show_classes && data.classes && data.classes.length > 0 && (
      <section id="classes" className="py-16 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">আমাদের ক্লাসগুলি</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {data.classes.map((cls) => (
              <div key={cls.id} className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
                <h3 className="text-xl font-bold text-blue-600 mb-2">{cls.name}</h3>
                <p className="text-gray-600">{cls.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    )}

    {/* Gallery Section */}
    {data.settings.show_gallery && data.landing_page_gallery && data.landing_page_gallery.length > 0 && (
      <section id="gallery" className="py-16 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">Gallery</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {data.landing_page_gallery.map((image: any) => (
              <div key={image.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                <div className="aspect-video bg-gray-100">
                  <img 
                    src={image.image_url} 
                    alt={image.title || 'Gallery'} 
                    className="w-full h-full object-cover"
                  />
                </div>
                {image.title && (
                  <div className="p-4">
                    <h3 className="font-bold text-gray-900">{image.title}</h3>
                    {image.description && (
                      <p className="text-sm text-gray-600 mt-1">{image.description}</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    )}

    {/* Announcements Section */}
    {data.settings.show_announcements && data.landing_page_announcements && data.landing_page_announcements.length > 0 && (
      <section id="announcements" className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">সর্বশেষ খবর</h2>
          <div className="space-y-4">
            {data.landing_page_announcements.map((announcement: any) => (
              <div key={announcement.id} className="bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-600">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{announcement.title}</h3>
                <p className="text-gray-700 mb-2">{announcement.content}</p>
                <p className="text-sm text-gray-500">
                  {new Date(announcement.published_date).toLocaleDateString('bn-BD')}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    )}

    {/* Contact Section */}
    {data.settings.show_contact && (
      <section id="contact" className="py-16 px-4 bg-blue-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">যোগাযোগ</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {data.settings.contact_phone && (
              <div className="text-center p-6 bg-blue-50 rounded-xl">
                <PhoneIcon className="w-12 h-12 mx-auto mb-4 text-blue-600" />
                <h3 className="font-bold text-gray-900 mb-2">ফোন</h3>
                <p className="text-gray-700">{data.settings.contact_phone}</p>
              </div>
            )}
            {data.settings.contact_email && (
              <div className="text-center p-6 bg-blue-50 rounded-xl">
                <EnvelopeIcon className="w-12 h-12 mx-auto mb-4 text-blue-600" />
                <h3 className="font-bold text-gray-900 mb-2">ইমেইল</h3>
                <p className="text-gray-700">{data.settings.contact_email}</p>
              </div>
            )}
            {data.settings.contact_address && (
              <div className="text-center p-6 bg-blue-50 rounded-xl">
                <MapPinIcon className="w-12 h-12 mx-auto mb-4 text-blue-600" />
                <h3 className="font-bold text-gray-900 mb-2">ঠিকানা</h3>
                <p className="text-gray-700">{data.settings.contact_address}</p>
              </div>
            )}
          </div>
        </div>
      </section>
    )}

    {/* Footer */}
    <footer className="bg-gray-900 text-white py-8 px-4">
      <div className="max-w-6xl mx-auto text-center">
        <p className="text-lg font-bold mb-2">{data.madrasa.name}</p>
        <p className="text-gray-400">© {new Date().getFullYear()} সর্বস্বত্ব সংরক্ষিত</p>
      </div>
    </footer>
  </div>
);

// Template 2: Green Islamic
export const LandingTemplate2: React.FC<TemplateProps> = ({ data }) => (
  <div className="min-h-screen">
    {/* Navigation */}
    <nav className="bg-green-700 text-white sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">{data.madrasa.name}</h1>
        <div className="hidden md:flex space-x-6">
          <a href="#hero" className="hover:text-green-200 transition-colors">Home</a>
          <a href="#about" className="hover:text-green-200 transition-colors">সম্পর্কে</a>
          {data.settings.show_classes && <a href="#classes" className="hover:text-green-200 transition-colors">ক্লাস</a>}
          {data.settings.show_gallery && <a href="#gallery" className="hover:text-green-200 transition-colors">Gallery</a>}
          {data.settings.show_announcements && <a href="#announcements" className="hover:text-green-200 transition-colors">খবর</a>}
          {data.settings.show_contact && <a href="#contact" className="hover:text-green-200 transition-colors">যোগাযোগ</a>}
        </div>
      </div>
    </nav>

    {/* Hero */}
    <section id="hero" className="bg-gradient-to-r from-green-700 to-teal-600 text-white py-24 px-4">
      <div className="max-w-6xl mx-auto text-center">
        <div className="text-6xl mb-6">☪️</div>
        <h1 className="text-5xl md:text-6xl font-bold mb-6">
          {data.settings.hero_title || data.madrasa.name}
        </h1>
        <p className="text-xl md:text-2xl mb-4 opacity-90">
          {data.settings.hero_subtitle || 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم'}
        </p>
        <p className="text-lg mb-8">ইসলামী শিক্ষায় শিক্ষিত হোন</p>
      </div>
    </section>

    {/* About */}
    <section className="py-16 px-4 bg-green-50">
      <div className="max-w-6xl mx-auto text-center">
        <h2 className="text-4xl font-bold text-green-900 mb-8">
          {data.settings.about_title || 'আমাদের সম্পর্কে'}
        </h2>
        <p className="text-lg text-gray-700 max-w-3xl mx-auto leading-relaxed">
          {data.settings.about_description}
        </p>
      </div>
    </section>

    {/* Classes */}
    {data.settings.show_classes && data.classes && data.classes.length > 0 && (
      <section id="classes" className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">ক্লাসসমূহ</h2>
          <div className="grid md:grid-cols-4 gap-4">
            {data.classes.map((cls) => (
              <div key={cls.id} className="bg-green-600 text-white p-6 rounded-lg text-center hover:bg-green-700 transition-colors">
                <h3 className="text-xl font-bold">{cls.name}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>
    )}

    {/* Gallery */}
    {data.settings.show_gallery && data.landing_page_gallery && data.landing_page_gallery.length > 0 && (
      <section id="gallery" className="py-16 px-4 bg-green-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-green-900 mb-12">Gallery</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {data.landing_page_gallery.map((image: any) => (
              <div key={image.id} className="bg-white rounded-xl shadow-lg overflow-hidden">
                <img src={image.image_url} alt={image.title} className="w-full aspect-video object-cover" />
                {image.title && <div className="p-4"><h3 className="font-bold">{image.title}</h3></div>}
              </div>
            ))}
          </div>
        </div>
      </section>
    )}

    {/* Announcements */}
    {data.settings.show_announcements && data.landing_page_announcements && data.landing_page_announcements.length > 0 && (
      <section id="announcements" className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">সর্বশেষ খবর</h2>
          <div className="space-y-4">
            {data.landing_page_announcements.map((announcement: any) => (
              <div key={announcement.id} className="bg-white p-6 rounded-xl shadow-md border-l-4 border-green-600">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{announcement.title}</h3>
                <p className="text-gray-700">{announcement.content}</p>
                <p className="text-sm text-gray-500 mt-2">
                  {new Date(announcement.published_date).toLocaleDateString('bn-BD')}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    )}

    {/* Contact */}
    {data.settings.show_contact && (
      <section id="contact" className="py-16 px-4 bg-green-50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-green-900 mb-8">যোগাযোগ করুন</h2>
          <div className="bg-white p-8 rounded-2xl shadow-lg">
            {data.settings.contact_phone && (
              <p className="text-lg mb-4">
                <PhoneIcon className="w-6 h-6 inline mr-2 text-green-600" />
                {data.settings.contact_phone}
              </p>
            )}
            {data.settings.contact_email && (
              <p className="text-lg mb-4">
                <EnvelopeIcon className="w-6 h-6 inline mr-2 text-green-600" />
                {data.settings.contact_email}
              </p>
            )}
            {data.settings.contact_address && (
              <p className="text-lg">
                <MapPinIcon className="w-6 h-6 inline mr-2 text-green-600" />
                {data.settings.contact_address}
              </p>
            )}
          </div>
        </div>
      </section>
    )}

    <footer className="bg-green-900 text-white py-8 px-4">
      <div className="max-w-6xl mx-auto text-center">
        <p className="text-lg font-bold mb-2">{data.madrasa.name}</p>
        <p className="opacity-75">© {new Date().getFullYear()}</p>
      </div>
    </footer>
  </div>
);

// Template 3: Orange Vibrant
export const LandingTemplate3: React.FC<TemplateProps> = ({ data }) => (
  <div className="min-h-screen">
    <section className="bg-gradient-to-br from-orange-500 via-red-500 to-pink-600 text-white py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-6xl md:text-7xl font-bold mb-6 text-center">
          {data.settings.hero_title || data.madrasa.name}
        </h1>
        <p className="text-2xl text-center mb-8">
          {data.settings.hero_subtitle}
        </p>
      </div>
    </section>

    <section className="py-20 px-4 bg-orange-50">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-5xl font-bold text-center text-orange-900 mb-8">
          {data.settings.about_title}
        </h2>
        <p className="text-xl text-gray-700 text-center max-w-4xl mx-auto">
          {data.settings.about_description}
        </p>
      </div>
    </section>

    {data.settings.show_classes && data.classes && (
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12 text-gray-900">আমাদের ক্লাস</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {data.classes.map((cls) => (
              <div key={cls.id} className="bg-gradient-to-br from-orange-400 to-pink-500 text-white p-8 rounded-2xl shadow-xl text-center">
                <h3 className="text-2xl font-bold mb-2">{cls.name}</h3>
                <p className="opacity-90">{cls.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    )}

    <footer className="bg-gray-900 text-white py-8">
      <div className="text-center">
        <p className="text-lg">{data.madrasa.name}</p>
      </div>
    </footer>
  </div>
);

// Template 4: Professional Clean
export const LandingTemplate4: React.FC<TemplateProps> = ({ data }) => (
  <div className="min-h-screen bg-white">
    {/* Navigation */}
    <nav className="bg-white shadow-md py-4 px-4">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">{data.madrasa.name}</h1>
        <div className="space-x-4">
          <a href="#about" className="text-gray-700 hover:text-blue-600">সম্পর্কে</a>
          <a href="#classes" className="text-gray-700 hover:text-blue-600">ক্লাস</a>
          <a href="#contact" className="text-gray-700 hover:text-blue-600">যোগাযোগ</a>
        </div>
      </div>
    </nav>

    {/* Hero */}
    <section className="py-20 px-4">
      <div className="max-w-6xl mx-auto text-center">
        <h2 className="text-5xl font-bold text-gray-900 mb-6">
          {data.settings.hero_title}
        </h2>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
          {data.settings.hero_subtitle}
        </p>
      </div>
    </section>

    {/* About */}
    <section id="about" className="py-16 px-4 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl font-bold text-gray-900 mb-8 text-center">
          {data.settings.about_title}
        </h2>
        <p className="text-lg text-gray-700 text-center leading-relaxed">
          {data.settings.about_description}
        </p>
      </div>
    </section>

    {/* Classes */}
    {data.settings.show_classes && data.classes && (
      <section id="classes" className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">ক্লাসসমূহ</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {data.classes.map((cls) => (
              <div key={cls.id} className="border-2 border-gray-200 p-6 rounded-lg hover:border-blue-500 transition-colors">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{cls.name}</h3>
                <p className="text-gray-600">{cls.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    )}

    {/* Contact */}
    <section id="contact" className="py-16 px-4 bg-gray-900 text-white">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-4xl font-bold mb-8">যোগাযোগ করুন</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {data.settings.contact_phone && (
            <div>
              <PhoneIcon className="w-8 h-8 mx-auto mb-2" />
              <p>{data.settings.contact_phone}</p>
            </div>
          )}
          {data.settings.contact_email && (
            <div>
              <EnvelopeIcon className="w-8 h-8 mx-auto mb-2" />
              <p>{data.settings.contact_email}</p>
            </div>
          )}
          {data.settings.contact_address && (
            <div>
              <MapPinIcon className="w-8 h-8 mx-auto mb-2" />
              <p>{data.settings.contact_address}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  </div>
);

// Template 5: Elegant Purple
export const LandingTemplate5: React.FC<TemplateProps> = ({ data }) => (
  <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-white">
    <section className="relative bg-gradient-to-r from-purple-600 to-pink-600 text-white py-28 px-4 overflow-hidden">
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-pink-300 rounded-full blur-3xl"></div>
      </div>
      <div className="max-w-6xl mx-auto text-center relative z-10">
        <h1 className="text-6xl font-bold mb-6">
          {data.settings.hero_title || data.madrasa.name}
        </h1>
        <p className="text-2xl mb-8 opacity-90">
          {data.settings.hero_subtitle}
        </p>
      </div>
    </section>

    <section className="py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-5xl font-bold text-center bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-8">
          {data.settings.about_title}
        </h2>
        <p className="text-xl text-gray-700 text-center max-w-4xl mx-auto leading-relaxed">
          {data.settings.about_description}
        </p>
      </div>
    </section>

    {data.settings.show_classes && data.classes && (
      <section className="py-16 px-4 bg-purple-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-purple-900 mb-12">ক্লাসসমূহ</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {data.classes.map((cls) => (
              <div key={cls.id} className="bg-white p-6 rounded-2xl shadow-lg border-2 border-purple-200 hover:border-purple-500 transition-all">
                <h3 className="text-xl font-bold text-purple-700 mb-2">{cls.name}</h3>
                <p className="text-gray-600">{cls.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    )}

    <footer className="bg-gradient-to-r from-purple-900 to-pink-900 text-white py-8">
      <div className="text-center">
        <p className="text-lg font-bold">{data.madrasa.name}</p>
        <p className="opacity-75 mt-2">© {new Date().getFullYear()}</p>
      </div>
    </footer>
  </div>
);

