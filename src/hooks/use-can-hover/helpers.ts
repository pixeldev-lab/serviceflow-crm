import { CAN_HOVER_QUERY } from './constants';

export const subscribeToCanHover = (onChange: () => void) => {
  const query = window.matchMedia(CAN_HOVER_QUERY);
  query.addEventListener('change', onChange);

  return () => {
    query.removeEventListener('change', onChange);
  };
};

export const getCanHover = () => window.matchMedia(CAN_HOVER_QUERY).matches;
