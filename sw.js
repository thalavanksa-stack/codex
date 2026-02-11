const CACHE_NAME = 'iphonecareyanbu-v1';
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './manager.html',
    './technician.html',
    './assets/css/styles.css',
    './assets/js/db.js',
    './assets/js/auth.js',
    './assets/js/finance.js',
    './assets/js/supabase-config.js',
    './assets/js/supabase-provider.js'
];

// Install Event
self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
});

// Activate Event (Cleanup old caches)
self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((keyList) => {
            return Promise.all(keyList.map((key) => {
                if (key !== CACHE_NAME) {
                    return caches.delete(key);
                }
            }));
        })
    );
});

// Fetch Event (Network First for API, Cache First for Assets)
self.addEventListener('fetch', (e) => {
    // Supabase API calls should go to network
    if (e.request.url.includes('supabase.co')) {
        return;
    }

    e.respondWith(
        caches.match(e.request).then((response) => {
            return response || fetch(e.request);
        })
    );
});
