"use client";

/* Skiper 28 PerspectiveTextScroll, adapted for the GetGud landing hero:
   - takes a static hero block (`top`) and the scrolling perspective text (`children`)
   - dark GetGud tokens instead of the light demo colors, Chakra Petch for the text
   - shorter scroll distance so the CTA below is reached quickly on a phone
   Original: Skiper UI, @gurvinder-singh02 — https://skiper-ui.com (attribution required, see footer). */

import {
  motion,
  useMotionTemplate,
  useScroll,
  useTransform,
} from "framer-motion";
import ReactLenis from "lenis/react";
import React, { useRef } from "react";

const Skiper28 = ({ top, children }: { top: React.ReactNode; children: React.ReactNode }) => {
  const targetRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({ target: targetRef });

  const yMotionValue = useTransform(scrollYProgress, [0, 1], [420, -40]);
  const transform = useMotionTemplate`rotateX(30deg) translateY(${yMotionValue}px) translateZ(10px)`;

  return (
    <ReactLenis root>
      <div ref={targetRef} className="relative z-0 h-[210vh] w-full overflow-x-clip bg-background text-foreground">
        <div className="relative z-10">{top}</div>
        <div
          className="sticky top-0 mx-auto flex h-[100svh] items-start justify-center overflow-hidden bg-transparent pt-16"
          style={{ transformStyle: "preserve-3d", perspective: "200px" }}
        >
          <motion.div
            style={{ transformStyle: "preserve-3d", transform }}
            className="w-full max-w-3xl px-4 text-center font-display text-[34px] font-bold uppercase leading-[1.05] tracking-tight text-primary sm:text-6xl"
          >
            {children}
          </motion.div>
          {/* fade the far end of the text into the background */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[38%] bg-gradient-to-b from-background to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-background to-transparent" />
        </div>
      </div>
    </ReactLenis>
  );
};

export { Skiper28 };

/**
 * Skiper 28 PerspectiveTextScroll — React + framer motion + lenis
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
