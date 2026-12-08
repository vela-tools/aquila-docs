import type { ReactNode } from 'react';

import styles from './styles.module.css';

type Kind = 'aquila' | 'external';

type Area = 'browser' | 'server' | 'broker' | 'destination';

interface Party {
  area: Area;
  kind: Kind;
  name: string;
  caption: string;
}

const parties: Party[] = [
  {
    area: 'browser',
    kind: 'aquila',
    name: 'Aquila, in the browser',
    caption: 'Reads entity types and entities from the broker directly.',
  },
  {
    area: 'server',
    kind: 'aquila',
    name: 'Aquila server',
    caption:
      'Serves the app. Passes subscriptions to the broker, receives their notifications and keeps the history.',
  },
  {
    area: 'broker',
    kind: 'external',
    name: 'Context broker',
    caption: 'Stores the subscriptions and notifies the Aquila server.',
  },
  {
    area: 'destination',
    kind: 'external',
    name: 'Webhook, email or SMS',
    caption: 'Gets each notification from the Aquila server.',
  },
];

type Arrow = 'toServer' | 'toBroker' | 'toDestination';

const arrows: Arrow[] = ['toServer', 'toBroker', 'toDestination'];

export default function RelayShape(): ReactNode {
  return (
    <figure
      className={styles.shape}
      aria-label="The browser loads Aquila from the Aquila server and sends subscriptions through it to the context broker. The broker sends notifications to the Aquila server, which delivers them to a webhook, an email address or a phone number.">
      {parties.map((party) => (
        <div
          key={party.area}
          className={`${styles.node} ${styles[party.kind]} ${styles[party.area]}`}>
          <span className={styles.name}>{party.name}</span>
          <span className={styles.caption}>{party.caption}</span>
        </div>
      ))}
      {arrows.map((arrow) => (
        <span
          key={arrow}
          aria-hidden="true"
          className={`${styles.arrow} ${styles[arrow]}`}
        />
      ))}
    </figure>
  );
}
