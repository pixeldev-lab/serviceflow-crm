import { LockOutlined, PictureOutlined } from '@ant-design/icons';

import styles from './styles.module.css';
import type { EmptyGroupTilePropsInterface } from './types';

/** Takes the place of the photos in a group that has none and where none can be added. */
export const EmptyGroupTile = (props: EmptyGroupTilePropsInterface) => {
  const { text, isLocked } = props;
  const Icon = isLocked ? LockOutlined : PictureOutlined;

  return (
    <div className={styles.tile}>
      <Icon aria-hidden className={styles.icon} />
      <span className={styles.text}>{text}</span>
    </div>
  );
};
