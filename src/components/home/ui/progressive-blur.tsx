'use client';
import { cn } from '@/lib/utils';
import { HTMLMotionProps, motion } from 'framer-motion';

export const GRADIENT_ANGLES = {
  top: 0,
  right: 90,
  bottom: 180,
  left: 270,
};

export type ProgressiveBlurProps = {
  direction?: keyof typeof GRADIENT_ANGLES;
  blurLayers?: number;
  className?: string;
  blurIntensity?: number;
  darkenIntensity?: number;
} & HTMLMotionProps<'div'>;

export function ProgressiveBlur({
  direction = 'bottom',
  blurLayers = 8,
  className,
  blurIntensity = 0.95,
  darkenIntensity = 0.2,
  ...props
}: ProgressiveBlurProps) {
  const layers = Math.max(blurLayers, 2);
  const segmentSize = 1 / (blurLayers + 1);

  const angle = GRADIENT_ANGLES[direction];
  const darkGradient = `linear-gradient(${angle}deg, transparent 0%, rgba(0, 0, 0, ${darkenIntensity}) 100%)`;

  return (
    <div className={cn('relative', className)}>
      {/* Dark overlay gradient */}
      <div
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{
          // background: darkGradient,
        }}
      />
      {Array.from({ length: layers }).map((_, index) => {
        const angle = GRADIENT_ANGLES[direction];
        const gradientStops = [
          index * segmentSize,
          (index + 1) * segmentSize,
          (index + 2) * segmentSize,
          (index + 3) * segmentSize,
        ].map(
          (pos, posIndex) =>
            `rgba(255, 255, 255, ${posIndex === 1 || posIndex === 2 ? 1 : 0}) ${pos * 100}%`
        );

        const gradient = `linear-gradient(${angle}deg, ${gradientStops.join(
          ', '
        )})`;

        // return (
        //   <motion.div
        //     key={index}
        //     className='pointer-events-none absolute inset-0 rounded-[inherit]'
        //     style={{
        //       maskImage: gradient,
        //       WebkitMaskImage: gradient,
        //       backdropFilter: `blur(${index * blurIntensity}px) darkGradient`,
        //     }}
        //     {...props}
        //   />
        // );

        return (
          <motion.div
            key={index}
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
            style={{
              maskImage: gradient,
              WebkitMaskImage: gradient,
              background:
                'linear-gradient(to bottom, rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.293))',
              backdropFilter: `blur(${index * blurIntensity}px)`,
              WebkitBackdropFilter: `blur(${index * blurIntensity}px)`,
            }}
            {...props}
          />
        );
      })}
    </div>
  );
}
