import { Link } from 'react-router';

import { useCompanyQuery } from '@/api';
import { ROUTE_PATHS } from '@/navigation/route-paths';

import styles from './styles.module.css';
import type { AppLogoPropsInterface } from './types';

export const AppLogo = (props: AppLogoPropsInterface) => {
  const { isCompact = false, isTextHidden = false } = props;
  const { data: company, isPending } = useCompanyQuery();

  return (
    <Link to={ROUTE_PATHS.dashboard} className={styles.logo} aria-label="ServiceFlow home">
      <svg className={styles.mark} viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" className={styles.markBackground} />
        <path
          d="M9 22c0-7.5 5.5-12.5 14-13-0.5 8.5-5.5 14-13 14l-1-1zm1 1 8-8"
          className={styles.markLeaf}
        />
      </svg>
      {!isCompact && (
        <span className={`${styles.text} ${isTextHidden ? styles.textHidden : ''}`}>
          <span className={styles.name}>ServiceFlow</span>
          {isPending && <span className={styles.companySkeleton} aria-hidden="true" />}
          {company && (
            <span className={styles.company} title={company.name}>
              {company.name}
            </span>
          )}
        </span>
      )}
    </Link>
  );
};
