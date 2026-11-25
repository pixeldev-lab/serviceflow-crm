import { createTabChannel } from '../tab-channel';
import { PHOTOS_CHANNEL_NAME } from './constants';

/** Says that photos were added or deleted (no details). */
export const photosChannel = createTabChannel<null>(PHOTOS_CHANNEL_NAME);
