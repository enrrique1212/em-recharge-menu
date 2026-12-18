/** Tiempos y curvas compartidos. Micro 120–220 ms; paneles 250–450 ms. Solo transform y opacity. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const micro = { duration: 0.18, ease: EASE_OUT };
export const quick = { duration: 0.14, ease: EASE_OUT };
export const panel = { duration: 0.34, ease: EASE_OUT };
export const sheetSpring = { type: 'spring', stiffness: 380, damping: 36, mass: 0.9 } as const;
export const popSpring = { type: 'spring', stiffness: 520, damping: 24 } as const;
