import { useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { getRestaurantVisibilityDeadline, isRestaurantVisible } from '../utils/restaurantVisibility';

const MAX_TIMEOUT = 2147483647;

export const useVisibleRestaurants = (restaurants) => {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') setNow(Date.now());
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    setNow(Date.now());
  }, [restaurants]);

  useEffect(() => {
    const currentTime = Date.now();
    const deadlines = restaurants
      .map(getRestaurantVisibilityDeadline)
      .filter(deadline => deadline !== null && deadline > currentTime);
    if (!deadlines.length) return undefined;
    const delay = Math.min(Math.max(1, Math.min(...deadlines) - currentTime), MAX_TIMEOUT);
    const timer = setTimeout(() => setNow(Date.now()), delay);
    return () => clearTimeout(timer);
  }, [restaurants, now]);

  return useMemo(
    () => restaurants.filter(restaurant => isRestaurantVisible(restaurant, now)),
    [restaurants, now],
  );
};
