---
title: Known limitations
sidebar_position: 5
description: "What this beta does not do yet: no logins, Scorpio only, the limits of relaying and of email and SMS alerts, and the subscription settings it cannot change"
keywords: ["known limitations", "beta", "Scorpio", "security"]
---

# Known limitations

Aquila is in beta and has not been independently audited. This page lists what this release does not do yet, so you can plan around it. The missing logins and the broker behaviour below are not vulnerabilities in Aquila: access control is the job of the broker and of the proxy in front of it.

:::danger[No logins]

Aquila has no logins of its own. Anyone who can open it can see and change every subscription on the brokers it reaches, read the notification history, and send alerts by email and SMS. Do not expose Aquila, or the brokers it uses, on a network you do not trust without an authenticating proxy in front of both.

:::

:::warning[Tested against Scorpio only]

Aquila has been tested against the Scorpio broker only. Scorpio cannot make some of the edits the NGSI-LD specification allows, and Aquila blocks those edits for every broker. [Broker compatibility](reference/broker-compatibility.md) lists them.

:::

## Subscriptions

**A field cannot be removed from an existing subscription.** Once a subscription has a description, a query, watched attributes or another optional value, the value can be changed but not emptied. Delete the subscription and create it again.

**Webhooks can't carry headers of their own.** You can't add custom headers or authentication to the notifications Aquila forwards, or deliver them over MQTT.

**An email or SMS describes one entity.** When a notification carries several entities, the email or SMS describes only the first one. The notification history keeps them all.

**Email and SMS read simple conditions only.** The summary names the condition when the query is a single comparison, such as `pH>8.5`. For a longer query, the email shows the query as it is, and may name another attribute than the one that changed.

**Older subscriptions aren't relayed.** Subscriptions created before this version, or outside Aquila, still notify their address directly, and don't appear in the notification history. Once you change its delivery address in the editor, Aquila relays it.

**Relayed subscriptions depend on the Aquila server.** While the server is down, the broker can't deliver their notifications, and counts them as failed. Losing the server's database has the same effect for good: keep `/data` on a volume and back it up, as [Deployment](deployment.md#data) describes.

**The list of brokers isn't shared fully.** The Aquila server keeps the brokers every browser adds, but a broker removed in one browser comes back when another browser that still has it opens Aquila.

**Subscriptions created outside Aquila are shown in part.** A geographic area other than a circle is shown as no geo filter, and setting a circle replaces it. Settings Aquila does not map, such as `temporalQ` and `datasetId`, are kept on the broker when you edit the subscription, but not shown.

**The list is read in full.** Aquila reads every subscription on the broker at once. There is no server-side paging, so a broker with a very large number of subscriptions takes longer to list.

## What comes next

The [roadmap](roadmap.md) says which of these are planned, short term or long term.
