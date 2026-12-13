import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** ¿El teléfono pide "reducir movimiento"? Se lee al montar y se actualiza si el usuario lo cambia. */
export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => alive && setReduce(v)).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => alive && setReduce(v));
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduce;
}
