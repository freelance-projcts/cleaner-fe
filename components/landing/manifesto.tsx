"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

const TEXT = "Nobody notices a clean floor. They notice the day it gets missed. Sahaja exists so that day never comes.";
const WORDS = TEXT.split(" ");

const Word = ({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) => {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span style={{ opacity }} className={word === "Sahaja" ? "text-brand-text" : undefined}>
      {word}{" "}
    </motion.span>
  );
};

/** One statement, lit word by word as it scrolls through the middle of the screen. */
export const Manifesto = () => {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });

  return (
    <section className="px-5 py-28 sm:px-8 md:py-40">
      <p
        ref={ref}
        className="mx-auto max-w-[24ch] text-center font-display text-[clamp(2rem,5vw,4.5rem)] font-bold leading-[1.08] tracking-[-0.03em] text-fg"
      >
        {reduce
          ? TEXT
          : WORDS.map((word, i) => (
              <Word key={i} word={word} progress={scrollYProgress} range={[i / WORDS.length, (i + 1) / WORDS.length]} />
            ))}
      </p>
    </section>
  );
};
