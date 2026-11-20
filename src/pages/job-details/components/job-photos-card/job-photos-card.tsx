import { Card, Image, Typography } from 'antd';

import { EmptyState } from '@/components';

import { getPhotoAlt } from './helpers';
import styles from './styles.module.css';
import type { JobPhotosCardPropsInterface } from './types';

export const JobPhotosCard = (props: JobPhotosCardPropsInterface) => {
  const { photos } = props;
  const groups = [
    { key: 'before', label: 'Before', items: photos.before },
    { key: 'after', label: 'After', items: photos.after },
  ].filter((group) => group.items.length > 0);

  return (
    <Card title="Before & after">
      {groups.length === 0 ? (
        <EmptyState
          illustration="photos"
          title="No photos for this job"
          description="Crews add before and after photos from the field."
          isCompact
        />
      ) : (
        // One preview group, so the full-screen view moves from "before" to "after".
        <Image.PreviewGroup>
          <div className={styles.groups}>
            {groups.map((group) => (
              <div key={group.key} className={styles.group}>
                <Typography.Text type="secondary">{group.label}</Typography.Text>
                <div className={styles.grid}>
                  {group.items.map((photo, index) => (
                    <Image
                      key={photo.id}
                      src={photo.thumb}
                      preview={{ src: photo.src }}
                      alt={getPhotoAlt(group.label, index, group.items.length)}
                      loading="lazy"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Image.PreviewGroup>
      )}
    </Card>
  );
};
