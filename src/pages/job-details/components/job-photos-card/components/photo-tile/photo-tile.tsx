import { DeleteOutlined } from '@ant-design/icons';
import { Image } from 'antd';

import styles from './styles.module.css';
import type { PhotoTilePropsInterface } from './types';

/** Thumbnail that opens the full photo in the preview, with a delete button over its corner. */
export const PhotoTile = (props: PhotoTilePropsInterface) => {
  const { photo, alt, onDelete } = props;

  return (
    <div className={styles.tile}>
      <Image src={photo.thumb} preview={{ src: photo.src }} alt={alt} loading="lazy" />
      <button
        type="button"
        className={styles.deleteButton}
        aria-label={`Delete ${alt.toLowerCase()}`}
        onClick={() => onDelete(photo, alt)}
      >
        <DeleteOutlined aria-hidden />
      </button>
    </div>
  );
};
