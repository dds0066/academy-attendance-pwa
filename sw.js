// 학원 출석 관리 PWA 서비스 워커
const CACHE_NAME = 'academy-attendance-v1.0.0';
const urlsToCache = [
  './',
  './index.html',
  './app.js',
  './manifest.json',
  'https://cdn.tailwindcss.com',
  'https://unpkg.com/react@18/umd/react.production.min.js',
  'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js',
  'https://unpkg.com/lucide-react@latest/dist/umd/lucide-react.js'
];

// 설치 이벤트 - 캐시 생성
self.addEventListener('install', event => {
  console.log('📦 서비스 워커 설치 중...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('✅ 캐시 생성 완료:', CACHE_NAME);
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        console.log('📁 리소스 캐싱 완료');
        // 즉시 활성화
        return self.skipWaiting();
      })
      .catch(error => {
        console.error('❌ 캐시 생성 실패:', error);
      })
  );
});

// 활성화 이벤트 - 이전 캐시 정리
self.addEventListener('activate', event => {
  console.log('🚀 서비스 워커 활성화');
  
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          // 현재 버전이 아닌 캐시 삭제
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ 이전 캐시 삭제:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('✨ 서비스 워커 활성화 완료');
      // 모든 클라이언트 즉시 제어
      return self.clients.claim();
    })
  );
});

// 네트워크 요청 가로채기 - 캐시 우선 전략
self.addEventListener('fetch', event => {
  // GET 요청만 처리
  if (event.request.method !== 'GET') {
    return;
  }

  // Chrome extension 요청 무시
  if (event.request.url.startsWith('chrome-extension://')) {
    return;
  }

  // DevTools 요청 무시
  if (event.request.url.includes('webpack-dev-server')) {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // 캐시된 버전이 있으면 반환
        if (response) {
          console.log('📋 캐시에서 제공:', event.request.url);
          return response;
        }

        // 캐시에 없으면 네트워크에서 가져와서 캐시에 저장
        return fetch(event.request).then(
          response => {
            // 유효한 응답인지 확인
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // 응답 복제 (스트림은 한 번만 사용 가능)
            const responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then(cache => {
                // 동적으로 캐시에 추가
                if (shouldCache(event.request.url)) {
                  console.log('💾 새 리소스 캐싱:', event.request.url);
                  cache.put(event.request, responseToCache);
                }
              });

            return response;
          }
        ).catch(() => {
          // 오프라인 시 기본 페이지 제공
          if (event.request.destination === 'document') {
            return caches.match('./index.html');
          }
        });
      })
  );
});

// 캐시할 리소스인지 판단
function shouldCache(url) {
  // CDN 리소스
  if (url.includes('cdn.tailwindcss.com') || 
      url.includes('unpkg.com') || 
      url.includes('lucide-react')) {
    return true;
  }
  
  // 앱 파일
  if (url.includes('app.js') || 
      url.includes('manifest.json') || 
      url.includes('index.html')) {
    return true;
  }
  
  return false;
}

// 메시지 이벤트 - 클라이언트와 통신
self.addEventListener('message', event => {
  console.log('📨 메시지 수신:', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  // 캐시 상태 확인
  if (event.data && event.data.type === 'GET_CACHE_STATUS') {
    caches.keys().then(cacheNames => {
      event.ports[0].postMessage({
        type: 'CACHE_STATUS',
        caches: cacheNames,
        currentCache: CACHE_NAME
      });
    });
  }
  
  // 캐시 수동 업데이트
  if (event.data && event.data.type === 'UPDATE_CACHE') {
    event.waitUntil(
      caches.open(CACHE_NAME).then(cache => {
        return cache.addAll(urlsToCache);
      }).then(() => {
        event.ports[0].postMessage({
          type: 'CACHE_UPDATED',
          success: true
        });
      }).catch(error => {
        event.ports[0].postMessage({
          type: 'CACHE_UPDATED',
          success: false,
          error: error.message
        });
      })
    );
  }
});

// 백그라운드 동기화 (지원되는 경우)
self.addEventListener('sync', event => {
  console.log('🔄 백그라운드 동기화 이벤트:', event.tag);
  
  if (event.tag === 'background-sync') {
    event.waitUntil(doBackgroundSync());
  }
});

// 백그라운드 동기화 실행
async function doBackgroundSync() {
  try {
    console.log('🔄 백그라운드 동기화 시작');
    
    // 여기에 오프라인 중에 저장된 데이터를 서버와 동기화하는 로직을 추가할 수 있습니다
    // 현재는 로컬 저장소만 사용하므로 별도 동기화가 필요하지 않습니다
    
    console.log('✅ 백그라운드 동기화 완료');
  } catch (error) {
    console.error('❌ 백그라운드 동기화 실패:', error);
    throw error;
  }
}

// Push 알림 (나중에 확장 가능)
self.addEventListener('push', event => {
  console.log('📱 Push 메시지 수신:', event);
  
  const options = {
    body: event.data ? event.data.text() : '새로운 알림이 있습니다.',
    icon: './icon-192x192.png',
    badge: './icon-96x96.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: '확인',
        icon: './icon-96x96.png'
      },
      {
        action: 'close',
        title: '닫기',
        icon: './icon-96x96.png'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification('학원 출석 관리', options)
  );
});

// 알림 클릭 처리
self.addEventListener('notificationclick', event => {
  console.log('🔔 알림 클릭:', event);
  
  event.notification.close();
  
  if (event.action === 'explore') {
    // 앱 열기
    event.waitUntil(
      clients.openWindow('./')
    );
  } else if (event.action === 'close') {
    // 알림만 닫기
    console.log('알림 닫기');
  } else {
    // 기본 동작: 앱 열기
    event.waitUntil(
      clients.openWindow('./')
    );
  }
});

// 앱 업데이트 확인
self.addEventListener('fetch', event => {
  // 메인 HTML 파일 요청 시 업데이트 확인
  if (event.request.destination === 'document') {
    event.waitUntil(
      checkForUpdates()
    );
  }
});

// 업데이트 확인 함수
async function checkForUpdates() {
  try {
    const cache = await caches.open(CACHE_NAME);
    const cachedResponse = await cache.match('./index.html');
    
    if (cachedResponse) {
      // 네트워크에서 최신 버전 확인
      const networkResponse = await fetch('./index.html');
      
      if (networkResponse.ok) {
        const cachedText = await cachedResponse.text();
        const networkText = await networkResponse.text();
        
        // 내용이 다르면 업데이트 알림
        if (cachedText !== networkText) {
          console.log('🆕 새 버전 감지');
          
          // 클라이언트에게 업데이트 알림
          const clients = await self.clients.matchAll();
          clients.forEach(client => {
            client.postMessage({
              type: 'NEW_VERSION_AVAILABLE'
            });
          });
        }
      }
    }
  } catch (error) {
    console.log('업데이트 확인 실패:', error);
  }
}

// 에러 핸들링
self.addEventListener('error', event => {
  console.error('🚨 서비스 워커 에러:', event.error);
});

self.addEventListener('unhandledrejection', event => {
  console.error('🚨 처리되지 않은 Promise 거부:', event.reason);
  event.preventDefault();
});

// 서비스 워커 상태 로깅
console.log('🔧 서비스 워커 스크립트 로드됨');
console.log('📦 캐시 이름:', CACHE_NAME);
console.log('📁 캐시할 파일 수:', urlsToCache.length);

// 디버그 정보
if ('serviceWorker' in navigator) {
  console.log('✅ 서비스 워커 지원됨');
} else {
  console.log('❌ 서비스 워커 지원되지 않음');
}

// 설치 후 즉시 활성화
self.addEventListener('install', () => {
  console.log('⚡ 서비스 워커 즉시 활성화 요청');
  self.skipWaiting();
});

// PWA 설치 관련 이벤트
self.addEventListener('appinstalled', event => {
  console.log('📱 PWA 설치 완료');
});

// 네트워크 상태 변경 감지
self.addEventListener('online', event => {
  console.log('🌐 온라인 상태로 변경');
});

self.addEventListener('offline', event => {
  console.log('📵 오프라인 상태로 변경');
});