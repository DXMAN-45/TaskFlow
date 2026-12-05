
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
          src="/images/cube1.svg"
          alt=""
          width={80}
          height={80}
          className="taskflow-cube cube-one"
        />

        <Image
          src="/images/cube2.svg"
          alt=""
          width={80}
          height={80}
          className="taskflow-cube cube-two"
        />

        <Image
          src="/images/cube3.svg"
          alt=""
          width={80}
          height={80}
          className="taskflow-cube cube-three"
        />

        <Image
          src="/images/cube4.svg"
          alt=""
          width={80}
          height={80}
          className="taskflow-cube cube-four"
        />
            simple as heel 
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
          animation: taskflow-float 22s ease-in-out infinite alternate;
        }

        /* Cube positions and individual movement */
        .cube-one {
          top: 12%;
          left: 5%;
          --move-x: 22px;
          --move-y: -28px;
          --end-x: -12px;
          --end-y: 18px;
          animation-duration: 22s;
        }

        .cube-two {
          top: 23%;
          right: 8%;
          --move-x: -25px;
          --move-y: 22px;
          --end-x: 15px;
          --end-y: -20px;
          animation-duration: 26s;
          animation-delay: -5s;
        }

        .cube-three {
          bottom: 14%;
          left: 12%;
          --move-x: 24px;
          --move-y: 18px;
          --end-x: -16px;
          --end-y: -22px;
          animation-duration: 24s;
          animation-delay: -9s;
        }

        .cube-four {
          bottom: 18%;
          right: 12%;
          --move-x: -18px;
          --move-y: -24px;
          --end-x: 20px;
          --end-y: 16px;
          animation-duration: 28s;
          animation-delay: -3s;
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
            ) rotate(45deg);
          }

          100% {
            transform: translate3d(
              var(--end-x),
              var(--end-y),
              0
            ) rotate(90deg);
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
