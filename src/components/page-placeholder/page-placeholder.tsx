import { PageHeader } from '../page-header';
import type { PagePlaceholderPropsInterface } from './types';

export const PagePlaceholder = (props: PagePlaceholderPropsInterface) => {
  const { title, description } = props;

  return <PageHeader title={title} description={description} />;
};
