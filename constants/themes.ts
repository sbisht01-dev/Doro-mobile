import { WithSpringConfig } from 'react-native-reanimated';

export const Theme = {
  colors: {
    background: '#0B0C10',   // Ultra-premium deep dark background
    surface: '#1F2229',      // Large pill-shaped tile background
    primary: '#E2F063',      // Vibrant accent (high-end tech feel)
    text: '#FFFFFF',
    textMuted: '#8E929D',
  },
  radii: {
    largeTile: 28,           // Matching Android's system notification style
    button: 32,              // Deeply rounded pill shapes
    chip: 16,
  },
  // Perfect "Apple-like" bouncy spring fluid configurations for Reanimated
  springs: {
    gentle: {
      damping: 15,
      mass: 0.8,
      stiffness: 120,
    } as WithSpringConfig,
    bouncy: {
      damping: 10,
      mass: 1,
      stiffness: 100,
    } as WithSpringConfig,
  }
};