import { Typography } from 'antd';

import { useDocumentTitle, usePageHeadingFocus } from '@/hooks';

import styles from './styles.module.css';
import type { PageHeaderPropsInterface } from './types';

export const PageHeader = (props: PageHeaderPropsInterface) => {
  const { title, documentTitle, description, isDescriptionInline = false, extra, eyebrow } = props;
  const headingRef = usePageHeadingFocus<HTMLHeadingElement>();

  useDocumentTitle(documentTitle ?? (typeof title === 'string' ? title : undefined));

  return (
    <header className={styles.header}>
      <div className={styles.text} data-inline={isDescriptionInline}>
        {eyebrow && <div className={styles.eyebrow}>{eyebrow}</div>}
        <Typography.Title ref={headingRef} level={1} tabIndex={-1} className={styles.title}>
          {title}
        </Typography.Title>
        {description && (
          <Typography.Text type="secondary" className={styles.description}>
            {description}
          </Typography.Text>
        )}
      </div>
      {extra && <div className={styles.extra}>{extra}</div>}
    </header>
  );
};
