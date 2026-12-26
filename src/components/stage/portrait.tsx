"use client";

import { useEffect, useRef } from "react";
import type { Person } from "@/lib/library";
import { avatarUrl } from "@/lib/site";

/** The avatar, with the person's own words set across it. The letters carry the picture at full strength. */
type Props = { person: Person; words: string; lit: boolean; className?: string };

export function Portrait({ person, words, lit, className }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { handle, focus, strength } = person;
  const src = avatarUrl(handle);
  const [focusX, focusY] = focus;

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    const image = new Image();
    const draw = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      if (!width || !image.naturalWidth) return;
      const density = Math.min(devicePixelRatio || 1, 2);
      element.width = width * density;
      element.height = height * density;
      context.scale(density, density);

      const size = width < 600 ? 9 : 12.5;
      const line = size * 1.02;
      context.font = `800 ${size}px ${getComputedStyle(element).fontFamily}`;
      context.textBaseline = "top";
      const columns = Math.ceil(width / context.measureText("m").width) + 1;
      const rows = Math.ceil(height / line);
      const flow = words.repeat(Math.ceil((columns * rows) / words.length) + 1);
      for (let row = 0; row < rows; row++)
        context.fillText(flow.slice(row * columns, (row + 1) * columns), 0, row * line);

      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const pictureWidth = image.naturalWidth * scale;
      const pictureHeight = image.naturalHeight * scale;
      context.globalCompositeOperation = "source-in";
      context.imageSmoothingQuality = "high";
      context.drawImage(
        image,
        ((width - pictureWidth) * focusX) / 100,
        ((height - pictureHeight) * focusY) / 100,
        pictureWidth,
        pictureHeight,
      );
      if (strength > 0.6) {
        // Letters vanish on a strong picture of the same colour, so shade them.
        context.globalCompositeOperation = "source-atop";
        context.fillStyle = "rgb(42 16 22 / 0.22)";
        context.fillRect(0, 0, width, height);
      }
    };
    image.onload = draw;
    image.src = src;
    const observer = new ResizeObserver(draw);
    observer.observe(element);
    let live = true;
    document.fonts.load(`800 12px ${getComputedStyle(element).fontFamily}`).then(() => live && draw());
    return () => {
      live = false;
      image.onload = null;
      observer.disconnect();
    };
  }, [src, words, focusX, focusY, strength]);

  // Someone just copied these words.
  useEffect(() => {
    if (!lit || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    canvas.current?.animate([{ filter: "brightness(2.4)" }, { filter: "none" }], { duration: 1800, easing: "ease-out" });
  }, [lit, words]);

  return (
    <div aria-hidden className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, already the right size */}
      <img
        src={src}
        alt=""
        className="absolute inset-0 size-full object-cover"
        style={{ objectPosition: `${focusX}% ${focusY}%`, opacity: strength }}
      />
      <canvas ref={canvas} className="absolute inset-0 size-full font-mono" />
    </div>
  );
}
