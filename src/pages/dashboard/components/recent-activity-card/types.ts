import type { ActivityInterface, ActivityTypeType } from '@shared/types';
import type { ReactNode } from 'react';

export interface RecentActivityCardPropsInterface {
  activities: ActivityInterface[];
}

export type ActivityToneType = 'neutral' | 'info' | 'success';

export interface ActivityAppearanceInterface {
  icon: ReactNode;
  tone: ActivityToneType;
}

export type ActivityAppearanceMapType = Record<ActivityTypeType, ActivityAppearanceInterface>;
