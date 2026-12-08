---
title: Roadmap
sidebar_position: 6
description: "What comes next for Aquila, in the short term and in the long term"
keywords: ["roadmap", "notification history", "email", "SMS", "webhooks"]
---

# Roadmap

This is the current plan. Its order and scope may change.

## Short term

- Brokers set up once, on the server, instead of in every browser, and Aquila marks the subscriptions it made on the broker.
- Webhooks that carry notification headers or need authentication.
- A notification about several entities goes out as a single email or SMS that lists them.
- You can remove a value from a subscription. The server does it by rebuilding the subscription on the broker.
- Subscriptions that were deleted, changed or added directly on the broker show up in the list, along with expired ones, and Aquila offers to recreate them.
- Tenants can be set per broker.

Logins are not part of this. Anyone who can open Aquila will still see and edit every subscription.

## Long term

- Better handling of subscriptions created outside Aquila: a marker for settings Aquila doesn't show, and read-only display of geographic areas other than a circle.
- `temporalQ` and `datasetId` in the editor.
- Linked entities (`join`), if Scorpio supports them.
- `id` and `idPattern` entity selectors in the editor.
- OR groups in the condition builder. Text mode already accepts any query.
- MQTT endpoints.
- Context source subscriptions.
- Server-side paging for the subscription list.
- Logins and owners.
- Accessibility: keyboard access to the geographic region editor and the delete confirmation, including inside the subscription editor; an error message on every invalid field rather than just a red border; buttons named after the subscription they act on; and automated accessibility checks on every change.
