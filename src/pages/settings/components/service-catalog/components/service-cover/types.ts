export type ServiceCoverSizeType = 'thumbnail' | 'banner';

export interface ServiceCoverPropsInterface {
  image: string | null;
  size: ServiceCoverSizeType;
}
