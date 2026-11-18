/** "(512) 555-0142" → "tel:5125550142". */
export const toTelHref = (phone: string): string => `tel:${phone.replace(/[^\d+]/g, '')}`;
