import type { PagePlaceholderPropsInterface } from './types';

export const PagePlaceholder = (props: PagePlaceholderPropsInterface) => {
  const { title, description } = props;

  return (
    <section>
      <h1>{title}</h1>
      <p>{description}</p>
    </section>
  );
};
