export type ImageGroupType = 'services' | 'properties' | 'jobs';

export interface ImageSizeInterface {
  width: number;
  height: number;
  /** WebP quality passed to the Unsplash image CDN (1–100). */
  quality: number;
}

export interface PhotoInterface {
  group: ImageGroupType;
  /** File name without the extension, unique inside the group. */
  name: string;
  /** Unsplash photo page id (unsplash.com/photos/<id>). */
  unsplashId: string;
  /** Path on images.unsplash.com without the `photo-` prefix. */
  cdnId: string;
  author: string;
  authorUsername: string;
  description: string;
}
