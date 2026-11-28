import { MailOutlined, PhoneOutlined, UserOutlined } from '@ant-design/icons';
import { Card, Tag, Typography } from 'antd';

import { WrappableEmail } from '@/components';
import { formatDate, toTelHref } from '@/helpers';

import styles from './styles.module.css';
import type { ClientContactCardPropsInterface } from './types';

export const ClientContactCard = (props: ClientContactCardPropsInterface) => {
  const { client } = props;

  return (
    <Card title="Contact" className={styles.card}>
      <ul className={styles.list}>
        <li className={styles.item}>
          <UserOutlined aria-hidden="true" className={styles.icon} />
          <span>{client.contactName}</span>
        </li>
        <li className={styles.item}>
          <MailOutlined aria-hidden="true" className={styles.icon} />
          <a href={`mailto:${client.email}`}>
            <WrappableEmail email={client.email} />
          </a>
        </li>
        <li className={styles.item}>
          <PhoneOutlined aria-hidden="true" className={styles.icon} />
          <a href={toTelHref(client.phone)}>{client.phone}</a>
        </li>
      </ul>
      {client.tags.length > 0 && (
        <div className={styles.tags}>
          {client.tags.map((tag) => (
            <Tag key={tag} variant="filled">
              {tag}
            </Tag>
          ))}
        </div>
      )}
      {client.notes && (
        <div className={styles.notes}>
          <Typography.Text type="secondary" className={styles.label}>
            Notes
          </Typography.Text>
          <Typography.Paragraph className={styles.notesText}>{client.notes}</Typography.Paragraph>
        </div>
      )}
      <Typography.Text type="secondary" className={styles.since}>
        Client since {formatDate(client.createdAt)}
      </Typography.Text>
    </Card>
  );
};
