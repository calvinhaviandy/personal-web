import Image from "next/image";
import Link from "next/link";
import Icon from "@/app/components/Icon";
import CopyEmail from "@/app/components/CopyEmail";
import ExperienceList from "@/app/components/ExperienceList";
import SelectedWork from "@/app/components/SelectedWork";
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

const toolkit = ["TypeScript", "React", "Next.js", "Laravel", "Figma"];

export default function HomePage() {
  return (
    <main id="top" className="home-page">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-meta">
          <span>PORTFOLIO / 2026</span>
          <span>BASED IN INDONESIA</span>
        </div>

        <div className="portrait-orbit" aria-hidden="true">
          <span className="orbit-plane orbit-plane-one">
            <span className="orbit-rotor">
              <span className="orbit-marker" />
            </span>
          </span>
          <span className="orbit-plane orbit-plane-two">
            <span className="orbit-rotor">
              <span className="orbit-marker orbit-marker-two" />
            </span>
          </span>
          <div className="portrait-core">
            <Image
              src="/image/profile/space-avatar.png"
              alt=""
              fill
              preload
              fetchPriority="high"
              sizes="(max-width: 600px) 128px, 152px"
              className="portrait-image"
            />
          </div>
        </div>

        <p className="hero-kicker">
          <span className="small-star" aria-hidden="true">
            <Icon name="sparkle" />
          </span>{" "}
          FULL-STACK DEVELOPER & DESIGNER
        </p>
        <h1 id="hero-title">
          <span className="hero-line">
            <span className="hero-line-inner">Calvin</span>
          </span>{" "}
          <span className="hero-line">
            <span className="hero-line-inner">Haviandy.</span>
          </span>
        </h1>
        <p className="hero-intro">
          I turn rough ideas into websites people can use. I design the screen, write the code, and
          care about how it feels.
        </p>
        <div className="hero-actions">
          <Link href="#work" className="detail-action primary">
            See my work{" "}
            <span aria-hidden="true">
              <Icon name="arrow-down" />
            </span>
          </Link>
          <Link href="#contact" className="detail-action">
            Get in touch{" "}
            <span aria-hidden="true">
              <Icon name="arrow-down" />
            </span>
          </Link>
        </div>
        <div className="availability">
          <span className="availability-dot" aria-hidden="true" /> AVAILABLE FOR SELECTED WORK
        </div>
      </section>

      <SelectedWork />

      <section id="about" className="content-section" aria-labelledby="about-title">
        <div className="section-label">
          <span>02 / ABOUT</span>
          <span>THE PERSON BEHIND THE SCREEN</span>
        </div>
        <h2 id="about-title" className="section-title">
          Curious by design<span className="title-period">.</span>
        </h2>
        <p className="about-copy">
          I&apos;m Calvin, a developer who also designs. I like taking an idea from its first sketch
          to the moment someone actually uses it. Clear interfaces, thoughtful details, and code
          that makes sense later matter to me.
        </p>
        <div className="toolkit-block">
          <p className="micro-label">TOOLS I REACH FOR</p>
          <ul className="toolkit-list">
            {toolkit.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
        </div>
      </section>

      <section id="experience" className="content-section" aria-labelledby="experience-title">
        <div className="section-label">
          <span>03 / EXPERIENCE</span>
          <span>PAST & PRESENT</span>
        </div>
        <h2 id="experience-title" className="section-title">
          Along the way<span className="title-period">.</span>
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
        <p className="micro-label">04 / CONTACT</p>
        <h2 id="contact-title">
          Have an idea
          <br />
          worth building?
        </h2>
        <p>Send me the rough version. We can figure out the rest together.</p>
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
                <span className="social-link-arrow" aria-hidden="true">
                  <Icon name="arrow-up-right" />
                </span>
                <strong className="social-link-label">{item.label}</strong>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
