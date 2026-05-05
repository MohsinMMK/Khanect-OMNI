import { Children, cloneElement, isValidElement } from 'react';
import { FadeIn } from './FadeIn';

interface StaggerContainerProps {
  staggerDelay?: number;
  baseDelay?: number;
  duration?: number;
  translateY?: number;
  children: React.ReactNode;
}

export function StaggerContainer({
  staggerDelay = 60,
  baseDelay = 0,
  duration = 400,
  translateY = 20,
  children,
}: StaggerContainerProps) {
  return (
    <>
      {Children.map(children, (child, index) => {
        if (!isValidElement(child)) return child;
        return (
          <FadeIn
            key={child.key ?? index}
            delay={baseDelay + index * staggerDelay}
            duration={duration}
            translateY={translateY}
          >
            {child}
          </FadeIn>
        );
      })}
    </>
  );
}
