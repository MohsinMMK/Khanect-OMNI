import { describe, expect, it } from 'vite-plus/test';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  ScreenHeader,
  ScreenWrapper,
  SectionBlock,
  StatusBadge,
  SurfaceCard,
} from '../components/index.js';

describe('mobile-ui component exports', () => {
  it('exports the foundation primitives as callable components', () => {
    expect(typeof ScreenWrapper).toBe('function');
    expect(typeof ScreenHeader).toBe('function');
    expect(typeof SurfaceCard).toBe('function');
    expect(typeof SectionBlock).toBe('function');
    expect(typeof StatusBadge).toBe('function');
    expect(typeof EmptyState).toBe('function');
    expect(typeof LoadingState).toBe('function');
    expect(typeof ErrorState).toBe('function');
  });
});
