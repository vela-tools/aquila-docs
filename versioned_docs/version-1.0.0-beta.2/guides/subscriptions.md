---
title: Subscriptions
sidebar_position: 2
description: "The subscription list: what each column shows, delivery state, pausing, resuming and deleting, and the notification history"
keywords: ["subscriptions", "delivery", "timesSent", "timesFailed", "pause", "notification history"]
---

# Subscriptions

The **Subscriptions** tab lists every subscription on the selected broker, whether Aquila created it or not. Above the tabs, three counts summarise the broker: the number of subscriptions, how many of them are active, and how many notifications the broker has sent in total, the sum of each subscription's `timesSent`.

## The list

![The subscription list, showing types, conditions, watched attributes, notification URI and delivery state for each subscription](../assets/list-1600x800.png)

Each row is one subscription, as the broker reports it:

| Column | Shows |
| --- | --- |
| Status | Active, paused or expired |
| Name | The name, the description and the subscription's id |
| Types | The entity types it watches. "+ id selectors" means it also selects entities by id or id pattern |
| Condition | The query and the geographic circle, if any |
| Watched | The watched attributes |
| Expires | When the subscription expires |
| Notification | Where the alerts go, the format, and the payload options. For a subscription Aquila relays, this is the address you chose, not the Aquila server's |
| Delivery | When the broker last notified, how many notifications were sent and how many failed, and the last failure |

## Delivery state

The **Delivery** column is how you tell whether a subscription works. The broker counts every notification it sends, and every one that fails. When the last notification failed, the row is marked **Failing**.

For a subscription Aquila relays, the broker sends each notification to the Aquila server, and the server tells the broker whether it delivered it. A notification counts as failed when the webhook could not be reached or answered with an error, or when the email or SMS could not be sent. It also counts as failed when the broker could not reach the Aquila server at all.

A failing subscription usually means the webhook cannot be reached from the Aquila server, or the service behind it answers with an error. The [notification history](#notification-history) says which. Fix the address or the service, and the mark clears once a notification is delivered again.

## Editing, pausing and deleting

Each row has three actions:

- **Edit** opens the [subscription editor](subscription-editor.md) with the subscription.
- **Pause** stops the broker from sending notifications for the subscription, and **Activate** turns them back on. A paused subscription keeps its settings and its delivery counts. An expired subscription can't be paused or activated; to bring it back, edit it and set its expiry to a date in the future.
- **Delete** removes the subscription from the broker after you confirm.

## Subscriptions Aquila cannot read completely

A subscription can hold a value Aquila cannot read, for example a `throttling` that is not a number, which Scorpio can leave behind after a change it rejected. Such a subscription stays in the list, marked "Can't read" with the members Aquila left out, and those fields are locked in the editor. The rest of the subscription can still be edited.

Subscriptions created by other tools can also hold settings the editor does not show, such as `temporalQ` or `datasetId`. Aquila keeps them on the broker when you edit the subscription. [NGSI-LD subscription support](../reference/ngsi-ld-support.md) lists which members are shown, which are kept, and which are read-only.

## Notification history

The **Notification history** tab lists the notifications the Aquila server received for the selected broker, newest first:

| Column | Shows |
| --- | --- |
| Time | When the Aquila server received the notification |
| Subscription | The subscription it belongs to |
| Status | Delivered or failed |
| Source | Where the record comes from, `aquila` for the Aquila server |
| Payload | The notification as the broker sent it, with the entities that matched |

It holds only the subscriptions Aquila relays: those created through Aquila, and older ones whose delivery address you have changed in Aquila since. Notifications are kept for 30 days by default; the administrator can change that, as [Deployment](../deployment.md#data) describes.
