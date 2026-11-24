import { PlusOutlined } from '@ant-design/icons';
import { useRef } from 'react';
import type { ChangeEvent } from 'react';

import { PHOTO_ACCEPT } from '../../constants';
import styles from './styles.module.css';
import type { AddPhotoTilePropsInterface } from './types';

/** A tile in the photo grid that opens the file picker (several files at once). */
export const AddPhotoTile = (props: AddPhotoTilePropsInterface) => {
  const { label, isLarge, buttonRef, onFiles } = props;
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])];
    // Picking the same file again must fire `change` again.
    event.target.value = '';

    if (files.length > 0) {
      onFiles(files);
    }
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={`${styles.tile} ${isLarge ? styles.large : ''}`}
        aria-label={label}
        onClick={() => inputRef.current?.click()}
      >
        <PlusOutlined aria-hidden className={styles.icon} />
        <span aria-hidden>Add photo</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={PHOTO_ACCEPT}
        multiple
        hidden
        tabIndex={-1}
        aria-hidden
        onChange={handleChange}
      />
    </>
  );
};
