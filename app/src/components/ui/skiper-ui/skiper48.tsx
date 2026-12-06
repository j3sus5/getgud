"use client";

/* Skiper 48 Carousel_002 (card swipe), adapted for GetGud:
   - slides are React nodes (our provider game cards) instead of images
   - sized for a phone; restyled with GetGud tokens (no rounded-3xl, notched cards)
   Original: Skiper UI, @gurvinder-singh02 — https://skiper-ui.com (attribution required, see footer). */

import { motion } from "framer-motion";
import React from "react";
import { EffectCards, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css/effect-cards";
import "swiper/css/pagination";
import "swiper/css";

import { cn } from "@/lib/utils";

const Carousel_002 = ({
  slides,
  className,
  onChange,
}: {
  slides: React.ReactNode[];
  className?: string;
  onChange?: (i: number) => void;
}) => {
  const css = `
  .Carousal_002 { padding-bottom: 36px !important; overflow: visible !important; }
  .Carousal_002 .swiper-slide { background: transparent; overflow: visible; }
  .Carousal_002 .swiper-slide-shadow { background: rgba(13,15,14,.55) !important; }
  .Carousal_002 .swiper-pagination-bullet { background: var(--muted-foreground); opacity: .5; border-radius: 0; width: 18px; height: 3px; }
  .Carousal_002 .swiper-pagination-bullet-active { background: var(--primary); opacity: 1; }
  `;
  return (
    <motion.div
      initial={{ opacity: 0, translateY: 24 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className={cn("relative w-full", className)}
    >
      <style>{css}</style>
      <Swiper
        effect="cards"
        grabCursor
        loop={false}
        cardsEffect={{ perSlideOffset: 9, perSlideRotate: 3, slideShadows: true }}
        pagination={{ clickable: true }}
        onSlideChange={(s) => onChange?.(s.activeIndex)}
        className="Carousal_002 mx-auto w-[min(320px,calc(100vw-56px))]"
        modules={[EffectCards, Pagination]}
      >
        {slides.map((s, i) => (
          <SwiperSlide key={i}>{s}</SwiperSlide>
        ))}
      </Swiper>
    </motion.div>
  );
};

export { Carousel_002 };

/**
 * Skiper 48 Carousel_002 — React + Swiper
 * Built with Swiper.js - Read docs to learn more https://swiperjs.com/
 *
 * License & Usage:
 * - Free to use and modify in both personal and commercial projects.
 * - Attribution to Skiper UI is required when using the free version.
 * - No attribution required with Skiper UI Pro.
 *
 * Author: @gurvinder-singh02
 * Website: https://gxuri.me
 * Twitter: https://x.com/gxuri__
 */
