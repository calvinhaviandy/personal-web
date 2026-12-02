"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";

gsap.registerPlugin(useGSAP, ScrollToPlugin, ScrollTrigger);

// Keep in sync with the pre-hide selector list in globals.css.
const REVEAL_TARGETS =
  ".section-label, .section-title, .section-intro, .links-panel, .work-card, .archive-link, .about-copy, .toolkit-block, .experience-item, .contact-section > *";

type Paint = { target: HTMLElement; rest: gsap.TweenVars; active: gsap.TweenVars };
type Interaction = {
  paints?: Paint[];
  arrow?: HTMLElement | null;
  preview?: HTMLElement | null;
  lift?: boolean;
  press?: boolean;
  focusWithin?: boolean;
  arrowDistance?: number;
  orbit?: SVGSVGElement | null;
};

// Only motion is client-side; the portfolio content remains server-rendered.
export default function MotionController() {
  const pathname = usePathname();

  useGSAP(
    () => {
      const html = document.documentElement;
      html.setAttribute("data-gsap-ui", "");
      const media = gsap.matchMedia();

      media.add(
        {
          always: "all",
          reduce: "(prefers-reduced-motion: reduce)",
          hover: "(hover: hover) and (pointer: fine)",
        },
        (context) => {
          const reduce = Boolean(context.conditions?.reduce);
          const canHover = Boolean(context.conditions?.hover);
          const cleanups: (() => void)[] = [];
          const select = <T extends HTMLElement>(selector: string) =>
            Array.from(document.querySelectorAll<T>(selector));
          const listen = (
            target: EventTarget,
            type: string,
            handler: (event: Event) => void,
            capture = false,
          ) => {
            const safe = context.add(`listener${cleanups.length}`, handler) as EventListener;
            target.addEventListener(type, safe, capture);
            cleanups.push(() => target.removeEventListener(type, safe, capture));
          };
          const tween = (target: gsap.TweenTarget, vars: gsap.TweenVars) => {
            gsap.to(target, {
              duration: reduce ? 0 : 0.22,
              ease: "power2.out",
              overwrite: "auto",
              ...vars,
            });
          };

          const bind = (element: HTMLElement, options: Interaction) => {
            let hovered = canHover && element.matches(":hover");
            let focused = options.focusWithin
              ? element.contains(document.activeElement)
              : element.matches(":focus-visible");
            let pressed = false;
            const update = () => {
              const active = hovered || focused || pressed;
              options.paints?.forEach(({ target, rest, active: highlighted }) =>
                tween(target, active ? highlighted : rest),
              );
              if (options.lift || options.press) {
                tween(element, {
                  y: !reduce && options.lift && active && !pressed ? -2 : 0,
                  scale: !reduce && options.press && pressed ? 0.985 : 1,
                });
              }
              const arrowDistance = (options.arrowDistance ?? 3) + (pressed ? 1 : 0);
              if (options.arrow)
                tween(options.arrow, {
                  x: !reduce && active ? arrowDistance : 0,
                  y: !reduce && active ? -arrowDistance : 0,
                });
              if (options.preview) tween(options.preview, { y: !reduce && active ? -2 : 0 });
              if (options.orbit)
                tween(options.orbit, {
                  rotation: !reduce && active ? 12 : 0,
                  transformOrigin: "50% 50%",
                });
            };
            if (canHover) {
              listen(element, "pointerenter", () => {
                hovered = true;
                update();
              });
              listen(element, "pointerleave", () => {
                hovered = false;
                pressed = false;
                update();
              });
            }
            listen(element, "focusin", () => {
              focused = Boolean(options.focusWithin) || element.matches(":focus-visible");
              update();
            });
            listen(element, "focusout", (event) => {
              const next = (event as FocusEvent).relatedTarget;
              focused = Boolean(
                options.focusWithin && next instanceof Node && element.contains(next),
              );
              pressed = false;
              update();
            });
            if (options.press) {
              listen(element, "pointerdown", (event) => {
                if ((event as PointerEvent).button !== 0) return;
                pressed = true;
                update();
              });
              const release = () => {
                if (pressed) {
                  pressed = false;
                  update();
                }
              };
              listen(window, "pointerup", release);
              listen(window, "pointercancel", release);
              listen(window, "blur", release);
              listen(element, "keydown", (event) => {
                if ((event as KeyboardEvent).key === "Enter") {
                  pressed = true;
                  update();
                }
              });
              listen(element, "keyup", release);
            }
            // Synchronize a focused/hovered link after navigation or media changes.
            if (hovered || focused) update();
          };

          select(".link-card").forEach((card) => {
            const paints: Paint[] = [
              {
                target: card,
                rest: { backgroundColor: "#fff", color: "#000" },
                active: { backgroundColor: "#000", color: "#fff" },
              },
            ];
            bind(card, {
              paints,
              arrow: card.querySelector<HTMLElement>(".link-card-arrow"),
              orbit: card.querySelector<SVGSVGElement>(".link-card-orbit"),
              lift: true,
              press: true,
            });
          });
          select(".social-link").forEach((link) =>
            bind(link, {
              paints: [
                {
                  target: link,
                  rest: {
                    backgroundColor: "#000",
                    color: "#fff",
                    borderColor: "rgba(255,255,255,.26)",
                  },
                  active: { backgroundColor: "#fff", color: "#000", borderColor: "#fff" },
                },
              ],
              arrow: link.querySelector<HTMLElement>(".social-link-arrow"),
              arrowDistance: 2,
              press: true,
            }),
          );

          select(".work-card").forEach((card) =>
            bind(card, {
              focusWithin: true,
              paints: [
                {
                  target: card,
                  rest: { borderColor: "rgba(255,255,255,.26)" },
                  active: { borderColor: "rgba(255,255,255,.7)" },
                },
              ],
            }),
          );
          select(".work-card-main").forEach((card) =>
            bind(card, {
              press: true,
              arrowDistance: 2,
              arrow: card.querySelector<HTMLElement>(".work-card-arrow"),
              preview: card.querySelector<HTMLElement>("[data-preview-lift]"),
            }),
          );

          select(
            ".work-card-external, .archive-link, .contact-link, .detail-action, .next-project",
          ).forEach((link) => {
            const primary = link.matches(".archive-link, .contact-link, .detail-action.primary");
            const rest = {
              backgroundColor: primary ? "#fff" : "#000",
              color: primary
                ? "#000"
                : link.matches(".work-card-external")
                  ? "rgba(255,255,255,.66)"
                  : "#fff",
            };
            const active = {
              backgroundColor: primary ? "#000" : "#fff",
              color: primary ? "#fff" : "#000",
            };
            const paints: Paint[] = [{ target: link, rest, active }];
            const small = link.querySelector<HTMLElement>("small");
            if (small)
              paints.push({
                target: small,
                rest: { color: "rgba(255,255,255,.48)" },
                active: { color: "rgba(0,0,0,.55)" },
              });
            bind(link, { paints });
          });
          select(".header-links a").forEach((link) =>
            bind(link, {
              paints: [{ target: link, rest: { opacity: 1 }, active: { opacity: 0.62 } }],
            }),
          );
          select(".site-footer-inner a, .back-link").forEach((link) =>
            bind(link, {
              paints: [
                {
                  target: link,
                  rest: {
                    color: link.matches(".back-link")
                      ? "rgba(255,255,255,.66)"
                      : "rgba(255,255,255,.48)",
                  },
                  active: { color: "#fff" },
                },
              ],
            }),
          );

          select<HTMLDetailsElement>(".experience-item").forEach((details) => {
            const plus = details.querySelector<HTMLElement>(".experience-plus");
            if (!plus) return;
            gsap.set(plus, { rotation: details.open ? 45 : 0 });
            listen(details, "toggle", () => {
              tween(plus, { rotation: details.open ? 45 : 0, duration: reduce ? 0 : 0.18 });
              // The page height changed, so pending reveals below need new positions.
              ScrollTrigger.refresh();
            });
          });

          if (!reduce) {
            if (document.querySelector(".hero")) {
              gsap
                .timeline({ defaults: { ease: "power3.out" } })
                .fromTo(".hero-meta", { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0)
                .fromTo(
                  ".portrait-orbit",
                  { opacity: 0, scale: 0.86 },
                  { opacity: 1, scale: 1, duration: 1 },
                  0,
                )
                .fromTo(
                  ".hero-kicker",
                  { opacity: 0, y: 12 },
                  { opacity: 1, y: 0, duration: 0.6 },
                  0.2,
                )
                .fromTo(
                  ".hero-line-inner",
                  { yPercent: 110 },
                  { yPercent: 0, duration: 0.9, ease: "power4.out", stagger: 0.09 },
                  0.28,
                )
                .fromTo(
                  ".hero-intro, .hero-actions, .availability",
                  { opacity: 0, y: 14 },
                  { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 },
                  0.62,
                );
            }

            // The header slides away while scrolling down and returns on the way back up,
            // near the top of the page, or when something inside it takes focus.
            const header = document.querySelector<HTMLElement>(".site-header");
            if (header) {
              let hidden = false;
              let lastY = window.scrollY;
              const setHidden = (next: boolean) => {
                if (next === hidden) return;
                hidden = next;
                gsap.to(header, {
                  yPercent: next ? -100 : 0,
                  duration: next ? 0.35 : 0.3,
                  ease: next ? "power2.in" : "power2.out",
                  overwrite: "auto",
                });
              };
              listen(window, "scroll", () => {
                const y = window.scrollY;
                const delta = y - lastY;
                if (y < 80) setHidden(false);
                else if (Math.abs(delta) > 6) setHidden(delta > 0);
                else return;
                lastY = y;
              });
              listen(header, "focusin", () => setHidden(false));
              // The header outlives route changes, so never leave it parked off-screen.
              cleanups.push(() => {
                gsap.killTweensOf(header, "yPercent");
                gsap.set(header, { yPercent: 0 });
              });
            }

            // The hero recedes as it is scrolled away. This drives the section itself,
            // so it never fights the intro, which animates the section's children.
            const hero = document.querySelector<HTMLElement>(".hero");
            if (hero) {
              gsap.to(hero, {
                opacity: 0,
                scale: 0.94,
                y: 60,
                transformOrigin: "50% 40%",
                ease: "power2.in",
                scrollTrigger: { trigger: hero, start: 0, end: "bottom 20%", scrub: true },
              });
            }

            // Project artwork settles from a slight zoom while its card scrolls into place.
            select("[data-scroll-zoom]").forEach((artwork) => {
              gsap.fromTo(
                artwork,
                { scale: 1.1 },
                {
                  scale: 1,
                  ease: "none",
                  scrollTrigger: {
                    trigger: artwork.parentElement,
                    start: "top bottom",
                    end: "center center",
                    scrub: 0.4,
                  },
                },
              );
            });

            // The contact asterisk turns with the scroll through the closing section.
            const contactStar = document.querySelector<SVGSVGElement>(".contact-star svg");
            if (contactStar) {
              gsap.fromTo(
                contactStar,
                { rotation: -120 },
                {
                  rotation: 60,
                  ease: "none",
                  transformOrigin: "50% 50%",
                  scrollTrigger: {
                    trigger: ".contact-section",
                    start: "top bottom",
                    end: "bottom bottom",
                    scrub: 0.4,
                  },
                },
              );
            }

            // Each block rises in once, the first time it scrolls into view.
            const reveals = select(REVEAL_TARGETS);
            if (reveals.length) {
              gsap.set(reveals, { opacity: 0, y: 22 });
              ScrollTrigger.batch(reveals, {
                start: "top 92%",
                once: true,
                onEnter: (batch) =>
                  gsap.to(batch, {
                    opacity: 1,
                    y: 0,
                    duration: 0.7,
                    ease: "power3.out",
                    stagger: 0.07,
                    clearProps: "opacity,transform",
                  }),
              });
            }
          }

          const portrait = document.querySelector<HTMLElement>(".portrait-orbit");
          if (portrait && !reduce) {
            const loops: gsap.core.Timeline[] = [];
            portrait.querySelectorAll<HTMLElement>(".orbit-rotor").forEach((rotor, index) => {
              const marker = rotor.querySelector<HTMLElement>(".orbit-marker");
              if (!marker) return;
              const duration = index === 0 ? 26 : 34;
              const direction = index === 0 ? 1 : -1;
              const loop = gsap
                .timeline({ repeat: -1, defaults: { duration, ease: "none" } })
                .fromTo(rotor, { rotation: 0 }, { rotation: 360 * direction }, 0)
                .fromTo(marker, { rotation: 0 }, { rotation: -360 * direction }, 0);
              loop.progress((index === 0 ? 6 : 14) / duration);
              loops.push(loop);
            });
            let hovering = canHover && portrait.matches(":hover");
            let visible = true;
            const sync = () =>
              loops.forEach((loop) => loop.paused(document.hidden || hovering || !visible));
            const planes = portrait.querySelectorAll<HTMLElement>(".orbit-plane");
            if (canHover) {
              listen(portrait, "pointerenter", () => {
                hovering = true;
                sync();
                tween(planes, { borderColor: "rgba(255,255,255,.55)" });
              });
              listen(portrait, "pointerleave", () => {
                hovering = false;
                sync();
                tween(planes, { borderColor: "rgba(255,255,255,.26)" });
              });
            }
            listen(document, "visibilitychange", sync);
            const observer = new IntersectionObserver(([entry]) => {
              visible = entry.isIntersecting;
              sync();
            });
            observer.observe(portrait);
            cleanups.push(() => observer.disconnect());
            sync();
          }

          let scrollTween: gsap.core.Tween | undefined;
          let restoreFocus: (() => void) | undefined;
          const focusTarget = (target: HTMLElement) => {
            restoreFocus?.();
            const previous = target.getAttribute("tabindex");
            if (previous === null) target.setAttribute("tabindex", "-1");
            target.focus({ preventScroll: true });
            const restore = () => {
              target.removeEventListener("blur", restore);
              if (previous === null) target.removeAttribute("tabindex");
              if (restoreFocus === restore) restoreFocus = undefined;
            };
            restoreFocus = restore;
            target.addEventListener("blur", restore, { once: true });
          };
          listen(
            document,
            "click",
            (event) => {
              const click = event as MouseEvent;
              if (
                click.defaultPrevented ||
                click.button !== 0 ||
                click.ctrlKey ||
                click.metaKey ||
                click.altKey ||
                click.shiftKey
              )
                return;
              const link =
                click.target instanceof Element
                  ? click.target.closest<HTMLAnchorElement>("a[href]")
                  : null;
              if (
                !link ||
                link.hasAttribute("download") ||
                (link.target && link.target !== "_self")
              )
                return;
              const url = new URL(link.href, window.location.href);
              if (
                url.origin !== window.location.origin ||
                url.pathname !== window.location.pathname ||
                url.search !== window.location.search ||
                !url.hash
              )
                return;
              let id: string;
              try {
                id = decodeURIComponent(url.hash.slice(1));
              } catch {
                return;
              }
              const target = document.getElementById(id);
              if (!target) return;
              click.preventDefault();
              scrollTween?.kill();
              if (window.location.hash !== url.hash)
                window.history.pushState(null, "", url.pathname + url.search + url.hash);
              // Scroll position is user state: kill on cleanup, but never revert it.
              context.ignore(() => {
                scrollTween = gsap.to(window, {
                  duration: reduce ? 0 : 0.65,
                  ease: "power2.inOut",
                  overwrite: "auto",
                  scrollTo: {
                    y: target,
                    offsetY: parseFloat(getComputedStyle(target).scrollMarginTop) || 0,
                    autoKill: true,
                  },
                  onComplete: () => focusTarget(target),
                });
              });
            },
            true,
          );
          cleanups.push(() => scrollTween?.kill());
          cleanups.push(() => restoreFocus?.());

          return () => cleanups.forEach((cleanup) => cleanup());
        },
      );

      return () => {
        media.revert();
        html.removeAttribute("data-gsap-ui");
      };
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return null;
}
