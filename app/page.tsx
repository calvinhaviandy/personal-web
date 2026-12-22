import Image from "next/image";
import Link from "next/link";
import Icon from "@/app/components/Icon";
import CopyEmail from "@/app/components/CopyEmail";
import ExperienceList from "@/app/components/ExperienceList";
import ProjectOrbit from "@/app/components/ProjectOrbit";
import SelectedWork from "@/app/components/SelectedWork";
import { featuredProjects } from "@/app/data/projects";
import experiences from "@/public/api/experience.json";
import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const email = "calvinhaviandy@gmail.com";

const socialLinks = [
  { label: "GitHub", icon: "github", href: "https://github.com/calvinhaviandy" },
  { label: "LinkedIn", icon: "linkedin", href: "https://www.linkedin.com/in/calvinhaviandy/" },
  { label: "Instagram", icon: "instagram", href: "https://www.instagram.com/calvinhaviandy/" },
] as const;

export default function HomePage() {
  return (
    <main id="top" className="home-page">
      <section className="hero" aria-labelledby="hero-title">
        <ProjectOrbit
          projects={featuredProjects.map(({ slug, title, category }) => ({
            slug,
            title,
            category,
          }))}
        >
          <Image
            src="/image/profile/space-avatar.png"
            alt=""
            fill
            preload
            fetchPriority="high"
            sizes="(max-width: 839px) 180px, 330px"
            className="portrait-image"
          />
        </ProjectOrbit>

        <h1 id="hero-title">
          <span className="hero-line">
            <span className="hero-line-inner">Calvin</span>
          </span>{" "}
          <span className="hero-line">
            <span className="hero-line-inner">Haviandy.</span>
          </span>
        </h1>
        <p className="hero-intro">
          I&apos;m a full-stack developer and designer in Indonesia. I turn rough ideas into
          websites people can use.
        </p>
        <div className="hero-actions">
          <Link href="#work" className="detail-action primary">
            See my work
          </Link>
          <Link href="#contact" className="detail-action">
            Get in touch
          </Link>
        </div>
      </section>

      <SelectedWork />

      <section id="about" className="content-section" aria-labelledby="about-title">
        <h2 id="about-title" className="section-title">
          Curious by design<span className="title-period">.</span>
        </h2>
        <p className="about-copy">
          I&apos;m Calvin, a developer who also designs. I like taking an idea from its first sketch
          to the moment someone actually uses it. Clear interfaces, thoughtful details, and code
          that makes sense later matter to me.
        </p>
        <p className="about-copy">
          Most of my work is in TypeScript, React, Next.js, Laravel, and Figma.
        </p>
      </section>

      <section id="experience" className="content-section" aria-labelledby="experience-title">
        <h2 id="experience-title" className="section-title">
          Where I&apos;ve worked<span className="title-period">.</span>
        </h2>
        <ExperienceList items={experiences} />
      </section>

      <section
        id="contact"
        className="content-section contact-section"
        aria-labelledby="contact-title"
      >
        <span className="contact-star" aria-hidden="true">
          <Icon name="asterisk" />
        </span>
        <h2 id="contact-title">
          Have an idea
          <br />
          worth building?
        </h2>
        <p>
          I&apos;m available for selected work. Send me the rough version and we can figure out the
          rest together.
        </p>
        <a href={`mailto:${email}`} className="contact-link">
          Let&apos;s talk{" "}
          <span aria-hidden="true">
            <Icon name="arrow-up-right" />
          </span>
        </a>
        <div className="contact-email-row">
          <a href={`mailto:${email}`} className="contact-email">
            {email}
          </a>
          <CopyEmail email={email} />
        </div>
        <ul className="social-links" aria-label="Elsewhere">
          {socialLinks.map((item) => (
            <li key={item.label}>
              <a href={item.href} target="_blank" rel="noopener noreferrer" className="social-link">
                <span className="social-link-icon" aria-hidden="true">
                  <Icon name={item.icon} />
                </span>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
