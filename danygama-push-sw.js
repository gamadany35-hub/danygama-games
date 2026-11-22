
/* Danygama Games Web Push Service Worker */
"use strict";

self.addEventListener("push", function(event) {
  let payload = {};

  if (event.data) {
    try {
      payload = event.data.json();
    } catch (_) {
      payload = { body: event.data.text() };
    }
  }

  const title = payload.title || "Danygama Games";

  const options = {
    body: payload.body || payload.message ||
      "Kuna taarifa mpya kutoka Danygama Games.",

    icon: payload.icon || "./favicon.png",
    badge: payload.badge || "./favicon.png",

    data: {
      url: payload.url || "./"
    },

    renotify: false,
    tag: payload.tag || "danygama-games-notification"
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener("notificationclick", function(event) {
  event.notification.close();

  const target = new URL(
    event.notification.data && event.notification.data.url
      ? event.notification.data.url
      : "./",
    self.location.origin
  );

  if (target.origin !== self.location.origin) {
    target.href = self.registration.scope;
  }

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then(function(windowClients) {

      for (const client of windowClients) {
        if (new URL(client.url).origin === self.location.origin) {
          client.navigate(target.href);
          return client.focus();
        }
      }

      return clients.openWindow(target.href);
    })
  );
});
