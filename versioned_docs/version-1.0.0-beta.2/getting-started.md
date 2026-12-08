---
title: Getting started
sidebar_position: 1
description: "From nothing to a subscription that delivers its first notification, with a local Scorpio broker and a test receiver"
keywords:
  [
    "install",
    "quick start",
    "Docker",
    "Docker Compose",
    "Scorpio",
    "first subscription",
    "notification history",
  ]
---

# Getting started

This page takes you from nothing to a subscription that delivers a notification. It runs a local Scorpio broker, a small notification receiver and Aquila with Docker Compose. Every address on this page is on your own machine.

## What you need

- Docker with Compose.
- `git` and `curl`.
- A current version of Chrome, Edge, Firefox or Safari.

## 1. Start the stack

The Aquila repository has a Compose file that starts Scorpio, its database, a receiver that records every notification sent to it, and, with the `app` profile, Aquila itself, built from the repository:

```bash
git clone https://github.com/vela-tools/aquila.git
cd aquila/docker
docker compose --profile app up -d --build
```

The first run builds the Aquila image, which takes a few minutes.

Scorpio takes a minute to start. It is ready when this request prints `200`:

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:9090/ngsi-ld/v1/types
```

The receiver's page is at http://localhost:8099. It lists the notifications it has received and refreshes every five seconds.

The broker is published on port 9090, the receiver on 8099 and Aquila on 2362. If a port is already in use on your machine, pick another one with `SCORPIO_PORT` (broker), `RECEIVER_PORT` (receiver) or `AQUILA_PORT` (Aquila), for example `SCORPIO_PORT=9091 docker compose --profile app up -d`. Then use that port wherever this page says 9090, 8099 or 2362. With another broker port, also set `AQUILA_BROKER_URL=http://localhost:9091/ngsi-ld/v1`, so Aquila opens the right broker.

## 2. Create an entity

Give the broker something to watch, a water quality reading with a `pH` of 7.2:

```bash
curl -i -X POST http://localhost:9090/ngsi-ld/v1/entities \
  -H 'Content-Type: application/json' \
  -d '{"id":"urn:ngsi-ld:WaterQualityObserved:demo","type":"WaterQualityObserved","pH":{"type":"Property","value":7.2}}'
```

The broker answers `201 Created`.

## 3. Open Aquila

Open http://localhost:2362. The header shows "Local Scorpio" as the selected broker, with its connection status. The broker URL, `http://localhost:9090/ngsi-ld/v1`, is the address your browser uses to reach the broker. The Compose file already allows the origin `http://localhost:2362` in Scorpio's CORS settings.

The Compose file also sets the two addresses that differ inside its network: Scorpio reaches the Aquila server at `http://aquila:2361`, and the Aquila server reaches Scorpio at `http://scorpio:9090`. [Deployment](deployment.md#the-network) explains both.

The **Entity explorer** tab now lists the type `WaterQualityObserved`, the entity, and its `pH` attribute.

## 4. Create a subscription

On the **Subscriptions** tab, press **Add subscription** and fill in:

| Field            | Value                            |
| ---------------- | -------------------------------- |
| Name             | `pH too high`                    |
| Deliver by       | Webhook                          |
| Notification URI | `http://receiver:8099/notify/ph` |
| Entity types     | `WaterQualityObserved`           |
| Conditions       | `pH`, `>`, `8.5`                 |

![The New subscription dialog, with empty name, notification URI, entity types and query fields](./assets/editor-new.png)

Leave everything else as it is and press **Create subscription**. The subscription appears in the list as active.

**Deliver by** only appears when the server has email or SMS set up. Without them, the editor shows the notification URI alone.

The notification URI uses the name `receiver`, not `localhost`. The Aquila server forwards the notification from inside the Compose network, where `localhost` is the server's own container and the receiver is reachable by its service name. The last part of the path, `ph`, is a tag the receiver shows next to each notification.

You can also start from the data: pick the `pH` attribute in the entity explorer, and the editor opens with the type and the attribute already filled in.

## 5. Trigger it

Raise the `pH` above the threshold:

```bash
curl -i -X PATCH http://localhost:9090/ngsi-ld/v1/entities/urn:ngsi-ld:WaterQualityObserved:demo/attrs \
  -H 'Content-Type: application/json' \
  -d '{"pH":{"type":"Property","value":9.1}}'
```

The broker answers `204 No Content`. Within a few seconds the broker notifies Aquila, Aquila forwards the notification, and the receiver's page shows it tagged `ph`, carrying the entity with its new `pH`. In Aquila, the subscription's **Delivery** column shows when the broker last notified, and one notification sent.

Open the **Notification history** tab. It lists the notification as delivered, with its time, its subscription and the payload the broker sent.

Set the `pH` back to 7.0 with the same request. Nothing new arrives: the condition is checked against the entity after the change, and a change that makes an entity stop matching sends nothing.

## 6. See a failing delivery

Edit the subscription and change its notification URI to `http://receiver:8099/notify/ph?status=500`. The receiver now answers every notification with an error. Raise the `pH` again: the notification history lists the notification as failed, and the **Delivery** column marks the subscription as **Failing**, with the time of the last failure. Aquila tells the broker that the delivery failed, so the broker counts it as a failure too.

## 7. Email and SMS

To try alerts by email or SMS, give the stack the credentials of the providers before you start it, as [Email and SMS](deployment.md#email-and-sms) describes, for example:

```bash
SCW_SECRET_KEY=... SCW_PROJECT_ID=... MAIL_FROM=alerts@example.com \
  docker compose --profile app up -d
```

The editor then offers **Deliver by** with **Email**, and an alert for the subscription arrives as an email that names the entity, the attribute, its value and the condition.

## Clean up

Stop the stack, and delete its data, from the `docker` directory:

```bash
docker compose --profile app down -v
```

## Next

- Point Aquila at your own broker: [Deployment](deployment.md) covers the image, its configuration, email and SMS, and the CORS and network settings the broker needs.
- [The subscription editor](guides/subscription-editor.md) explains every field, and how the conditions, the watched attributes and the triggers decide when a notification is sent.
- [Known limitations](known-limitations.md) lists what this beta does not do yet.
