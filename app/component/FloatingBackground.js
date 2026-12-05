
"use client";

import Image from "next/image";

export default function FloatingBackground() {
  return (
    <>
      <div
        aria-hidden="true"
        className="taskflow-floating-background"
      >
        <Image
          src="/cube1.svg"
          alt=""
          width={80}
          height={80}
          className="taskflow-cube cube-one"
        />

        <Image
          src="/cube2.svg"
          alt=""
          width={80}
          height={80}
          className="taskflow-cube cube-two"
        />

        <Image
          src="/cube3.svg"
          alt=""
          width={80}
          height={80}
          className="taskflow-cube cube-three"
        />

        <Image
          src="/cube4.svg"
          alt=""
          width={80}
          height={80}
          className="taskflow-cube cube-four"
        />
      </div>

      <style jsx global>{`
        /* Background layer */
        .taskflow-floating-background {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100vh;
          overflow: hidden;
          z-index: 999;
          pointer-events: none;
        }

        /* Common cube styling */
        .taskflow-cube {
          position: absolute;
          width: clamp(38px, 5vw, 76px);
          height: auto;
          opacity: 0.11;
          object-fit: contain;
          user-select: none;
          pointer-events: none;
          will-change: transform;
          animation: taskflow-float 9s ease-in-out infinite alternate;
        }

      .cube-one {
  /* Keep your existing positions and movement values */
  animation-duration: 8s;
}

.cube-two {
  /* Keep your existing positions and movement values */
  animation-duration: 10s;
  animation-delay: -2s;
}

.cube-three {
  /* Keep your existing positions and movement values */
  animation-duration: 9s;
  animation-delay: -3s;
}

.cube-four {
  /* Keep your existing positions and movement values */
  animation-duration: 11s;
  animation-delay: -1s;
}
        /* Floating and rotation animation */
       @keyframes taskflow-float {
  0% {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }

  50% {
    transform: translate3d(
      var(--move-x),
      var(--move-y),
      0
    ) rotate(90deg);
  }

  100% {
    transform: translate3d(
      var(--end-x),
      var(--end-y),
      0
    ) rotate(180deg);
  }
}
        /* Mobile styling */
        @media (max-width: 640px) {
          .taskflow-cube {
            width: 38px;
            opacity: 0.08;
          }
        }

        /* Accessibility */
        @media (prefers-reduced-motion: reduce) {
          .taskflow-cube {
            animation: none;
          }
        }
      `}</style>
    </>
  );
}
