
"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

export default function FloatingBackground() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const images = Array.from(
      container.querySelectorAll(".taskflow-cube")
    );

    if (!images.length) return;

    let screenWidth = window.innerWidth;
    let screenHeight = window.innerHeight;
    let animationId;
    let previousTime = 0;

    const items = images.map((image) => {
      const width = image.offsetWidth || 65;
      const height = image.offsetHeight || 65;

      const obj = {
        el: image,

        x: Math.random() * Math.max(0, screenWidth - width),
        y: Math.random() * Math.max(0, screenHeight - height),

        width,
        height,

        // Random movement speed and direction
        dx:
          (Math.random() * 25 + 20) *
          (Math.random() < 0.5 ? 1 : -1),

        dy:
          (Math.random() * 25 + 20) *
          (Math.random() < 0.5 ? 1 : -1),

        // Continuous rotation
        angle: Math.random() * 360,
        rotationSpeed: Math.random() * 25 + 20,
      };

      image.style.transform =
        `translate3d(${obj.x}px, ${obj.y}px, 0) rotate(${obj.angle}deg)`;

      return obj;
    });

    const handleResize = () => {
      screenWidth = window.innerWidth;
      screenHeight = window.innerHeight;

      items.forEach((item) => {
        item.x = Math.min(
          item.x,
          Math.max(0, screenWidth - item.width)
        );

        item.y = Math.min(
          item.y,
          Math.max(0, screenHeight - item.height)
        );
      });
    };

    function animate(timestamp) {
      if (!previousTime) previousTime = timestamp;

      // Time-based movement keeps animation consistent
      const deltaTime = Math.min(
        (timestamp - previousTime) / 1000,
        0.05
      );

      previousTime = timestamp;

      items.forEach((item) => {
        // Move continuously
        item.x += item.dx * deltaTime;
        item.y += item.dy * deltaTime;

        // Bounce horizontally
        if (item.x + item.width >= screenWidth) {
          item.x = screenWidth - item.width;
          item.dx = -Math.abs(item.dx);
        }

        if (item.x <= 0) {
          item.x = 0;
          item.dx = Math.abs(item.dx);
        }

        // Bounce vertically
        if (item.y + item.height >= screenHeight) {
          item.y = screenHeight - item.height;
          item.dy = -Math.abs(item.dy);
        }

        if (item.y <= 0) {
          item.y = 0;
          item.dy = Math.abs(item.dy);
        }

        // Constant rotation
        item.angle += item.rotationSpeed * deltaTime;
        item.angle %= 360;

        // Update image position and rotation
        item.el.style.transform =
          `translate3d(${item.x}px, ${item.y}px, 0) rotate(${item.angle}deg)`;
      });

      animationId = requestAnimationFrame(animate);
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    window.addEventListener("resize", handleResize);

    // Respect reduced-motion preferences
    if (!reducedMotion.matches) {
      animationId = requestAnimationFrame(animate);
    }

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <>
      <div
        ref={containerRef}
        aria-hidden="true"
        className="taskflow-floating-background"
      >
        <Image
          src="/cube1.svg"
          alt=""
          width={80}
          height={80}
          draggable={false}
          className="taskflow-cube"
        />

        <Image
          src="/cube2.svg"
          alt=""
          width={80}
          height={80}
          draggable={false}
          className="taskflow-cube"
        />

        <Image
          src="/cube3.svg"
          alt=""
          width={80}
          height={80}
          draggable={false}
          className="taskflow-cube"
        />

        <Image
          src="/cube4.svg"
          alt=""
          width={80}
          height={80}
          draggable={false}
          className="taskflow-cube"
        />
      </div>

      <style jsx global>{`
        /* FLOATING BACKGROUND */
        .taskflow-floating-background {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100vh;
          overflow: hidden;
          z-index: 0;
          pointer-events: none;
        }

        /* CUBE IMAGES */
        .taskflow-cube {
          position: absolute;
          top: 0;
          left: 0;
          display: block;
          width: clamp(42px, 5vw, 76px);
          height: auto;
          opacity: 0.14;
          object-fit: contain;
          pointer-events: none;
          user-select: none;
          will-change: transform;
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
            will-change: auto;
          }
        }
      `}</style>
    </>
  );
}
