# calvinhaviandy.xyz

My personal site. One page about me and what I've built, plus a page for each project.

Live at [calvinhaviandy.xyz](https://calvinhaviandy.xyz).

## Stack

- Next.js (App Router) with React and TypeScript
- Plain CSS, no UI framework
- GSAP for the animations
- Deployed on Vercel

## Running it

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

Before pushing I usually run:

```bash
npm run lint
npm run format:check
npm run build
```

Stop the dev server before running a build, since both write to `.next`.

There is also a `Dockerfile` and `docker-compose.yml` if you'd rather run it in a container. I deploy through Vercel, so those are optional.

## Where things are

| What                                | Where                                 |
| ----------------------------------- | ------------------------------------- |
| Home page text, links, and sections | `app/page.tsx`                        |
| Projects                            | `public/api/project.json`             |
| Experience                          | `public/api/experience.json`          |
| All projects page                   | `app/project/page.tsx`                |
| Single project page                 | `app/project/[slug]/page.tsx`         |
| Styles                              | `app/globals.css`                     |
| Star background                     | `app/components/SpaceBackdrop.tsx`    |
| Full sky view, opened in the footer | `app/components/SkyView.tsx`          |
| Where each star goes on the screen  | `app/lib/sky.ts`                      |
| Star and constellation lists        | `app/data/sky/`                       |
| Hover and scroll animations         | `app/components/MotionController.tsx` |
| Project preview images on the cards | `app/components/ProjectVisual.tsx`    |
| Copy email button                   | `app/components/CopyEmail.tsx`        |
| Link preview image (shared links)   | `public/image/og.png`                 |
| Shared link preview settings        | `app/data/site.ts`                    |
| Flight past the featured projects   | `app/components/ProjectJourney.tsx`   |
| Each project's planet               | `app/components/ProjectPlanet.tsx`    |
| What stands on each planet          | `app/components/PlanetGround.tsx`     |
| 404 page                            | `app/not-found.tsx`                   |
| Search engine files                 | `app/robots.ts`, `app/sitemap.ts`     |

To add a project, add an entry to `project.json` and put its images in `public/image/project/`. The order in that file is the order on the site. A project without an image gets a plain text cover, and `story` and `gallery` are optional extras for its page. Featured projects orbit the avatar on the home page; one without a drawing in `ProjectPlanet.tsx` gets a plain gray planet there, and no planet on its card or page. Scrolling the home page flies those planets out of their orbit and lands on each one in turn. The ground stays bare until you add something to `PlanetGround.tsx`. The other projects wait as planets at the end of the flight.

## Notes

- The flight on the home page becomes a plain list for people who prefer reduced motion, without JavaScript, and on very short screens such as a phone held sideways.
- The site is black and white on purpose. The project previews and planets are the only color.
- The stars are the real ones over Jember, where they are right now, and they turn with the Earth. To use another place, change the coordinates and time zone in `app/lib/sky.ts` and the place name in `SkyView.tsx`. Planets and the moon are not included.
- The star list goes down to magnitude 4.3. It and the constellation lines come from [d3-celestial](https://github.com/ofrohn/d3-celestial) (BSD license in `app/data/sky/LICENSE.txt`), moved to where the stars stand in 2027.
- Text is set in Space Grotesk, loaded through `next/font` so it is served from the site itself. The lettering inside the project covers uses Outfit and Archia from `public/fonts/`.
- Animations are turned off for anyone with reduced motion enabled in their system settings.
- The hero intro runs in CSS so the name shows on first paint. GSAP handles the scroll and hover motion.
- `archive/` holds things the site doesn't show right now (certificates, education, some older images). I'm keeping them around for later. Everything in `public/` can be opened by anyone, so only put files there that the site uses, and remove location data from photos first.
