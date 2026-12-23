/// <reference lib="webworker" />
import { clientsClaim } from "workbox-core";
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from "workbox-precaching";
import { NavigationRoute, registerRoute } from "workbox-routing";

declare const self: ServiceWorkerGlobalScope;

type PushNotice = { title: string; body: string; url?: string; tag?: string };
// Chrome supports renotify, but TypeScript's DOM lib dropped it.
type ShownOptions = NotificationOptions & { renotify?: boolean };

self.skipWaiting();
clientsClaim();
cleanupOutdatedCaches();
const files = self.__WB_MANIFEST;
precacheAndRoute(files);
// Without this route only "/" opens offline. The dev server has no files.
if (files.length > 0) {
  registerRoute(new NavigationRoute(createHandlerBoundToURL("index.html"), { denylist: [/^\/(api\/|sitemap\.xml|robots\.txt)/] }));
}

self.addEventListener("push", (event) => {
  const notice: PushNotice = event.data?.json() ?? { title: "Lichtpuntje", body: "" };
  const options: ShownOptions = {
    body: notice.body,
    icon: "/notification-192.png",
    badge: "/badge-96.png",
    tag: notice.tag,
    renotify: notice.tag !== undefined,
    data: { url: notice.url ?? "/" },
  };
  event.waitUntil(self.registration.showNotification(notice.title, options));
});

self.addEventListener("notificationclick", (event) => {
  const url: string = event.notification.data?.url ?? "/";
  event.waitUntil(
    Promise.all([
      self.registration.getNotifications().then((open) => open.forEach((notification) => notification.close())),
      self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
        const open = windows.find((w) => new URL(w.url).pathname === url);
        return open ? open.focus() : self.clients.openWindow(url);
      }),
    ]),
  );
});
