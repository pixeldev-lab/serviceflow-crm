export type FormFactorType = 'mobile' | 'tablet' | 'desktop';

export interface FormFactorInterface {
  formFactor: FormFactorType;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}
