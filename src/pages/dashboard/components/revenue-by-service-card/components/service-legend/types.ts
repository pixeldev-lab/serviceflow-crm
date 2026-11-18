import type {
  ActiveCategoryChangeType,
  ActiveCategoryType,
  ServiceSegmentInterface,
} from '../../types';

export interface ServiceLegendPropsInterface {
  segments: ServiceSegmentInterface[];
  total: number;
  /** Visually hidden table caption. */
  caption: string;
  activeCategory: ActiveCategoryType;
  onActiveCategoryChange: ActiveCategoryChangeType;
}
