# Landing Page CMS System - Complete Guide

## 🎉 সম্পূর্ণ Landing Page CMS তৈরি হয়েছে!

---

## ✅ Features Implemented

### 1. **Database Schema**
- ✅ `landing_page_settings` - Template, content, colors, SEO
- ✅ `landing_page_gallery` - Image gallery management
- ✅ `landing_page_announcements` - News/announcements
- ✅ `madrasas` table updated - slug, custom_domain added

### 2. **Backend API Routes**
📍 `/api/landing-page`

- ✅ `GET /public/:identifier` - Public landing page data (slug or domain)
- ✅ `GET /settings` - Get settings (Principal)
- ✅ `PUT /settings` - Update settings (Principal)
- ✅ `POST /upload` - Upload images
- ✅ `GET /gallery` - Get gallery images
- ✅ `POST /gallery` - Add gallery image
- ✅ `DELETE /gallery/:id` - Delete image
- ✅ `GET /announcements` - Get announcements
- ✅ `POST /announcements` - Create announcement
- ✅ `PUT /announcements/:id` - Update announcement
- ✅ `DELETE /announcements/:id` - Delete announcement
- ✅ `PUT /domain` - Update slug/domain

### 3. **Frontend Pages**

#### Public Landing Page
📍 `/[madrasaSlug]` (Dynamic route)
- ✅ 5 beautiful templates
- ✅ SEO optimized
- ✅ Server-side rendering
- ✅ Kalpurush font
- ✅ Responsive design

#### Principal Dashboard CMS
📍 `/dashboard/landing-page/settings`
- ✅ Template selector (5 templates)
- ✅ Hero section editor
- ✅ About section editor
- ✅ Contact information
- ✅ Social media links
- ✅ Color customization
- ✅ Feature toggles
- ✅ Domain settings (slug & custom)
- ✅ Live preview button

### 4. **Super Admin Panel**
📍 `/dashboard/madrasas` (Edit Modal)
- ✅ Slug editor
- ✅ Custom domain editor
- ✅ Real-time slug formatting
- ✅ URL preview

### 5. **Templates Available**

#### Template 1: Modern Blue 🎓
- Clean gradient design
- Blue to Indigo colors
- Professional look

#### Template 2: Green Islamic ☪️
- Islamic green theme
- Arabic text support
- Traditional style

#### Template 3: Orange Vibrant 🎨
- Colorful gradient
- Modern and bold
- Eye-catching

#### Template 4: Professional Clean 🎩
- Minimal black & white
- Navigation bar
- Corporate style

#### Template 5: Elegant Purple ✨
- Purple-pink gradient
- Elegant floating effects
- Premium look

---

## 🌐 URL System

### Default Madrasa:
- **Slug:** `default-madrasa` ✅ (Auto-generated)
- **URL:** `http://localhost:3000/default-madrasa`

### URL Structure:
```
Development:
http://localhost:3000/[slug]
http://localhost:3000/default-madrasa

Production (Subdomain):
https://yourapp.com/alameen-madrasa
https://yourapp.com/baitul-ilm

Production (Custom Domain):
https://www.alameen-madrasa.edu.bd
https://www.xyz-madrasa.com
```

---

## 📋 How to Use

### For Super Admin:

#### 1. Edit Madrasa Slug:
1. Go to `/dashboard/madrasas`
2. Click **Edit** on any madrasa
3. Scroll to **"Landing Page Settings"** section
4. Enter **Slug** (e.g., `alameen-madrasa`)
5. Optional: Enter **Custom Domain**
6. Click **আপডেট করুন**

#### 2. Set Default Slug (Already Done!):
- ✅ Default Madrasa → `default-madrasa`

---

### For Principal:

#### 1. Access Landing Page Settings:
1. Login as Principal
2. Sidebar → **"Landing Page"** click করুন
3. Settings page opens

#### 2. Choose Template:
- 5 টি template থেকে একটি select করুন
- Click করলেই select হবে

#### 3. Edit Content:
- **Hero Title** - প্রধান শিরোনাম
- **Hero Subtitle** - উপ-শিরোনাম
- **About Title** - সম্পর্কে শিরোনাম
- **About Description** - বিস্তারিত বর্ণনা

#### 4. Contact Information:
- Email, Phone, Address যোগ করুন

#### 5. Social Media:
- Facebook, YouTube links যোগ করুন

#### 6. Customize Colors:
- Primary Color - প্রধান রঙ
- Secondary Color - গৌণ রঙ
- Color picker দিয়ে select করুন

#### 7. Toggle Features:
- ✅ Show Classes
- ✅ Show Teachers
- ✅ Show Gallery
- ✅ Show Announcements
- ✅ Show Contact

#### 8. Domain Settings:
- **Slug** - URL friendly name
- **Custom Domain** - Own domain (optional)

#### 9. Save & Preview:
- **"সংরক্ষণ করুন"** - Save changes
- **"Preview"** - See live landing page

---

## 🎨 Template Comparison

| # | Name | Color | Style | Best For |
|---|------|-------|-------|----------|
| 1 | Modern Blue | Blue-Indigo | Clean | General |
| 2 | Islamic Green | Green-Teal | Traditional | Islamic |
| 3 | Vibrant Orange | Orange-Pink | Bold | Modern |
| 4 | Professional | B&W | Minimal | Formal |
| 5 | Elegant Purple | Purple-Pink | Premium | Elegant |

---

## 🔧 Technical Architecture

### Frontend:
```
app/
├── [madrasaSlug]/
│   └── page.tsx                    // Public landing (SSR)
└── dashboard/
    └── landing-page/
        └── settings/
            └── page.tsx            // Principal CMS
```

### Backend:
```
server/
├── routes/
│   └── landing-page.js             // API routes
├── models/
│   └── Madrasa.js                  // Updated with slug
└── prisma/
    └── schema.prisma               // New models added
```

### Components:
```
components/
└── LandingPageTemplates.tsx        // 5 templates
```

---

## 📊 Database Tables

### `landing_page_settings`
- template_id (1-5)
- hero_title, hero_subtitle, hero_image
- about_title, about_description, about_image
- contact_email, contact_phone, contact_address
- facebook_url, youtube_url, etc.
- primary_color, secondary_color
- show_classes, show_teachers, etc. (toggles)
- meta_title, meta_description (SEO)

### `landing_page_gallery`
- image_url, title, description
- display_order
- madrasa_id

### `landing_page_announcements`
- title, content
- published_date
- madrasa_id

### `madrasas` (Updated)
- slug (unique)
- custom_domain (unique)
- domain_verified

---

## 🚀 Access URLs

### Default Madrasa:
```
Local Dev:
http://localhost:3000/default-madrasa

Production:
https://yourapp.com/default-madrasa
```

### Custom Slug (Principal sets):
```
http://localhost:3000/alameen-madrasa
http://localhost:3000/baitul-ilm
```

### Custom Domain (Advanced):
```
https://www.alameen.edu.bd
https://www.xyz-madrasa.com
```

---

## 🎯 Features

### Principal Can:
- ✅ Choose from 5 templates
- ✅ Edit all content
- ✅ Customize colors
- ✅ Toggle sections on/off
- ✅ Set subdomain (slug)
- ✅ Add custom domain
- ✅ Manage gallery
- ✅ Create announcements
- ✅ Preview live page

### Super Admin Can:
- ✅ Edit slug for any madrasa
- ✅ Set custom domain
- ✅ Manage all madrasas

### Public Users See:
- ✅ Beautiful landing page
- ✅ Madrasa information
- ✅ Classes list
- ✅ Teachers list (if enabled)
- ✅ Gallery (if enabled)
- ✅ Announcements
- ✅ Contact information
- ✅ SEO optimized content

---

## 📱 Sections in Landing Page

1. **Hero Section** - Large banner with title
2. **About Section** - Madrasa description
3. **Classes Section** - All active classes
4. **Teachers Section** - Teacher profiles (optional)
5. **Gallery Section** - Image gallery (optional)
6. **Announcements** - Latest news (optional)
7. **Contact Section** - Email, phone, address
8. **Footer** - Copyright info

---

## 🎨 Customization Options

### Colors:
- Primary Color (buttons, headers)
- Secondary Color (accents)
- Color picker tool
- Hex code input

### Features:
- Show/Hide Classes
- Show/Hide Teachers
- Show/Hide Gallery
- Show/Hide Announcements
- Show/Hide Contact

### Content:
- All text editable
- Image uploads
- Social media links
- SEO meta tags

---

## 🔐 Permissions

### New Permission Added:
- `manage_landing_page` - Principal only

### Who Can Access:
- ✅ Madrasa Principal - Full CMS access
- ✅ Super Admin - Slug & domain management
- ❌ Teachers - No access
- ❌ Students - No access

---

## 📁 Files Created/Updated

### Backend:
- `server/routes/landing-page.js` ✅ New
- `server/prisma/schema.prisma` ✅ Updated
- `server/models/Madrasa.js` ✅ Updated
- `server/index.js` ✅ Route added

### Frontend:
- `app/[madrasaSlug]/page.tsx` ✅ Public page
- `app/dashboard/landing-page/settings/page.tsx` ✅ CMS
- `components/LandingPageTemplates.tsx` ✅ 5 Templates
- `lib/types.ts` ✅ Updated
- `lib/permissions.ts` ✅ Updated
- `components/Sidebar.tsx` ✅ Icon added

---

## 🎯 Current Status

✅ **Database:** 3 new tables created  
✅ **Backend:** API routes working  
✅ **Frontend:** Public page + CMS ready  
✅ **Templates:** 5 designs available  
✅ **Slug:** Default madrasa has slug  
✅ **Permissions:** Role-based access  
✅ **Navigation:** Sidebar menu added  

---

## 🌟 Example Landing Page

### Default Madrasa:
**URL:** `http://localhost:3000/default-madrasa`

**Template:** Template 1 (Modern Blue) - default

**Sections:**
- Hero: "Default Madrasa"
- About: Auto-generated text
- Classes: All active classes shown
- Contact: From madrasa settings

---

## 🚀 Next Steps

### For Deployment:

#### 1. **Subdomain Setup (Vercel):**
```
1. Deploy to Vercel
2. Add wildcard domain: *.yourapp.com
3. Users access: madrasa1.yourapp.com
```

#### 2. **Custom Domain Setup:**
```
1. Principal adds domain in settings
2. System shows DNS instructions
3. Principal adds DNS records
4. Verify domain
5. SSL auto-generated
```

### For Production:

1. **Environment Variables:**
   ```
   NEXT_PUBLIC_API_URL=https://api.yourapp.com/api
   ```

2. **Image Hosting:**
   - Use cloud storage (AWS S3, Cloudinary)
   - Or serve from Vercel/server

3. **SSL:**
   - Auto with Vercel
   - Or Let's Encrypt with custom server

---

## 📖 Usage Examples

### Principal Workflow:

```
1. Login as Principal
   ↓
2. Sidebar → "Landing Page"
   ↓
3. Choose Template (1-5)
   ↓
4. Edit Hero Section
   ↓
5. Edit About Section
   ↓
6. Add Contact Info
   ↓
7. Customize Colors
   ↓
8. Toggle Features
   ↓
9. Set Slug/Domain
   ↓
10. Click "সংরক্ষণ করুন"
   ↓
11. Click "Preview" to see live
```

### Super Admin Workflow:

```
1. Login as Super Admin
   ↓
2. Go to "মাদরাসা ব্যবস্থাপনা"
   ↓
3. Click Edit on any madrasa
   ↓
4. Scroll to "Landing Page Settings"
   ↓
5. Set Slug (e.g., "alameen-madrasa")
   ↓
6. Optional: Set Custom Domain
   ↓
7. Click "আপডেট করুন"
```

---

## 🌐 Current URLs

### Default Madrasa:
- **Slug:** `default-madrasa` ✅
- **Local URL:** `http://localhost:3000/default-madrasa`
- **Custom Domain:** Not set
- **Status:** Ready to view!

---

## 🎨 Template Features

### All Templates Include:
- ✅ Hero section (large banner)
- ✅ About section
- ✅ Classes grid
- ✅ Contact information
- ✅ Footer
- ✅ Responsive design
- ✅ Kalpurush font
- ✅ SEO meta tags

### Template-Specific Features:

**Template 1 (Blue):**
- Gradient hero
- Card-based classes
- 3-column contact cards

**Template 2 (Green):**
- Islamic symbols ☪️
- Bismillah text
- Green color scheme

**Template 3 (Orange):**
- Vibrant colors
- Gradient backgrounds
- Modern rounded cards

**Template 4 (Professional):**
- Navigation bar
- Minimal design
- Black & white scheme

**Template 5 (Purple):**
- Floating effects
- Premium gradient
- Elegant style

---

## 💾 Data Structure

### Landing Page Settings:
```javascript
{
  template_id: 1,           // 1-5
  hero_title: "...",
  hero_subtitle: "...",
  about_description: "...",
  contact_phone: "01712345678",
  facebook_url: "https://...",
  primary_color: "#3B82F6",
  show_classes: true,
  show_contact: true
}
```

### Gallery Image:
```javascript
{
  id: 1,
  madrasa_id: 1,
  title: "Classroom",
  image_url: "/uploads/...",
  display_order: 1
}
```

### Announcement:
```javascript
{
  id: 1,
  madrasa_id: 1,
  title: "Admission Open",
  content: "...",
  published_date: "2025-01-15"
}
```

---

## 🔒 Security

### Access Control:
- ✅ Public pages: No authentication required
- ✅ CMS pages: Principal only
- ✅ API endpoints: Token-based auth
- ✅ Madrasa isolation: Each sees only their data

### Domain Security:
- ✅ Unique slug constraint
- ✅ Unique domain constraint
- ✅ Domain verification (future)
- ✅ SQL injection protected (Prisma ORM)

---

## 🎯 Quick Start Guide

### Test Landing Page NOW:

1. **Open Browser:**
   ```
   http://localhost:3000/default-madrasa
   ```

2. **You should see:**
   - ✅ Template 1 (Modern Blue)
   - ✅ Default content
   - ✅ Classes list
   - ✅ Contact info

3. **Customize:**
   - Login as Principal
   - Go to "Landing Page"
   - Change template
   - Edit content
   - Save
   - Refresh landing page

---

## 📊 System Stats

- **Templates:** 5
- **Tables:** 3 new
- **API Routes:** 11 endpoints
- **Pages:** 2 (public + CMS)
- **Current Slug:** `default-madrasa` ✅
- **Backend:** Running ✅
- **Frontend:** Ready ✅

---

## 🛠️ Troubleshooting

### Landing page not found?
- Check if slug is set
- Verify URL: `/[slug]` not `/slug`
- Check backend is running

### Template not changing?
- Save settings first
- Clear browser cache
- Refresh page

### Images not showing?
- Check file path
- Verify uploads directory exists
- Check file permissions

---

## ✨ Future Enhancements (Optional)

### Phase 2:
- [ ] Image upload UI in CMS
- [ ] Drag & drop gallery
- [ ] Rich text editor for content
- [ ] Multiple hero images (slider)
- [ ] Testimonials section
- [ ] Events calendar
- [ ] Online admission form
- [ ] Newsletter signup

### Phase 3:
- [ ] Domain verification system
- [ ] SSL auto-setup
- [ ] Analytics integration
- [ ] Custom CSS editor
- [ ] Advanced SEO tools
- [ ] Multi-language support

---

## 🎊 System Complete!

**Everything is ready to use!**

### Quick Access:
- **Landing Page:** `http://localhost:3000/default-madrasa`
- **CMS:** `/dashboard/landing-page/settings`
- **Slug Editor:** `/dashboard/madrasas` (Super Admin)

**Principal can now:**
- ✅ Choose template
- ✅ Edit content
- ✅ Customize design
- ✅ Publish landing page

**Super Admin can:**
- ✅ Set slug
- ✅ Manage domains
- ✅ Control all madrasas

---

**🎉 Enjoy your new Landing Page CMS System!**

Default Madrasa landing page: `http://localhost:3000/default-madrasa` ✅

