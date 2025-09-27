const CACHE_NAME = 'daco-storymaker-v2.1.1';
const CACHE_EXPIRY = 7 * 24 * 60 * 60 * 1000; // 7 days

const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  // Essential Google Fonts
  'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Lalezar&family=Markazi+Text:wght@400;700&family=Noto+Naskh+Arabic:wght@400;700&family=Vazirmatn:wght@400;700;800&display=swap',
  'https://cdn.fontcdn.ir/Font/Persian/Shabnam/Shabnam.css'
];

// Install event - cache resources
self.addEventListener('install', function(event) {
  console.log('🔧 DACO SW: Installing...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function(cache) {
        console.log('📦 DACO SW: Caching resources');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        console.log('✅ DACO SW: Installation complete');
        return self.skipWaiting();
      })
      .catch(error => {
        console.error('❌ DACO SW: Installation failed:', error);
      })
  );
});

// Activate event - clean old caches
self.addEventListener('activate', function(event) {
  console.log('🚀 DACO SW: Activating...');
  event.waitUntil(
    caches.keys().then(function(cacheNames) {
      return Promise.all(
        cacheNames.map(function(cacheName) {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ DACO SW: Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
    .then(() => {
      console.log('✅ DACO SW: Activation complete');
      return self.clients.claim();
    })
  );
});

// Fetch event - network first with cache fallback
self.addEventListener('fetch', function(event) {
  const url = new URL(event.request.url);
  
  // Skip non-GET requests
  if (event.request.method !== 'GET') {
    return;
  }
  
  // Skip blob and data URLs
  if (url.protocol === 'blob:' || url.protocol === 'data:') {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then(function(response) {
        // If network fetch succeeds, update cache for certain resources
        if (response.status === 200 && shouldCache(event.request)) {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME)
            .then(function(cache) {
              cache.put(event.request, responseToCache);
            });
        }
        return response;
      })
      .catch(function() {
        // Network failed, try cache
        return caches.match(event.request)
          .then(function(response) {
            if (response) {
              console.log('📱 DACO SW: Serving from cache:', event.request.url);
              return response;
            }
            
            // If it's a navigation request and not cached, return offline page
            if (event.request.mode === 'navigate') {
              return caches.match('./');
            }
            
            // For other requests, return a basic response
            return new Response('Resource not available offline', {
              status: 404,
              statusText: 'Not Found'
            });
          });
      })
  );
});

// Helper function to determine what should be cached
function shouldCache(request) {
  const url = new URL(request.url);
  
  // Cache same-origin resources
  if (url.origin === self.location.origin) {
    return true;
  }
  
  // Cache essential external resources
  if (url.hostname.includes('fonts.googleapis.com') || 
      url.hostname.includes('fonts.gstatic.com') ||
      url.hostname.includes('fontcdn.ir')) {
    return true;
  }
  
  return false;
}

// Background sync for future features
self.addEventListener('sync', function(event) {
  console.log('🔄 DACO SW: Background sync:', event.tag);
  
  if (event.tag === 'background-sync') {
    event.waitUntil(doBackgroundSync());
  }
});

function doBackgroundSync() {
  // Placeholder for future background sync functionality
  console.log('📡 DACO SW: Performing background sync');
  return Promise.resolve();
}

// Push notifications (for future features)
self.addEventListener('push', function(event) {
  console.log('🔔 DACO SW: Push received:', event);
  
  const options = {
    body: 'DACO Storymaker has new features!',
    icon: 'https://pfst.cf2.poecdn.net/base/image/584b1f97443de4a79a668af16d771e0e2dcc42ee0bedde6ef383e898e665fe0b?w=192&h=192',
    badge: 'https://pfst.cf2.poecdn.net/base/image/584b1f97443de4a79a668af16d771e0e2dcc42ee0bedde6ef383e898e665fe0b?w=96&h=96',
    vibrate: [200, 100, 200],
    data: {
      url: './'
    }
  };

  event.waitUntil(
    self.registration.showNotification('DACO Storymaker', options)
  );
});

// Handle notification click
self.addEventListener('notificationclick', function(event) {
  console.log('🖱️ DACO SW: Notification click');
  event.notification.close();

  event.waitUntil(
    clients.openWindow('./')
  );
});

// Error handling
self.addEventListener('error', function(event) {
  console.error('❌ DACO SW: Error:', event.error);
});

self.addEventListener('unhandledrejection', function(event) {
  console.error('❌ DACO SW: Unhandled rejection:', event.reason);
});

console.log('🎉 DACO Service Worker v2.1.1 loaded successfully');