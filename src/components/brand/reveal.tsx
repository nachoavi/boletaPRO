"use client";

import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";

const EASE = [0.19, 1, 0.22, 1] as const;

type RevealProps = Omit<HTMLMotionProps<"div">, "children"> & {
  children: React.ReactNode;
  delay?: number;
  /** Desplazamiento inicial en píxeles */
  y?: number;
};

/** Aparición con fade-up al entrar en viewport. Respeta prefers-reduced-motion. */
export function Reveal({
  children,
  delay = 0,
  y = 22,
  className,
  ...props
}: RevealProps) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-72px" }}
      transition={{ duration: 0.62, delay, ease: EASE }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
