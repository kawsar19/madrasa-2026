import { notFound } from 'next/navigation';
import { 
  LandingTemplate1, 
  LandingTemplate2, 
  LandingTemplate3, 
  LandingTemplate4, 
  LandingTemplate5 
} from '@/components/LandingPageTemplates';

async function getMadrasaData(slug: string) {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/landing-page/public/${slug}`,
      { cache: 'no-store' }
    );
    
    if (!response.ok) return null;
    
    const result = await response.json();
    return result.data;
  } catch (error) {
    console.error('Error fetching madrasa data:', error);
    return null;
  }
}

export async function generateMetadata({ params }: { params: { madrasaSlug: string } }) {
  const data = await getMadrasaData(params.madrasaSlug);
  
  if (!data) {
    return {
      title: 'Not Found',
    };
  }

  return {
    title: data.landing_page_settings?.meta_title || data.name,
    description: data.landing_page_settings?.meta_description || `${data.name} - ইসলামী শিক্ষা প্রতিষ্ঠান`,
    keywords: data.landing_page_settings?.meta_keywords || 'madrasa, islamic education, মাদরাসা',
  };
}

export default async function MadrasaLandingPage({ params }: { params: { madrasaSlug: string } }) {
  const data = await getMadrasaData(params.madrasaSlug);

  if (!data) {
    notFound();
  }

  const templateId = data.landing_page_settings?.template_id || 1;

  const landingData = {
    madrasa: {
      id: data.id,
      name: data.name,
      address: data.address,
      phone: data.phone,
      email: data.email,
      slug: data.slug,
    },
    settings: data.landing_page_settings || {
      template_id: 1,
      hero_title: data.name,
      hero_subtitle: 'ইসলামী শিক্ষায় শিক্ষিত হোন',
      about_title: 'আমাদের সম্পর্কে',
      about_description: 'আমরা একটি আধুনিক ইসলামী শিক্ষা প্রতিষ্ঠান',
      primary_color: '#3B82F6',
      secondary_color: '#10B981',
      show_classes: true,
      show_teachers: true,
      show_gallery: true,
      show_announcements: true,
      show_contact: true,
    },
    classes: data.classes || [],
    users: data.users || [],
    landing_page_gallery: data.landing_page_gallery || [],
    landing_page_announcements: data.landing_page_announcements || [],
  };

  // Select template based on template_id
  const TemplateComponent = 
    templateId === 1 ? LandingTemplate1 :
    templateId === 2 ? LandingTemplate2 :
    templateId === 3 ? LandingTemplate3 :
    templateId === 4 ? LandingTemplate4 :
    LandingTemplate5;

  return <TemplateComponent data={landingData} />;
}

