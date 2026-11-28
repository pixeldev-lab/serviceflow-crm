import { Fragment } from 'react';

import { splitEmailForWrap } from './helpers';
import type { WrappableEmailPropsInterface } from './types';

/**
 * An email that wraps after "@" or before a dot in a narrow column instead of inside a word
 * (a single part wider than the column is still split by the container's `overflow-wrap`).
 * `<wbr>` adds no characters, so copying and screen readers get the email as it is.
 */
export const WrappableEmail = (props: WrappableEmailPropsInterface) => {
  const { email } = props;

  return splitEmailForWrap(email).map((part, index) => (
    // The parts of one email never change order, so the index is a stable key.
    <Fragment key={index}>
      {index > 0 && <wbr />}
      {part}
    </Fragment>
  ));
};
