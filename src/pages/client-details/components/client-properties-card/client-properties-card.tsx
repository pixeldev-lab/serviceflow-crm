import { EnvironmentOutlined } from '@ant-design/icons';
import { Card, Typography } from 'antd';

import { pluralize } from '@/helpers';

import styles from './styles.module.css';
import type { ClientPropertiesCardPropsInterface } from './types';

const AREA_FORMAT = new Intl.NumberFormat('en-US');

export const ClientPropertiesCard = (props: ClientPropertiesCardPropsInterface) => {
  const { properties } = props;

  return (
    <Card title={pluralize(properties.length, 'Property', 'Properties')} className={styles.card}>
      <ul className={styles.list}>
        {properties.map((property) => (
          <li key={property.id} className={styles.property}>
            <div className={styles.photo} aria-hidden="true">
              {property.photo ? (
                <img src={property.photo} alt="" loading="lazy" className={styles.image} />
              ) : (
                <EnvironmentOutlined />
              )}
            </div>
            <div className={styles.text}>
              <Typography.Text strong>{property.label}</Typography.Text>
              <Typography.Text type="secondary">
                {property.street}, {property.city}, {property.state} {property.zip}
              </Typography.Text>
              <Typography.Text type="secondary" className={styles.meta}>
                {AREA_FORMAT.format(property.areaSqft)} sq ft ·{' '}
                {pluralize(property.jobsCount, 'job')}
              </Typography.Text>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
};
