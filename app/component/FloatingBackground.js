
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
        /* BACKGROUND */
        .taskflow-floating-background {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100vh;
          overflow: hidden;
          z-index: 0;
          pointer-events: none;
        }

        /* COMMON CUBE STYLE */
        .taskflow-cube {
          position: absolute;
          display: block;
          width: clamp(38px, 5vw, 76px);
          height: auto;
          opacity: 0.13;
          object-fit: contain;
          user-select: none;
          pointer-events: none;
          will-change: transform;
          animation: taskflow-float 7s ease-in-out infinite alternate;
        }

        /* CUBE ONE */
        .cube-one {
          top: 12%;
          left: 5%;

          --move-x: 26px;
          --move-y: -32px;
          --end-x: -18px;
          --end-y: 20px;

          animation-duration: 6s;
        }

        /* CUBE TWO */
        .cube-two {
          top: 23%;
          right: 8%;

          --move-x: -30px;
          --move-y: 24px;
          --end-x: 18px;
          --end-y: -22px;

          animation-duration: 7s;
          animation-delay: -2s;
        }

        /* CUBE THREE */
        .cube-three {
          bottom: 14%;
          left: 12%;

          --move-x: 22px;
          --move-y: 20px;
          --end-x: -18px;
          --end-y: -26px;

          animation-duration: 8s;
          animation-delay: -3s;
        }

        /* CUBE FOUR */
        .cube-four {
          bottom: 17%;
          right: 12%;

          --move-x: -22px;
          --move-y: -25px;
          --end-x: 20px;
          --end-y: 18px;

          animation-duration: 9s;
          animation-delay: -1s;
        }

        /* FLOATING + ROTATION */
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

        /* MOBILE */
        @media (max-width: 640px) {
          .taskflow-cube {
            width: 38px;
            opacity: 0.09;
          }
        }

        /* ACCESSIBILITY */
        @media (prefers-reduced-motion: reduce) {
          .taskflow-cube {
            animation: none;
          }
        }
      `}</style>
    </>
  );
}
