---
title: Deployment
sidebar_position: 2
description: "The container image, verifying it, its configuration, its data, email and SMS, and what the broker and the network need"
keywords: ["container image", "GHCR", "Docker", "cosign", "configuration", "CORS", "email", "SMS", "Scaleway", "GatewayAPI", "content security policy"]
---

# Deployment

Aquila ships as a container image, `ghcr.io/vela-tools/aquila`. The image runs the Aquila server, a Node.js service, as an unprivileged user on port 2361. The server serves the application, passes subscriptions on to the brokers, receives their notifications and delivers them. It keeps its data in a SQLite database inside the container, so there is no database server to provision. [How Aquila works](index.mdx#how-aquila-works) shows how the parts connect.

## Run the image

```bash
docker run -p 2361:2361 \
  -v aquila-data:/data \
  -e AQUILA_BROKER_URL=https://broker.example.com/ngsi-ld/v1 \
  -e AQUILA_BROKER_NAME="My broker" \
  -e AQUILA_PUBLIC_URL=https://aquila.example.com \
  ghcr.io/vela-tools/aquila:latest
```

The image has a health check that asks the server, at `/api/health`, whether its database answers.

## Verify the image

Every image is signed and carries a build provenance attestation. Verify both before running it:

```bash
cosign verify ghcr.io/vela-tools/aquila:latest \
  --certificate-identity-regexp '^https://github.com/vela-tools/aquila/' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
gh attestation verify oci://ghcr.io/vela-tools/aquila:latest --repo vela-tools/aquila
```

## Configuration

The server reads its configuration from environment variables when the container starts. Changing one needs a restart of the container, not a new image. A value the server cannot read, such as a port that is not a number, stops it at start with a message that says which variable is wrong.

| Variable | Default | Purpose |
| --- | --- | --- |
| `AQUILA_BROKER_URL` | `http://localhost:9090/ngsi-ld/v1` | The NGSI-LD API of the broker selected on first load, as the browser reaches it |
| `AQUILA_BROKER_NAME` | `Local broker` | The name shown for that broker |
| `AQUILA_PUBLIC_URL` | the address the browser opened Aquila at | The address the brokers reach the Aquila server at. See [The network](#the-network) |
| `AQUILA_BROKER_URL_MAP` | empty | Comma-separated `from=to` URL prefixes, for brokers the server reaches at another address than the browsers do. See [The network](#the-network) |
| `AQUILA_ALLOWED_BROKER_URLS` | empty, every http(s) URL | Comma-separated URL prefixes the brokers may start with |
| `AQUILA_ALLOWED_ENDPOINT_URLS` | empty, every http(s) URL | Comma-separated URL prefixes the webhooks may start with |
| `AQUILA_NOTIFICATION_RETENTION_DAYS` | `30` | Days the notification history is kept; `0` keeps it for good |
| `AQUILA_TIME_ZONE` | `UTC` | The IANA time zone of the times in emails, such as `Europe/Ljubljana` |
| `PORT` | `2361` | The port the server listens on inside the container |

The email and SMS variables are in [Email and SMS](#email-and-sms).

`AQUILA_BROKER_NAME` and `AQUILA_BROKER_URL` set only the first broker. The server serves them as `/config.json`, which the application loads when it opens. Users add, edit and remove brokers in the application, as [Brokers](guides/brokers.md) describes.

## Data

The server keeps its data in `/data/aquila.db`, a SQLite database:

- the brokers users have added;
- for every subscription it relays, the address the user chose, which the broker never sees;
- the notification history.

Mount a volume at `/data`, as in the example above. Without one, the data is lost when the container is removed, and the subscriptions Aquila relays stop delivering: the broker keeps sending their notifications to the server, which no longer knows where they go.

To back up the database, copy `aquila.db` while the container is stopped. The server updates its database schema itself when it starts, so an upgrade needs nothing more than the new image on the same volume.

The server removes notifications older than `AQUILA_NOTIFICATION_RETENTION_DAYS` from the history when it starts, and every hour after that.

## The network

Three parties call each other, each from its own network:

| Caller | Calls | At |
| --- | --- | --- |
| The browser | The broker, for entity types and entities | The broker URL, as the user entered it |
| The Aquila server | The broker, for subscriptions | The broker URL, or the address `AQUILA_BROKER_URL_MAP` maps it to |
| The broker | The Aquila server, with every notification | `AQUILA_PUBLIC_URL` |
| The Aquila server | The webhooks of the subscriptions | Their notification URIs |

**`AQUILA_PUBLIC_URL`** is the address the broker reaches the Aquila server at. Aquila writes it into every subscription it creates, as `<AQUILA_PUBLIC_URL>/api/notify/<id>`. Without it, Aquila uses the address the browser opened it at, which works only when the broker reaches Aquila at the same address. Set it in any deployment where the broker runs elsewhere. Changing it later does not change the subscriptions already on the broker: edit their notification URI, or create them again, to move them to the new address.

**`AQUILA_BROKER_URL_MAP`** is for a broker the browsers and the server reach at different addresses. In the Compose stack of the repository, the browser reaches Scorpio at `http://localhost:9090/` on the host, and the server at `http://scorpio:9090/` in the Compose network, so the map is:

```sh
AQUILA_BROKER_URL_MAP=http://localhost:9090/=http://scorpio:9090/
```

The server replaces the first prefix with the second in every broker URL that starts with it.

The broker reports a notification as delivered only when the Aquila server delivered it. The server answers the broker with `204` when the webhook, the email provider or the SMS provider took the notification, and with `502` when it did not, so the **Delivery** column in Aquila stays true. If the Aquila server is down, the broker cannot deliver the notifications of the subscriptions it relays, and counts them as failed.

## Email and SMS

The server sends emails through [Scaleway Transactional Email](https://www.scaleway.com/en/transactional-email-tem/) and SMS through [GatewayAPI](https://gatewayapi.eu/), both in the EU. Each one is off until its variables are set. The editor offers only the channels the server has set up.

| Variable | Purpose |
| --- | --- |
| `SCW_SECRET_KEY` | Secret key of a Scaleway API key allowed to send emails |
| `SCW_PROJECT_ID` | The Scaleway project that holds the email domain |
| `MAIL_FROM` | The sender address, on a domain set up in Scaleway |
| `SCW_REGION` | The Scaleway region, `fr-par` by default |
| `GWA_API_KEY` | A GatewayAPI API token |

Email needs `SCW_SECRET_KEY`, `SCW_PROJECT_ID` and `MAIL_FROM` together; with only some of them, the server does not start. SMS needs `GWA_API_KEY` alone, and goes out with the sender name "Aquila".

The two secrets can also be read from files, for Docker or Kubernetes secrets: set `SCW_SECRET_KEY_FILE` or `GWA_API_KEY_FILE` to the path of the file instead.

An email says which subscription set off the alert, the entity, its type, the attribute and its value against the condition, and the time, in `AQUILA_TIME_ZONE`. An SMS is one short line with the subscription's name, the attribute and its value.

## What the broker needs

**CORS.** The browser still reads entity types and entities from the broker directly, so the broker has to allow Aquila's origin, the scheme, host and port Aquila is opened from, in its CORS settings. Without it, the browser blocks every response from the broker. The broker also has to expose the `Link` and `NGSILD-Results-Count` response headers, which carry the JSON-LD context of an answer and the number of matching entities. Otherwise the browser hides them from Aquila. Scorpio takes these settings as environment variables:

```sh
QUARKUS_HTTP_CORS_ENABLED=true
QUARKUS_HTTP_CORS_ORIGINS=https://aquila.example.com
QUARKUS_HTTP_CORS_EXPOSED_HEADERS=Link,NGSILD-Results-Count
```

**A way to reach Aquila.** The broker sends every notification to the Aquila server, at `AQUILA_PUBLIC_URL`. That address has to be reachable from the broker.

**NGSI-LD v1.9.1.** Aquila writes subscriptions as ETSI GS CIM 009 v1.9.1 defines them. It has been tested against Scorpio only. Where Scorpio differs from the specification, Aquila blocks the edits it would apply incorrectly, for every broker. [Broker compatibility](reference/broker-compatibility.md) lists them.

## Network and access

:::danger[Aquila has no logins]

Anyone who can open Aquila can see and change every subscription on the brokers it reaches, read the notification history, and send alerts by email and SMS at your expense. Do not expose Aquila, or the brokers it uses, on a network you do not trust without an authenticating proxy in front of both. Leave `/api/notify/` reachable for the brokers, which do not log in.

:::

The Aquila server calls brokers and webhooks that users enter, from its own network. While `AQUILA_ALLOWED_BROKER_URLS` and `AQUILA_ALLOWED_ENDPOINT_URLS` are unset, it calls any http(s) address, and logs a warning at start. Where its network holds services the users should not reach, set both to the URL prefixes it may call, for example:

```sh
AQUILA_ALLOWED_BROKER_URLS=https://broker.example.com/
AQUILA_ALLOWED_ENDPOINT_URLS=https://hooks.example.com/,https://alerts.example.org/
```

The server then refuses a broker or a webhook outside the lists. A broker it refuses can still be browsed in the entity explorer, but its subscriptions cannot be listed or changed.

The server sends a content security policy that lets Aquila load scripts, styles, fonts and images only from itself. Network requests from the browser are allowed to any `http` or `https` address, since users can add any broker they like.

## Browsers

Aquila supports current versions of Chrome, Edge, Firefox and Safari.
