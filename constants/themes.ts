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
      damping: 40,
      mass: 0.3,
      stiffness: 500,
    } as WithSpringConfig,
    bouncy: {
      damping: 20,
      mass: 0.5,
      stiffness: 200,
    } as WithSpringConfig,
  }
};