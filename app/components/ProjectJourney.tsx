"use client";

import { useRef, type CSSProperties } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Icon from "./Icon";
import { grounds } from "./PlanetGround";
import { plain, surfaces } from "./ProjectPlanet";
import ProjectVisual from "./ProjectVisual";
import type { Project } from "@/app/data/projects";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Must match the media query around the journey block in globals.css. Everyone else gets a list.
const FLIGHT =
  "(prefers-reduced-motion: no-preference) and (scripting: enabled) and (min-height: 500px)";

// The trip is measured in legs, one per planet; `--leg` in globals.css sets the length of one.
const INTRO = 0.3; // Heading alone, before the first planet starts to grow.
const APPROACH = 0.6; // From a dot in the sky to solid ground.
const DEPARTURE = 0.95; // When the ground starts to fall away again.
const LEAVE = 0.35;
const LANDED = INTRO + 0.76; // The middle of the stay on the first planet.
const tripLength = (stops: number) => INTRO + stops - 1 + DEPARTURE + LEAVE;

// Where each planet waits in the sky, as shares of the width and height.
const waiting = {
  wide: [
    [0.72, 0.36],
    [0.6, 0.1],
    [0.3, 0.13],
    [0.93, 0.12],
  ],
  narrow: [
    [0.72, 0.28],
    [0.86, 0.12],
    [0.66, 0.1],
    [0.44, 0.125],
  ],
};

const clamp = gsap.utils.clamp(0, 1);
const mix = gsap.utils.interpolate as (from: number, to: number, amount: number) => number;
const easeInOut = gsap.parseEase("sine.inOut");
const easeOut = gsap.parseEase("power3.out");

function World({ slug }: { slug: string }) {
  const { base, surface, ring } = surfaces[slug] ?? plain;
  const { skyline, ground } = grounds[slug] ?? { skyline: null, ground: null };
  const clip = `world-${slug}`;

  return (
    <svg className="stop-planet" aria-hidden="true" focusable="false">
      <g data-planet>
        <clipPath id={clip}>
          <circle cx="50" cy="50" r="50" />
        </clipPath>
        {ring && <path data-ring="back" fill="none" stroke={ring} />}
        <g data-spin data-life>
          {skyline}
        </g>
        <g clipPath={`url(#${clip})`}>
          <circle cx="50" cy="50" r="50" fill={base} />
          <g data-spin>
            {surface}
            <g data-life>{ground}</g>
          </g>
          <path
            fill="rgba(0, 0, 0, 0.36)"
            fillRule="evenodd"
            d="M-60-60H160V160H-60ZM-22 50a56 56 0 0 0 112 0 56 56 0 0 0-112 0Z"
          />
        </g>
        {ring && <path data-ring="front" fill="none" stroke={ring} />}
      </g>
    </svg>
  );
}

// Scrolling flies from one featured project to the next. Each planet grows out of the sky until
// its surface is the ground, and the project's screenshot rises from behind the horizon.
export default function ProjectJourney({ projects }: { projects: Project[] }) {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const stage = root?.querySelector<HTMLElement>(".journey-stage");
      const intro = root?.querySelector<HTMLElement>(".journey-intro");
      if (!root || !stage || !intro) return;

      const media = gsap.matchMedia();
      media.add(FLIGHT, () => {
        const total = tripLength(projects.length);
        const stops = gsap.utils.toArray<HTMLElement>(".stop", root).map((element) => ({
          element,
          copy: element.querySelector<HTMLElement>(".stop-copy")!,
          visual: element.querySelector<HTMLElement>(".stop-visual")!,
          art: element.querySelector<SVGElement>(".stop-planet")!,
          planet: element.querySelector<SVGGElement>("[data-planet]")!,
          spins: element.querySelectorAll<SVGGElement>("[data-spin]"),
          life: element.querySelectorAll<SVGGElement>("[data-life]"),
          back: element.querySelector<SVGPathElement>("[data-ring=back]"),
          front: element.querySelector<SVGPathElement>("[data-ring=front]"),
          visualTop: 0,
        }));
        const state = { leg: 0 };
        const size = { width: 0, height: 0, full: 0, horizon: 0, sky: 0 };

        const measure = () => {
          size.width = stage.clientWidth;
          size.full = stage.clientHeight;
          size.height = stops[0].element.clientHeight;
          size.horizon = stops[0].element.querySelector<HTMLElement>(".stop-frame")!.clientHeight;
          stops.forEach((stop) => (stop.visualTop = stop.visual.offsetTop));
          // Free space above the words and pictures.
          size.sky = Math.min(
            ...stops.map((stop) => Math.min(stop.copy.offsetTop, stop.visualTop)),
          );
        };

        const render = () => {
          const { width, height, full, horizon, sky } = size;
          const wide = width >= 840;
          const landed = width * (wide ? 1.6 : 2.6);
          const distant = Math.max(width, height) * 0.021;
          const spots = wide ? waiting.wide : waiting.narrow;

          const gone = clamp(state.leg / (INTRO + 0.1));
          intro.style.opacity = String(1 - gone);
          intro.style.transform = `translateY(${-60 * gone}px)`;

          stops.forEach((stop, index) => {
            const start = INTRO + index;
            const arrival = clamp((state.leg - start) / APPROACH);
            const leaving = clamp((state.leg - start - DEPARTURE) / LEAVE);
            const here = leaving < 0.999;
            const eased = easeInOut(arrival);

            // Growing by a steady factor is what flying toward something looks like.
            const waitingSize = distant * 0.78 ** Math.max(start - state.leg, 0);
            const radius = waitingSize * (landed / waitingSize) ** eased;
            const closeness = (radius - waitingSize) / (landed - waitingSize);
            const [spotX, spotY] = spots[index % spots.length];
            const fall = leaving ** 2 * full;
            const x = mix(spotX * width, width / 2, closeness);
            // The first planet waits next to the heading, the others above whatever is on screen.
            const waitingY = index ? Math.min(spotY * height, sky - distant * 1.3) : spotY * height;
            const y = mix(waitingY, horizon + landed, closeness) + fall;
            const unit = radius / 50;

            stop.art.style.display = here ? "" : "none";
            stop.planet.setAttribute(
              "transform",
              `translate(${x} ${y}) scale(${unit}) translate(-50 -50)`,
            );
            const spin = `rotate(${(1 - eased) * -80} 50 50)`;
            stop.spins.forEach((group) => group.setAttribute("transform", spin));

            // From far away, what grows on the planet would only be specks of dust.
            const life = String(clamp((radius - 70) / 130));
            stop.life.forEach((group) => group.setAttribute("opacity", life));

            // From the ground the ring is seen from inside, as an arch across the sky.
            if (stop.back && stop.front) {
              const arch = 50 + (horizon - Math.min(height * 0.12, 100, sky - 22)) / (landed / 50);
              const lift = mix(19, arch, closeness);
              const tilt = `rotate(${mix(-18, 0, closeness)} 50 50)`;
              const line = String(Math.min(5, 14 / unit));
              stop.back.setAttribute("d", `M-28 50A78 ${lift} 0 0 1 128 50`);
              stop.front.setAttribute("d", `M-28 50A78 ${lift} 0 0 0 128 50`);
              [stop.back, stop.front].forEach((half) => {
                half.setAttribute("transform", tilt);
                half.setAttribute("stroke-width", line);
              });
            }

            const risen = easeOut(clamp((arrival - 0.68) / 0.32));
            const shown = clamp((arrival - 0.84) / 0.16) * (1 - clamp(leaving / 0.35));
            stop.visual.style.visibility = risen > 0 && here ? "visible" : "hidden";
            stop.visual.style.transform = `translate3d(0, ${(1 - risen) * (full - stop.visualTop) + fall}px, 0)`;
            stop.copy.style.opacity = String(shown);
            stop.copy.style.transform = `translateY(${(1 - shown) * 14}px)`;
            stop.element.toggleAttribute("data-landed", shown > 0.5);
          });
        };

        // A short catch-up smooths out the steps of a mouse wheel.
        const follow = gsap.quickTo(state, "leg", {
          duration: 0.5,
          ease: "power3.out",
          onUpdate: render,
        });
        const trigger = ScrollTrigger.create({
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => follow(self.progress * total),
          onRefresh: (self) => {
            measure();
            follow(self.progress * total, self.progress * total);
            state.leg = self.progress * total;
            render();
          },
        });

        // Links on other planets can still be reached with Tab, so fly to the one in focus.
        const flyToFocus = (event: FocusEvent) => {
          const index = stops.findIndex(({ element }) => element.contains(event.target as Node));
          if (index < 0 || !(event.target as Element).matches(":focus-visible")) return;
          const leg = (trigger.end - trigger.start) / total;
          window.scrollTo({ top: trigger.start + (LANDED + index) * leg });
        };
        root.addEventListener("focusin", flyToFocus);

        return () => {
          root.removeEventListener("focusin", flyToFocus);
          [intro, ...stops.flatMap(({ copy, visual }) => [copy, visual])].forEach((element) =>
            element.removeAttribute("style"),
          );
        };
      });
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      className="journey"
      aria-labelledby="work-title"
      style={{ "--trip": tripLength(projects.length), "--landed": LANDED } as CSSProperties}
    >
      {/* Links to #work stop on the first planet. */}
      <span id="work" className="journey-landing" />
      <div className="journey-stage">
        <div className="journey-intro">
          <h2 id="work-title" className="section-title">
            Things I&apos;ve built<span className="title-period">.</span>
          </h2>
          <p className="section-intro">
            A few projects from code, design, and everything in between.
          </p>
        </div>

        {projects.map((project, index) => {
          const external = project.website || project.repository;
          const externalLabel = project.website
            ? "Visit live site"
            : project.repository.includes("figma.com")
              ? "Open Figma file"
              : "View source";
          return (
            // Earlier planets are nearer, so they cover the ones still ahead.
            <article
              className="stop"
              style={{ zIndex: projects.length - index }}
              key={project.slug}
            >
              <div className="stop-frame">
                <div className="stop-copy">
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                  <div className="stop-links">
                    <Link href={`/project/${project.slug}`} className="detail-action primary">
                      See the project<span className="visually-hidden">: {project.title}</span>
                    </Link>
                    <a
                      href={external}
                      target="_blank"
                      rel="noreferrer"
                      className="work-card-external"
                      aria-label={`${externalLabel} — ${project.title}`}
                    >
                      {externalLabel}
                      <span aria-hidden="true">
                        <Icon name="arrow-up-right" />
                      </span>
                    </a>
                  </div>
                </div>
                <div className="stop-visual">
                  <div className="stop-board">
                    <ProjectVisual
                      slug={project.slug}
                      title={project.title}
                      cover={project.cover}
                      wide
                    />
                  </div>
                </div>
              </div>
              <World slug={project.slug} />
            </article>
          );
        })}
      </div>
    </section>
  );
}
