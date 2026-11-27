'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';

export type CategorySlide = {
  id: string;
  num: string;
  name: string;
  desc: string;
  image: string;
  action: () => void;
  testId: string;
  badge?: string;
};

interface CategoryCylindricalCarouselProps {
  categories: CategorySlide[];
  onSelectCategory?: (id: string) => void;
}

export function CategoryCylindricalCarousel({
  categories,
  onSelectCategory,
}: CategoryCylindricalCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const total = categories.length;

  // Touch & Drag Tracking
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const isDragging = useRef(false);
  const dragDistance = useRef(0);
  const lastWheelTime = useRef(0);

  // Wheel / Trackpad horizontal scroll handler
  const handleWheel = (e: React.WheelEvent) => {
    const now = Date.now();
    if (now - lastWheelTime.current < 280) return;

    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) > 25) {
      if (delta > 0) {
        next();
      } else {
        prev();
      }
      lastWheelTime.current = now;
    }
  };

  // Responsive screen size listener
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile, { passive: true });
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const next = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const prev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goTo = useCallback(
    (index: number) => {
      setActiveIndex((index + total) % total);
    },
    [total]
  );

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [next, prev]);

  // Touch event handlers for phones
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    dragDistance.current = 0;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const currentX = e.touches[0].clientX;
    const currentY = e.touches[0].clientY;
    const diffX = currentX - touchStartX.current;
    const diffY = currentY - touchStartY.current;

    // If mostly horizontal, prevent vertical scroll interference
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 10) {
      if (e.cancelable) e.preventDefault();
      dragDistance.current = diffX;
    }
  };

  const handleTouchEnd = () => {
    if (Math.abs(dragDistance.current) > 35) {
      if (dragDistance.current < 0) {
        next();
      } else {
        prev();
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
    dragDistance.current = 0;
  };

  // Mouse drag handlers for desktop
  const handleMouseDown = (e: React.MouseEvent) => {
    touchStartX.current = e.clientX;
    isDragging.current = true;
    dragDistance.current = 0;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || touchStartX.current === null) return;
    const diffX = e.clientX - touchStartX.current;
    dragDistance.current = diffX;
  };

  const handleMouseUp = () => {
    if (isDragging.current && Math.abs(dragDistance.current) > 40) {
      if (dragDistance.current < 0) {
        next();
      } else {
        prev();
      }
    }
    isDragging.current = false;
    touchStartX.current = null;
    dragDistance.current = 0;
  };

  const handleCardClick = (idx: number, action: () => void) => {
    // If clicking a side card, rotate it to the center
    if (idx !== activeIndex) {
      goTo(idx);
    } else {
      // If clicking the focused center card, trigger action
      action();
      if (onSelectCategory) {
        onSelectCategory(categories[idx].id);
      }
    }
  };

  // Calculate 3D transformation for each card along a virtual cylinder
  const getCardTransform = (idx: number) => {
    let diff = idx - activeIndex;

    // Wrap around to calculate shortest circular distance
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;

    const absDiff = Math.abs(diff);

    // Responsive offsets and angles
    const xOffset = isMobile ? 115 : 210;
    const zDepth = isMobile ? 85 : 120;
    const rotateAngle = isMobile ? 28 : 34;

    // Calculate translation and rotation
    const translateX = diff * xOffset;
    const translateZ = -absDiff * zDepth;
    const rotateY = -diff * rotateAngle;
    const scale = Math.max(0.65, 1 - absDiff * (isMobile ? 0.15 : 0.12));

    // Stacking and visual depth
    const zIndex = 30 - absDiff * 5;
    const opacity = absDiff > 2 ? 0 : Math.max(0.25, 1 - absDiff * (isMobile ? 0.35 : 0.28));
    const pointerEvents = absDiff > 2 ? 'none' : 'auto';

    return {
      transform: `translateX(calc(-50% + ${translateX}px)) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
      zIndex,
      opacity,
      pointerEvents: pointerEvents as 'none' | 'auto',
      isCenter: diff === 0,
      diff,
    };
  };

  return (
    <div className="relative w-full select-none py-6 md:py-10">
      {/* 3D Cylindrical Stage Viewport */}
      <div
        className="relative mx-auto flex items-center justify-center overflow-visible px-4"
        style={{
          perspective: isMobile ? '800px' : '1200px',
          perspectiveOrigin: '50% 50%',
          height: isMobile ? '340px' : '430px',
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      >
        {/* Soft edge gradient fades on large screens */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-30 hidden w-24 bg-gradient-to-r from-black via-black/60 to-transparent md:block" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-30 hidden w-24 bg-gradient-to-l from-black via-black/60 to-transparent md:block" />

        {/* Carousel Cards Track */}
        <div
          className="relative h-full w-full"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {categories.map((cat, idx) => {
            const { transform, zIndex, opacity, pointerEvents, isCenter } = getCardTransform(idx);

            return (
              <div
                key={cat.id}
                onClick={() => handleCardClick(idx, cat.action)}
                data-testid={cat.testId}
                className={`group absolute left-1/2 top-0 flex flex-col justify-end overflow-hidden rounded-2xl md:rounded-3xl border transition-all duration-500 ease-out cursor-pointer ${
                  isMobile
                    ? 'h-[310px] w-[215px]'
                    : 'h-[390px] w-[285px] lg:w-[310px]'
                } ${
                  isCenter
                    ? 'border-white/30 bg-white/[0.06] shadow-[0_15px_50px_rgba(0,0,0,0.8),0_0_35px_rgba(255,255,255,0.08)] ring-1 ring-white/30'
                    : 'border-white/10 bg-white/[0.02] shadow-xl hover:border-white/20'
                }`}
                style={{
                  transform,
                  zIndex,
                  opacity,
                  pointerEvents,
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'hidden',
                  willChange: 'transform, opacity',
                }}
              >
                {/* Background Artwork */}
                <div className="absolute inset-0 z-0 overflow-hidden bg-black/60">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className={`h-full w-full object-cover transition-transform duration-700 ease-out ${
                      isCenter
                        ? 'scale-105 opacity-65 group-hover:scale-110 group-hover:opacity-80'
                        : 'scale-100 opacity-40'
                    }`}
                    loading="lazy"
                    decoding="async"
                  />
                  {/* Cinematic Glassmorphism Vignette */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                  <div className="absolute inset-0 bg-radial-gradient from-transparent to-black/70" />
                </div>

                {/* Card Information */}
                <div className="relative z-10 p-5 md:p-6 flex flex-col justify-end">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-xs tracking-[0.25em] text-white/50">
                      {cat.num}
                    </span>
                    <span
                      className={`inline-flex items-center justify-center rounded-full transition-transform duration-300 ${
                        isCenter
                          ? 'h-8 w-8 bg-white text-black shadow-lg group-hover:translate-x-1'
                          : 'h-7 w-7 bg-white/10 text-white/60'
                      }`}
                    >
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>

                  <strong className="text-xl md:text-2xl font-black tracking-tight text-white line-clamp-1">
                    {cat.name}
                  </strong>
                  <span className="text-xs md:text-sm text-zinc-300/80 line-clamp-1 mt-0.5">
                    {cat.desc}
                  </span>

                  {/* Active Card CTA prompt */}
                  {isCenter && (
                    <div className="mt-3 flex items-center gap-1.5 text-[11px] font-mono text-zinc-300 group-hover:text-white transition-colors">
                      <span>Click to open catalog</span>
                      <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                    </div>
                  )}
                </div>

                {/* Dimming glass overlay for unselected side cards */}
                {!isCenter && (
                  <div className="absolute inset-0 z-20 bg-black/35 backdrop-blur-[1px] transition-opacity duration-300 group-hover:bg-black/15" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating Controls & Pagination Dots */}
      <div className="mt-4 flex flex-col items-center justify-center gap-3">
        {/* Next / Previous Arrow Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={prev}
            className="group flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/70 backdrop-blur-md transition-all hover:border-white/30 hover:bg-white/15 hover:text-white hover:scale-105 active:scale-95"
            aria-label="Previous Category"
          >
            <ChevronLeft className="h-5 w-5 transition-transform group-hover:-translate-x-0.5" />
          </button>

          {/* Dots Indicator */}
          <div className="flex items-center gap-2 px-2">
            {categories.map((cat, i) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => goTo(i)}
                className={`transition-all duration-300 rounded-full ${
                  activeIndex === i
                    ? 'w-7 h-2 bg-white shadow-[0_0_12px_rgba(255,255,255,0.7)]'
                    : 'w-2 h-2 bg-white/20 hover:bg-white/40'
                }`}
                aria-label={`Go to ${cat.name}`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={next}
            className="group flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/70 backdrop-blur-md transition-all hover:border-white/30 hover:bg-white/15 hover:text-white hover:scale-105 active:scale-95"
            aria-label="Next Category"
          >
            <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Mobile Swipe Hint */}
        <p className="font-mono text-[11px] text-zinc-500 tracking-wider flex items-center gap-1.5 md:hidden">
          <span>Swipe or tap side cards to rotate</span>
        </p>
      </div>
    </div>
  );
}
