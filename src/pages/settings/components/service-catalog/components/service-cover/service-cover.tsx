import { PictureOutlined } from '@ant-design/icons';
import { useState } from 'react';

import styles from './styles.module.css';
import type { ServiceCoverPropsInterface } from './types';

/**
 * Decorative cover photo of a catalog service (the name next to it carries the meaning).
 * A service without an image, or one that fails to load, shows a neutral placeholder.
 */
export const ServiceCover = (props: ServiceCoverPropsInterface) => {
  const { image, size } = props;
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const hasImage = image !== null && image !== failedImage;

  return (
    <div className={`${styles.cover} ${styles[size]}`} aria-hidden="true">
      {hasImage ? (
        <img
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
          className={styles.image}
          onError={() => {
            setFailedImage(image);
          }}
        />
      ) : (
        <PictureOutlined />
      )}
    </div>
  );
};
