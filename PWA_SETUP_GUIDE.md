# PWA Setup Guide - Madrasa Management System

## Overview
This guide explains the Progressive Web App (PWA) setup for the Madrasa Management System. The PWA allows users to install the app on their devices and use it offline.

## Features Implemented

### 1. PWA Manifest (`/public/manifest.json`)
- App name and description in Bengali and English
- Icons for different screen sizes (72x72 to 512x512)
- Theme colors and display settings
- App shortcuts for quick access to key features
- Screenshots for app store listings

### 2. Service Worker Configuration (`next.config.ts`)
- Automatic service worker registration
- Comprehensive caching strategies for:
  - Google Fonts (CacheFirst - 365 days)
  - Static assets (StaleWhileRevalidate - 24 hours)
  - Images and media files
  - API responses (NetworkFirst)
- Offline fallback support

### 3. PWA Components

#### PWAInstallPrompt (`/components/PWAInstallPrompt.tsx`)
- Smart install prompt that appears after 3 seconds
- Different instructions for iOS and Android/Desktop
- Session-based dismissal (won't show again in same session)
- Automatic detection of install capability

#### PWAStatus (`/components/PWAStatus.tsx`)
- Shows online/offline status
- Indicates if PWA is installed
- Real-time status updates

### 4. Offline Support
- Custom offline page (`/public/offline.html`) in Bengali
- Automatic reload when connection is restored
- Cached content available offline

### 5. Icons and Assets
- SVG icons generated automatically
- Responsive icon sizes for all devices
- Favicon support

## Installation Instructions

### For Users:

#### Android/Chrome:
1. Visit the website
2. Look for the install prompt (appears after 3 seconds)
3. Click "Install" when prompted
4. The app will be added to your home screen

#### iOS/Safari:
1. Visit the website in Safari
2. Tap the share button (square with arrow)
3. Scroll down and tap "Add to Home Screen"
4. Tap "Add" to confirm

#### Desktop (Chrome/Edge):
1. Visit the website
2. Look for the install icon in the address bar
3. Click "Install" when prompted
4. The app will open in a standalone window

## Development Setup

### Prerequisites:
- Node.js 18+ 
- Next.js 15+

### Installation:
```bash
# Install dependencies
npm install

# Install PWA package (already done)
npm install next-pwa

# Generate PWA icons
node scripts/generate-icons.js

# Start development server
npm run dev
```

### Build for Production:
```bash
# Build the application
npm run build

# Start production server
npm start
```

## PWA Features

### Offline Functionality:
- Cached pages work offline
- API calls are cached for offline use
- Automatic sync when connection is restored

### App-like Experience:
- Standalone display mode
- Custom splash screen
- No browser UI when installed
- App shortcuts for quick access

### Performance:
- Fast loading with service worker caching
- Optimized asset delivery
- Reduced data usage

## Configuration Files

### `next.config.ts`
- PWA configuration with next-pwa
- Runtime caching strategies
- Service worker settings

### `manifest.json`
- App metadata and configuration
- Icon definitions
- Display preferences
- Shortcuts and categories

### `offline.html`
- Custom offline page
- Bengali language support
- Auto-reload functionality

## Testing PWA Features

### Local Testing:
1. Run `npm run build && npm start`
2. Open Chrome DevTools
3. Go to Application tab
4. Check Service Workers and Manifest
5. Test offline functionality

### Production Testing:
1. Deploy to HTTPS domain
2. Test on different devices
3. Verify install prompts work
4. Test offline functionality

## Troubleshooting

### Common Issues:

1. **Install prompt not showing:**
   - Ensure HTTPS is enabled
   - Check manifest.json is valid
   - Verify service worker is registered

2. **Icons not displaying:**
   - Check icon file paths in manifest
   - Ensure icons are accessible
   - Verify icon formats are supported

3. **Offline page not working:**
   - Check service worker registration
   - Verify offline.html exists
   - Test network conditions

### Debug Commands:
```bash
# Check PWA score
npx lighthouse http://localhost:3000 --only-categories=pwa

# Validate manifest
npx web-app-manifest-validator public/manifest.json

# Test service worker
# Open DevTools > Application > Service Workers
```

## Customization

### Changing App Colors:
Update `theme_color` and `background_color` in `manifest.json`

### Adding New Icons:
1. Add icon files to `/public/icons/`
2. Update manifest.json with new icon entries
3. Regenerate icons if needed

### Modifying Caching Strategy:
Edit the `runtimeCaching` array in `next.config.ts`

## Security Considerations

- PWA requires HTTPS in production
- Service worker has access to all network requests
- Cached data persists between sessions
- Consider data sensitivity when caching

## Performance Monitoring

- Monitor Core Web Vitals
- Track PWA install rates
- Monitor offline usage
- Check cache hit rates

## Future Enhancements

- Push notifications
- Background sync
- Advanced offline features
- App store optimization
- Analytics integration

## Support

For issues or questions about PWA setup:
1. Check browser console for errors
2. Verify all files are properly configured
3. Test on different devices and browsers
4. Review PWA best practices documentation
