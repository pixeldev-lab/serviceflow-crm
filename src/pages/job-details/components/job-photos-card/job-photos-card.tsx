import { App, Card, Image, Spin, Typography } from 'antd';
import { useRef, useState } from 'react';
import { JOB_PHOTO_GROUPS } from '@shared/constants';
import type { JobPhotoGroupType, JobPhotoInterface } from '@shared/types';

import {
  isAddedPhoto,
  useAddPhotoMutation,
  useDeleteAddedPhotoMutation,
  useDeleteJobPhotoMutation,
  useJobPhotos,
  useWorkspaceKey,
} from '@/api';
import { EmptyState } from '@/components';
import { focusPageHeading, pluralize } from '@/helpers';
import { useToast } from '@/hooks';

import { AddPhotoTile, EmptyGroupTile, PhotoTile } from './components';
import {
  EMPTY_PENDING,
  JOB_PHOTO_ADD_ERROR_MESSAGES,
  JOB_PHOTO_LIMITS,
  PHOTO_GROUP_LABELS,
} from './constants';
import {
  getGroupFullMessage,
  getJobPhotoAddError,
  getPhotoAlt,
  isPhotoDropped,
  preparePhoto,
  toAddErrorToast,
  toDeleteErrorToast,
} from './helpers';
import styles from './styles.module.css';
import type { AddPhotoResultType, JobPhotosCardPropsInterface, PendingPhotosType } from './types';

export const JobPhotosCard = (props: JobPhotosCardPropsInterface) => {
  const { job } = props;
  const { photos, addedCount } = useJobPhotos(job);
  const workspaceKey = useWorkspaceKey();
  const { modal } = App.useApp();
  const toast = useToast();
  const { mutateAsync: addPhoto } = useAddPhotoMutation();
  const { mutateAsync: deleteAddedPhoto } = useDeleteAddedPhotoMutation();
  const { mutateAsync: deleteDemoPhoto } = useDeleteJobPhotoMutation();
  const [pending, setPending] = useState<PendingPhotosType>(EMPTY_PENDING);
  // One after another: a phone photo takes a lot of memory while it is resized.
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  const addButtonRefs = useRef<Partial<Record<JobPhotoGroupType, HTMLButtonElement | null>>>({});

  const pendingCount = pending.before + pending.after;
  const photoCount = photos.before.length + photos.after.length;
  const workspaceRoom = JOB_PHOTO_LIMITS.perWorkspace - addedCount - pendingCount;

  const getGroupRoom = (group: JobPhotoGroupType) =>
    JOB_PHOTO_LIMITS.perGroup - photos[group].length - pending[group];

  const addOne = async (group: JobPhotoGroupType, file: File): Promise<AddPhotoResultType> => {
    try {
      await addPhoto({
        workspaceKey,
        jobId: job.id,
        group,
        groupLimit: JOB_PHOTO_LIMITS.perGroup - job.photos[group].length,
        workspaceLimit: JOB_PHOTO_LIMITS.perWorkspace,
        ...(await preparePhoto(file)),
      });

      return 'saved';
    } catch (error) {
      if (isPhotoDropped(error)) {
        return 'dropped';
      }

      toast.error(toAddErrorToast(error, group));

      return 'failed';
    } finally {
      setPending((current) => ({ ...current, [group]: current[group] - 1 }));
    }
  };

  const handleFiles = (group: JobPhotoGroupType, files: File[]) => {
    const groupRoom = getGroupRoom(group);
    const accepted = files.slice(0, Math.max(0, Math.min(groupRoom, workspaceRoom)));

    if (accepted.length < files.length) {
      toast.info(
        groupRoom <= workspaceRoom
          ? `There is room for ${pluralize(accepted.length, `more ${group} photo`)} (up to ${JOB_PHOTO_LIMITS.perGroup}).`
          : `This demo has room for ${pluralize(accepted.length, 'more photo')} (up to ${JOB_PHOTO_LIMITS.perWorkspace} added photos).`,
      );
    }

    if (accepted.length === 0) {
      return;
    }

    setPending((current) => ({ ...current, [group]: current[group] + accepted.length }));
    queueRef.current = queueRef.current.then(async () => {
      const results: AddPhotoResultType[] = [];

      for (const file of accepted) {
        results.push(await addOne(group, file));
      }

      const savedCount = results.filter((result) => result === 'saved').length;

      // After a reset the photos saved before it are gone too.
      if (savedCount > 0 && !results.includes('dropped')) {
        toast.success(savedCount === 1 ? 'Photo added.' : `${savedCount} photos added.`);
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
          if (isAddedPhoto(photo)) {
            await deleteAddedPhoto(photo.id);
          } else {
            await deleteDemoPhoto({ jobId: job.id, photoId: photo.id });
          }
        } catch (error) {
          toast.error(toDeleteErrorToast(error));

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

  const canAddTo = (group: JobPhotoGroupType): boolean =>
    getJobPhotoAddError(job.status, group, photos) === null &&
    Math.min(getGroupRoom(group), workspaceRoom) > 0;

  /** Photos and the add tile beside them; 0 for a group without photos. */
  const getTileCount = (group: JobPhotoGroupType): number => {
    const photoTiles = photos[group].length + pending[group];

    return photoTiles > 0 && canAddTo(group) ? photoTiles + 1 : photoTiles;
  };

  // Said only where it is the reason: a group that is full or locked has its own note.
  const isWorkspaceFull =
    workspaceRoom <= 0 &&
    pendingCount === 0 &&
    JOB_PHOTO_GROUPS.some((group) => getJobPhotoAddError(job.status, group, photos) === null);
  const note = isCancelled
    ? JOB_PHOTO_ADD_ERROR_MESSAGES.cancelled
    : isWorkspaceFull && JOB_PHOTO_ADD_ERROR_MESSAGES.workspace_full;

  return (
    <Card title="Photos" className={styles.card}>
      {/* One preview group, so the full-screen view moves from "before" to "after". */}
      <Image.PreviewGroup>
        <div className={styles.groups}>
          {JOB_PHOTO_GROUPS.map((group) => {
            const label = PHOTO_GROUP_LABELS[group];
            const items = photos[group];
            const addError = getJobPhotoAddError(job.status, group, photos);
            const isEmpty = getTileCount(group) === 0;
            const neighbour = JOB_PHOTO_GROUPS.find((other) => other !== group) ?? group;
            const isLocked = addError === 'not_started';
            const isGroupFull = addError === 'group_full' && pending[group] === 0;
            const canAdd = canAddTo(group);

            return (
              <section key={group} className={styles.group} aria-label={`${label} photos`}>
                <div className={styles.groupHeader}>
                  <Typography.Text strong>{label}</Typography.Text>
                  {(addError === null || items.length > 0) && (
                    <Typography.Text type="secondary" className={styles.count}>
                      {items.length} of {JOB_PHOTO_LIMITS.perGroup}
                      <span className="visually-hidden"> photos</span>
                    </Typography.Text>
                  )}
                </div>
                <div
                  className={`${styles.grid} ${isEmpty ? styles.gridEmpty : ''}`}
                  data-neighbour-tiles={getTileCount(neighbour)}
                >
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
                      <span>Adding…</span>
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
                {isGroupFull && (
                  <Typography.Text type="secondary" className={styles.groupNote}>
                    {getGroupFullMessage(group)}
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
