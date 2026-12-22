"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Icon from "./Icon";
import ProjectPlanet from "./ProjectPlanet";

gsap.registerPlugin(useGSAP);

type OrbitProject = { slug: string; title: string; category: string };

// Degrees. The resting angle matches `--orbit` in globals.css, which places the planets
// before this script runs and when motion is reduced.
const REST_ANGLE = 28;
const SPEED = 3.2;
const FRONT_ANGLE = 38;
const DRAG_THRESHOLD = 6;

/**
 * The featured projects circling the avatar. The script only turns one angle, `--orbit`;
 * globals.css works out every position, size, and shadow from it. All planets share one
 * speed, so they keep their spacing and their names never collide.
 */
export default function ProjectOrbit({
  projects,
  children,
}: {
  projects: OrbitProject[];
  children: ReactNode;
}) {
  const systemRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const syncRef = useRef<() => void>(undefined);
  const [paused, setPaused] = useState(false);

  useGSAP(
    () => {
      const system = systemRef.current;
      if (!system) return;

      const media = gsap.matchMedia();
      media.add({ always: "all", reduce: "(prefers-reduced-motion: reduce)" }, (context) => {
        const reduce = Boolean(context.conditions?.reduce);
        const planets = Array.from(system.querySelectorAll<HTMLElement>(".planet"));
        const state = { angle: REST_ANGLE, speed: 0 };
        let hovered = false;
        let focused = false;
        let visible = true;
        let drag: { id: number; x: number; angle: number; moved: boolean } | null = null;
        let dragSpeed = 0;
        let lastMove = { x: 0, time: 0 };
        let suppressClick = false;

        const paint = () => system.style.setProperty("--orbit", `${state.angle.toFixed(3)}deg`);
        const cruise = () =>
          reduce || pausedRef.current || hovered || focused || drag?.moved ? 0 : SPEED;
        const sync = (duration = 0.5) => {
          gsap.to(state, { speed: cruise(), duration, ease: "power2.out", overwrite: "auto" });
        };
        syncRef.current = () => sync();

        const tick = (_time: number, delta: number) => {
          if (!visible || document.hidden || drag?.moved || Math.abs(state.speed) < 0.01) return;
          state.angle = (state.angle + (state.speed * delta) / 1000) % 360;
          paint();
        };

        // A focused planet can be behind the avatar, so turn it to the front.
        const bringForward = (planet: HTMLElement) => {
          const phase = parseFloat(planet.style.getPropertyValue("--phase"));
          const turn = gsap.utils.wrap(-180, 180, FRONT_ANGLE - phase - state.angle);
          gsap.to(state, {
            angle: state.angle + turn,
            duration: reduce ? 0 : 0.8,
            ease: "power3.out",
            overwrite: "auto",
            onUpdate: paint,
          });
        };

        const controller = new AbortController();
        const { signal } = controller;

        planets.forEach((planet) => {
          planet.addEventListener(
            "pointerenter",
            (event) => {
              if (event.pointerType !== "mouse") return;
              hovered = true;
              sync(0.25);
            },
            { signal },
          );
          planet.addEventListener(
            "pointerleave",
            () => {
              hovered = false;
              sync();
            },
            { signal },
          );
          planet.addEventListener(
            "focusin",
            (event) => {
              if (!(event.target as HTMLElement).matches(":focus-visible")) return;
              focused = true;
              sync(0.1);
              bringForward(planet);
            },
            { signal },
          );
          planet.addEventListener(
            "focusout",
            () => {
              focused = false;
              sync();
            },
            { signal },
          );
        });

        // Drag sideways to spin. Vertical swipes still scroll the page (touch-action).
        system.addEventListener(
          "pointerdown",
          (event) => {
            if (event.button !== 0 || (event.target as Element).closest("button")) return;
            suppressClick = false;
            dragSpeed = 0;
            drag = { id: event.pointerId, x: event.clientX, angle: state.angle, moved: false };
            lastMove = { x: event.clientX, time: event.timeStamp };
          },
          { signal },
        );
        system.addEventListener(
          "pointermove",
          (event) => {
            if (!drag || event.pointerId !== drag.id) return;
            const distance = event.clientX - drag.x;
            if (!drag.moved) {
              if (Math.abs(distance) < DRAG_THRESHOLD) return;
              drag.moved = true;
              system.setPointerCapture(event.pointerId);
              system.setAttribute("data-dragging", "");
              gsap.killTweensOf(state);
            }
            // Dragging across the whole system is half a turn.
            const perPixel = 180 / system.clientWidth;
            state.angle = drag.angle - distance * perPixel;
            const elapsed = event.timeStamp - lastMove.time;
            if (elapsed > 0)
              dragSpeed = (-(event.clientX - lastMove.x) * perPixel * 1000) / elapsed;
            lastMove = { x: event.clientX, time: event.timeStamp };
            paint();
          },
          { signal },
        );
        const release = (event: PointerEvent) => {
          if (!drag || event.pointerId !== drag.id) return;
          const { moved } = drag;
          drag = null;
          if (!moved) return;
          suppressClick = true;
          system.removeAttribute("data-dragging");
          const resting = event.timeStamp - lastMove.time > 80;
          state.speed = reduce || resting ? 0 : gsap.utils.clamp(-160, 160, dragSpeed);
          sync(1.6);
        };
        system.addEventListener("pointerup", release, { signal });
        system.addEventListener("pointercancel", release, { signal });
        system.addEventListener(
          "click",
          (event) => {
            // Enter on a focused planet also arrives as a click, with no detail count.
            if (!suppressClick || event.detail === 0) return;
            suppressClick = false;
            event.preventDefault();
            event.stopPropagation();
          },
          { signal, capture: true },
        );
        system.addEventListener("dragstart", (event) => event.preventDefault(), { signal });

        const observer = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
        });
        observer.observe(system);
        gsap.ticker.add(tick);
        // Pick up speed as the opening animation settles.
        sync(2.4);

        return () => {
          controller.abort();
          observer.disconnect();
          gsap.ticker.remove(tick);
          gsap.killTweensOf(state);
          system.removeAttribute("data-dragging");
          syncRef.current = undefined;
        };
      });

      return () => media.revert();
    },
    { scope: systemRef },
  );

  return (
    <div className="orbit-system" ref={systemRef}>
      <div className="orbit-rings" aria-hidden="true">
        {projects.map((project, index) => (
          <span key={project.slug} style={{ "--lane": index } as CSSProperties} />
        ))}
      </div>
      <div className="orbit-avatar">{children}</div>
      <nav aria-label="Featured projects">
        <ul className="orbit-planets">
          {projects.map((project, index) => (
            <li
              key={project.slug}
              className="planet"
              style={
                {
                  "--lane": index,
                  // Neighboring lanes sit on opposite sides, which keeps the system balanced.
                  "--phase": `${[0, 180, 90, 270][index % 4]}deg`,
                } as CSSProperties
              }
            >
              <Link href={`/project/${project.slug}`} className="planet-link" draggable={false}>
                <ProjectPlanet slug={project.slug} place="orbit" />
                <span className="planet-label">
                  <strong>{project.title}</strong>
                  <span className="planet-note">{project.category}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <button
        type="button"
        className="orbit-toggle"
        aria-label={paused ? "Play orbit" : "Pause orbit"}
        onClick={() => {
          pausedRef.current = !paused;
          setPaused(!paused);
          syncRef.current?.();
        }}
      >
        <Icon name={paused ? "play" : "pause"} />
      </button>
    </div>
  );
}
