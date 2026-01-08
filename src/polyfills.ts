import 'zone.js'; // ✅ required by Angular

// SockJS / STOMP fix
(globalThis as any).global = globalThis;
