import { Avatar } from 'antd';

import { getInitials } from '@/helpers';

import styles from './styles.module.css';
import type { ClientAvatarPropsInterface } from './types';

/** Initials avatar; commercial clients get a square, residential a circle. */
export const ClientAvatar = (props: ClientAvatarPropsInterface) => {
  const { name, type, size = 36 } = props;

  return (
    <Avatar
      size={size}
      shape={type === 'commercial' ? 'square' : 'circle'}
      className={type === 'commercial' ? styles.commercial : styles.residential}
      aria-hidden="true"
    >
      {getInitials(name)}
    </Avatar>
  );
};
