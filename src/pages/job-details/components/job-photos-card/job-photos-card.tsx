import { App, Card, Image, Spin, Typography } from 'antd';
import { useRef, useState } from 'react';
import {
  JOB_PHOTO_ADD_ERROR_MESSAGES,
  JOB_PHOTO_GROUPS,
  JOB_PHOTO_LIMITS,
} from '@shared/constants';
import { getJobPhotoAddError } from '@shared/helpers';
import type { JobPhotoGroupType, JobPhotoInterface } from '@shared/types';

import { useAddJobPhotoMutation, useDeleteJobPhotoMutation } from '@/api';
import { EmptyState } from '@/components';
import { focusPageHeading, pluralize } from '@/helpers';
import { useToast } from '@/hooks';

import { AddPhotoTile, EmptyGroupTile, PhotoTile } from './components';
import { EMPTY_PENDING, PHOTO_GROUP_LABELS } from './constants';
import { getPhotoAlt, PhotoPrepareError, preparePhoto } from './helpers';
import styles from './styles.module.css';
import type { JobPhotosCardPropsInterface, PendingUploadsType } from './types';

export const JobPhotosCard = (props: JobPhotosCardPropsInterface) => {
  const { job } = props;
  const { photos } = job;
  const { modal } = App.useApp();
  const toast = useToast();
  const { mutateAsync: addPhoto } = useAddJobPhotoMutation(job.id);
  const { mutateAsync: deletePhoto } = useDeleteJobPhotoMutation();
  const [pending, setPending] = useState<PendingUploadsType>(EMPTY_PENDING);
  // Uploads run one after another: the server refuses a change made from stale photos.
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  const addButtonRefs = useRef<Partial<Record<JobPhotoGroupType, HTMLButtonElement | null>>>({});

  const pendingCount = pending.before + pending.after;
  const photoCount = photos.before.length + photos.after.length;
  const roomLeft = JOB_PHOTO_LIMITS.perJob - photoCount - pendingCount;

  const uploadOne = async (group: JobPhotoGroupType, file: File): Promise<boolean> => {
    try {
      await addPhoto({ group, ...(await preparePhoto(file)) });

      return true;
    } catch (error) {
      toast.error(error instanceof PhotoPrepareError ? error.message : error);

      return false;
    } finally {
      setPending((current) => ({ ...current, [group]: current[group] - 1 }));
    }
  };

  const handleFiles = (group: JobPhotoGroupType, files: File[]) => {
    const accepted = files.slice(0, Math.max(0, roomLeft));

    if (accepted.length < files.length) {
      toast.info(
        `Only ${pluralize(accepted.length, 'more photo')} fit this job (up to ${JOB_PHOTO_LIMITS.perJob}).`,
      );
    }

    if (accepted.length === 0) {
      return;
    }

    setPending((current) => ({ ...current, [group]: current[group] + accepted.length }));
    queueRef.current = queueRef.current.then(async () => {
      let addedCount = 0;

      for (const file of accepted) {
        addedCount += (await uploadOne(group, file)) ? 1 : 0;
      }

      if (addedCount > 0) {
        toast.success(addedCount === 1 ? 'Photo added.' : `${addedCount} photos added.`);
      }
    });
  };

  const handleDelete = (group: JobPhotoGroupType, photo: JobPhotoInterface, alt: string) => {
    void modal.confirm({
      title: `Delete ${alt.toLowerCase()}?`,
      content: `It will be removed from job #${job.number}. This cannot be undone.`,
      okText: 'Delete photo',
      okButtonProps: { danger: true },
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          await deletePhoto({ jobId: job.id, photoId: photo.id });
        } catch (error) {
          toast.error(error);

          return;
        }

        toast.success('Photo deleted.');
        // The deleted tile took focus with it: go to the group's add tile, else the heading.
        window.setTimeout(() => {
          const button = addButtonRefs.current[group];

          if (button) {
            button.focus();
          } else {
            focusPageHeading();
          }
        });
      },
    });
  };

  const isCancelled = job.status === 'cancelled';

  if (isCancelled && photoCount === 0) {
    return (
      <Card title="Photos">
        <EmptyState
          illustration="photos"
          title="No photos for this job"
          description={JOB_PHOTO_ADD_ERROR_MESSAGES.cancelled}
          isCompact
        />
      </Card>
    );
  }

  const isFull = roomLeft <= 0 && pendingCount === 0;
  const note = isCancelled
    ? JOB_PHOTO_ADD_ERROR_MESSAGES.cancelled
    : isFull
      ? JOB_PHOTO_ADD_ERROR_MESSAGES.job_full
      : null;

  return (
    <Card
      title="Photos"
      className={styles.card}
      extra={
        <Typography.Text type="secondary">
          {photoCount} of {JOB_PHOTO_LIMITS.perJob}
          <span className="visually-hidden"> photos</span>
        </Typography.Text>
      }
    >
      {/* One preview group, so the full-screen view moves from "before" to "after". */}
      <Image.PreviewGroup>
        <div className={styles.groups}>
          {JOB_PHOTO_GROUPS.map((group) => {
            const label = PHOTO_GROUP_LABELS[group];
            const items = photos[group];
            const addError = getJobPhotoAddError(job.status, group, photos);
            const isEmpty = items.length === 0 && pending[group] === 0;
            const isLocked = addError === 'not_started';
            const canAdd = roomLeft > 0 && (addError === null || addError === 'job_full');

            return (
              <section key={group} className={styles.group} aria-label={`${label} photos`}>
                <div className={styles.groupHeader}>
                  <Typography.Text strong>{label}</Typography.Text>
                  {items.length > 0 && (
                    <Typography.Text type="secondary" className={styles.count}>
                      {items.length}
                      <span className="visually-hidden">
                        {items.length === 1 ? ' photo' : ' photos'}
                      </span>
                    </Typography.Text>
                  )}
                </div>
                <div className={`${styles.grid} ${isEmpty ? styles.gridEmpty : ''}`}>
                  {items.map((photo, index) => (
                    <PhotoTile
                      key={photo.id}
                      photo={photo}
                      alt={getPhotoAlt(label, index, items.length)}
                      onDelete={(item, alt) => handleDelete(group, item, alt)}
                    />
                  ))}
                  {Array.from({ length: pending[group] }, (_, index) => (
                    <div key={index} className={styles.pendingTile} role="status">
                      <Spin size="small" />
                      <span>Uploading…</span>
                    </div>
                  ))}
                  {canAdd && (
                    <AddPhotoTile
                      label={`Add ${label.toLowerCase()} photo`}
                      isLarge={isEmpty}
                      buttonRef={(element) => {
                        addButtonRefs.current[group] = element;
                      }}
                      onFiles={(files) => handleFiles(group, files)}
                    />
                  )}
                  {isEmpty && !canAdd && (
                    <EmptyGroupTile
                      isLocked={isLocked}
                      text={
                        isLocked
                          ? JOB_PHOTO_ADD_ERROR_MESSAGES.not_started
                          : `No ${label.toLowerCase()} photos`
                      }
                    />
                  )}
                </div>
                {isLocked && !isEmpty && (
                  <Typography.Text type="secondary" className={styles.groupNote}>
                    {JOB_PHOTO_ADD_ERROR_MESSAGES.not_started}
                  </Typography.Text>
                )}
              </section>
            );
          })}
        </div>
      </Image.PreviewGroup>
      {note && (
        <Typography.Paragraph type="secondary" className={styles.note}>
          {note}
        </Typography.Paragraph>
      )}
    </Card>
  );
};
