"use client";

import { useRef, type CSSProperties } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Icon from "./Icon";
import { grounds } from "./PlanetGround";
import { plain, surfaces } from "./ProjectPlanet";
import ProjectVisual from "./ProjectVisual";
import type { Project } from "@/app/data/projects";

gsap.registerPlugin(useGSAP);

// Must match the media query around the journey block in globals.css. Everyone else gets a list.
const FLIGHT =
  "(prefers-reduced-motion: no-preference) and (scripting: enabled) and (min-height: 500px)";

// The trip is measured in legs, one per planet; `--leg` in globals.css sets the length of one.
const INTRO = 0.2; // Heading alone, before the first planet starts to grow.
const APPROACH = 0.45; // From a dot in the sky to solid ground.
const DEPARTURE = 1; // When the ground starts to fall away again.
const LEAVE = 0.3;
const MIDDLE = (APPROACH + DEPARTURE) / 2;
const LANDED = INTRO + MIDDLE; // The middle of the stay on the first planet.
const WALK = 8; // Degrees the ground turns under you in one leg.
const tripLength = (stops: number) => INTRO + stops - 1 + DEPARTURE + LEAVE;

// How many screens the drawing reaches above the stage, to meet the planets in their orbit. Must
// match .stop-planet in globals.css.
const SKY_ABOVE = 1.5;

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
const turnBetween = gsap.utils.wrap(-180, 180) as (degrees: number) => number;

function World({ slug }: { slug: string }) {
  const { base, surface, ring } = surfaces[slug] ?? plain;
  const land = grounds[slug];
  const clip = `world-${slug}`;

  // `data-spin` is how fast a layer passes by, and `data-life` hides it while the planet is far.
  return (
    <svg className="stop-planet" aria-hidden="true" focusable="false">
      <g data-planet>
        <clipPath id={clip}>
          <circle cx="50" cy="50" r="50" />
        </clipPath>
        {ring && <path data-ring="back" fill="none" stroke={ring} />}
        <g data-spin="0.5" data-life>
          {land?.ridge}
        </g>
        <g data-spin="1" data-life>
          {land?.skyline}
        </g>
        <g clipPath={`url(#${clip})`}>
          <circle cx="50" cy="50" r="50" fill={base} />
          <g data-spin="1">
            {surface}
            <g data-life>
              <circle cx="50" cy="50" r="46.6" fill="rgba(0, 0, 0, 0.09)" />
              <circle cx="50" cy="50" r="43" fill="rgba(0, 0, 0, 0.12)" />
              {land?.ground}
            </g>
          </g>
          <g data-spin="1.7" data-life>
            {land?.front}
          </g>
          <path
            data-shade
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

// The planets leave their orbit around the avatar, and scrolling flies from one to the next. Each planet grows out of the sky until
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
        const orbit = document.querySelector<HTMLElement>(".orbit-system");
        const stops = gsap.utils.toArray<HTMLElement>(".stop", root).map((element, index) => ({
          element,
          home: orbit?.querySelector(`[href="/project/${projects[index].slug}"] .planet-art`),
          copy: element.querySelector<HTMLElement>(".stop-copy")!,
          visual: element.querySelector<HTMLElement>(".stop-visual")!,
          art: element.querySelector<SVGElement>(".stop-planet")!,
          planet: element.querySelector<SVGGElement>("[data-planet]")!,
          shade: element.querySelector<SVGPathElement>("[data-shade]")!,
          spins: Array.from(element.querySelectorAll<SVGGElement>("[data-spin]"), (layer) => ({
            layer,
            speed: Number(layer.dataset.spin),
          })),
          life: element.querySelectorAll<SVGGElement>("[data-life]"),
          back: element.querySelector<SVGPathElement>("[data-ring=back]"),
          front: element.querySelector<SVGPathElement>("[data-ring=front]"),
          visualTop: 0,
        }));
        // Legs flown. Below zero the hero is still on screen and the planets are on their way over.
        const state = { leg: 0 };
        const size = { width: 0, height: 0, full: 0, horizon: 0, sky: 0, top: 0, leg: 1 };
        let takingOff = false;

        const measure = () => {
          size.leg = (root.offsetHeight - stage.offsetHeight) / total;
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

          // 0 while the planets circle the avatar, 1 once each has reached its place in the sky.
          const scrolled = size.top ? clamp(1 + (state.leg * size.leg) / size.top) : 1;
          const launch = orbit ? clamp((scrolled - 0.08) / 0.84) : 1;
          takingOff = launch > 0 && launch < 1;
          const eye = takingOff ? easeInOut(launch) : launch;
          const stageTop = takingOff ? stage.getBoundingClientRect().top : 0;
          const sun = takingOff ? orbit!.getBoundingClientRect() : null;
          const homes = stops.map(({ home }) =>
            sun && home ? home.getBoundingClientRect() : null,
          );
          // The orbit keeps its own planets until these have fully appeared on top of them.
          const appeared = clamp(launch / 0.05);
          if (orbit) {
            if (launch > 0) orbit.dataset.away = appeared < 1 ? "leaving" : "gone";
            else delete orbit.dataset.away;
          }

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
            const waitingSize = distant * 0.78 ** (start - gsap.utils.clamp(0, start, state.leg));
            let radius = waitingSize * (landed / waitingSize) ** eased;
            const closeness = (radius - waitingSize) / (landed - waitingSize);
            const [spotX, spotY] = spots[index % spots.length];
            const fall = leaving ** 2 * full;
            let x = mix(spotX * width, width / 2, closeness);
            // The first planet waits next to the heading, the others above whatever is on screen.
            const waitingY = index ? Math.min(spotY * height, sky - distant * 1.3) : spotY * height;
            let y = mix(waitingY, horizon + landed, closeness) + fall;
            let shade = 0;

            const home = homes[index];
            if (home && sun) {
              const homeX = home.left + home.width / 2;
              const homeY = home.top + home.height / 2;
              x = mix(homeX, x, eye);
              y = mix(homeY, y, eye) - stageTop;
              radius = mix(home.width / 2, radius, eye);
              // In orbit the shadow falls away from the avatar.
              const away = Math.atan2(
                homeY - (sun.top + sun.height / 2),
                homeX - (sun.left + sun.width / 2),
              );
              shade = turnBetween((away * 180) / Math.PI) * (1 - eye);
            }
            const unit = radius / 50;

            stop.art.style.display = here && launch > 0 ? "" : "none";
            stop.art.style.opacity = String(appeared);
            stop.shade.setAttribute("transform", `rotate(${shade} 50 50)`);
            stop.planet.setAttribute(
              "transform",
              `translate(${x} ${y + full * SKY_ABOVE}) scale(${unit}) translate(-50 -50)`,
            );
            const walked = state.leg - start - MIDDLE;
            stop.planet.style.setProperty("--walk", (walked * WALK).toFixed(3));
            stop.spins.forEach(({ layer, speed }) => {
              const turn = (1 - eased) * -80 + walked * WALK * speed;
              layer.setAttribute("transform", `rotate(${turn} 50 50)`);
            });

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
                half.setAttribute("opacity", String(1 - clamp(leaving / 0.5)));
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

        // A short catch-up smooths out the steps of a mouse wheel. Fingers don't need it.
        const touch = window.matchMedia("(pointer: coarse)").matches;
        const follow = gsap.quickTo(state, "leg", {
          duration: 0.5,
          ease: "power3.out",
          onUpdate: render,
        });
        const fly = (jump = false) => {
          const { top } = root.getBoundingClientRect();
          size.top = top + window.scrollY;
          const leg = Math.min(-top / size.leg, total);
          // Once the stage itself scrolls away, there is no time left to catch up.
          const stageGone = -top - total * size.leg > size.full * 0.15;
          if (!jump && !touch && !stageGone) {
            follow(leg);
            return;
          }
          follow(leg, leg);
          state.leg = leg;
          render();
        };

        // Some phone browsers, such as Chrome on iOS, change every viewport unit when their
        // toolbars come and go. Keeping the first height stops the trip from changing length
        // under your finger.
        const page = document.documentElement;
        let heldWidth = 0;
        const holdHeight = () => {
          if (!touch || page.clientWidth === heldWidth) return;
          heldWidth = page.clientWidth;
          page.style.removeProperty("--held-height");
          page.style.setProperty("--held-height", `${stops[0].element.clientHeight}px`);
        };
        const refit = () => {
          measure();
          fly(true);
        };
        const onScroll = () => fly();
        const observer = new ResizeObserver(refit);

        holdHeight();
        refit();
        [root, stage, ...stops.map(({ copy }) => copy)].forEach((part) => observer.observe(part));
        window.addEventListener("resize", holdHeight);
        window.addEventListener("scroll", onScroll, { passive: true });

        // The planets still circle the avatar while they leave it.
        const keepCircling = () => {
          if (takingOff) render();
        };
        gsap.ticker.add(keepCircling);

        // Links on other planets can still be reached with Tab, so fly to the one in focus.
        const flyToFocus = (event: FocusEvent) => {
          const index = stops.findIndex(({ element }) => element.contains(event.target as Node));
          if (index < 0 || !(event.target as Element).matches(":focus-visible")) return;
          window.scrollTo({ top: size.top + (LANDED + index) * size.leg });
        };
        root.addEventListener("focusin", flyToFocus);

        return () => {
          root.removeEventListener("focusin", flyToFocus);
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("resize", holdHeight);
          observer.disconnect();
          page.style.removeProperty("--held-height");
          gsap.ticker.remove(keepCircling);
          if (orbit) delete orbit.dataset.away;
          [intro, ...stops.flatMap(({ copy, visual, art }) => [copy, visual, art])].forEach(
            (element) => element.removeAttribute("style"),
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
              style={
                {
                  zIndex: projects.length - index,
                  "--frame": grounds[project.slug]?.frame,
                } as CSSProperties
              }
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
                      board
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
