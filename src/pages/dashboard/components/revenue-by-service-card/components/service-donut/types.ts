import type {
  ActiveCategoryChangeType,
  ActiveCategoryType,
  ServiceSegmentInterface,
} from '../../types';

export interface ServiceDonutPropsInterface {
  segments: ServiceSegmentInterface[];
  total: number;
  activeCategory: ActiveCategoryType;
  onActiveCategoryChange: ActiveCategoryChangeType;
}
