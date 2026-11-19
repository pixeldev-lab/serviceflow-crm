import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ServiceCover } from './service-cover';

// The cover is decorative (aria-hidden, empty alt), so it is queried through the DOM.
describe('ServiceCover', () => {
  it('shows the service photo', () => {
    const { container } = render(<ServiceCover image="/images/services/sod.webp" size="banner" />);

    expect(container.querySelector('img')).toHaveAttribute('src', '/images/services/sod.webp');
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows a placeholder for a service without a photo', () => {
    const { container } = render(<ServiceCover image={null} size="thumbnail" />);

    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('.anticon-picture')).toBeInTheDocument();
  });

  it('falls back to the placeholder when the photo fails to load', () => {
    const { container } = render(<ServiceCover image="/images/missing.webp" size="thumbnail" />);

    fireEvent.error(container.querySelector('img') as HTMLImageElement);

    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('.anticon-picture')).toBeInTheDocument();
  });
});
