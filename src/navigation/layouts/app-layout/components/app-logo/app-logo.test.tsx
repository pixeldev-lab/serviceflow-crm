import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { apiErrorResponse, renderPage, stubApi } from '@/testing';

import { AppLogo } from './app-logo';
import styles from './styles.module.css';

const renderLogo = () => renderPage(<AppLogo />, { path: '/', url: '/' });

const findSkeleton = (container: HTMLElement) =>
  container.querySelector(`.${styles.companySkeleton}`);

describe('AppLogo', () => {
  it('shows the company name from the profile and follows its changes', async () => {
    let companyName = 'GreenLeaf Landscaping';
    stubApi({ 'GET /api/company': () => ({ name: companyName }) });
    const { container, queryClient } = renderLogo();

    expect(findSkeleton(container)).toBeInTheDocument();
    // The name is cut with an ellipsis in a narrow sidebar; the title shows it in full on hover.
    expect(await screen.findByText('GreenLeaf Landscaping')).toHaveAttribute(
      'title',
      'GreenLeaf Landscaping',
    );
    expect(findSkeleton(container)).not.toBeInTheDocument();

    // A profile save or a demo reset refetches the company.
    companyName = 'Evergreen Gardens';
    await queryClient.invalidateQueries();

    expect(await screen.findByText('Evergreen Gardens')).toBeInTheDocument();
    expect(screen.queryByText('GreenLeaf Landscaping')).not.toBeInTheDocument();
  });

  it('shows only the app name when the profile fails to load', async () => {
    stubApi({
      'GET /api/company': () => apiErrorResponse(500, 'INTERNAL_ERROR', 'Something went wrong'),
    });
    const { container } = renderLogo();

    await waitFor(() => expect(findSkeleton(container)).not.toBeInTheDocument());
    expect(screen.getByRole('link', { name: 'ServiceFlow home' })).toHaveTextContent(
      /^ServiceFlow$/,
    );
  });
});
