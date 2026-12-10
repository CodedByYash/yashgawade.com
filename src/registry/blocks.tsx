import { ContactDetails } from "@/components/blocks/contact-details";
import { DepartureBoard } from "@/components/blocks/departure-board";
import { EducationSection } from "@/components/blocks/education-section";
import { ExperienceSection } from "@/components/blocks/experience-section";
import { LogoCloud, LogoFlip, LogoMarquee, LogoReveal, LogoSwap } from "@/components/blocks/logo-cloud";
import { TempleGather, TempleMorph, TempleReveal } from "@/components/blocks/temple-dots";
import { Intro } from "@/components/blocks/intro";
import { ProfileHeader } from "@/components/blocks/profile-header";
import { ProjectsSection } from "@/components/blocks/projects-section";
import { StackSection } from "@/components/blocks/stack-section";
import { SiteFooter } from "@/components/site-footer";
import type { RegistryItem } from "@/registry/types";

/** Whole page sections, composed from the components. */
export const blockItems: RegistryItem[] = [
  {
    slug: "profile-header",
    name: "Profile header",
    description: "Avatar, name with verified badge and a one-line tagline.",
    files: ["src/components/blocks/profile-header.tsx", "src/data/profile.ts"],
    preview: <ProfileHeader headingAs="h2" />,
  },
  {
    slug: "contact-details",
    name: "Contact details",
    description: "Social buttons, role, location, email, live clock and a masked, copy-only phone number.",
    files: ["src/components/blocks/contact-details.tsx", "src/app/api/phone/route.ts"],
    preview: <ContactDetails />,
  },
  {
    slug: "intro",
    name: "Intro",
    description: "Time-of-day greeting followed by the introduction bullets.",
    files: ["src/components/blocks/intro.tsx"],
    preview: <Intro />,
  },
  {
    slug: "stack-section",
    tall: true,
    name: "Stack section",
    description: "Numbered groups of icon chips, fed by a typed data file.",
    files: ["src/components/blocks/stack-section.tsx", "src/data/stack.ts"],
    preview: <StackSection />,
  },
  {
    slug: "experience-section",
    tall: true,
    name: "Experience section",
    description: "Company header with a collapsible role, highlights and skill tags.",
    files: ["src/components/blocks/experience-section.tsx", "src/components/timeline-entry.tsx", "src/data/experience.ts"],
    preview: <ExperienceSection />,
  },
  {
    slug: "education-section",
    tall: true,
    name: "Education section",
    description: "Schools on a timeline with dates, stream and skills.",
    files: ["src/components/blocks/education-section.tsx", "src/data/education.ts"],
    preview: <EducationSection />,
  },
  {
    slug: "projects-section",
    tall: true,
    name: "Projects section",
    description: "Collapsible project rows; the first opens by default.",
    files: ["src/components/blocks/projects-section.tsx", "src/components/project-row.tsx", "src/data/projects.ts"],
    preview: <ProjectsSection />,
  },
  {
    slug: "departure-board",
    name: "Dot-matrix departure board",
    description: "Split-flap style board drawn as lit dots: rows scramble and settle on the next set of departures.",
    files: ["src/components/blocks/departure-board.tsx"],
    preview: <DepartureBoard />,
  },
  {
    slug: "logo-cloud",
    name: "Logo cloud",
    description: "Stack logos in two rows drifting in opposite directions with faded edges. Hover or focus eases them to a stop.",
    files: ["src/components/blocks/logo-cloud.tsx", "src/data/stack.ts"],
    preview: <LogoCloud />,
  },
  {
    slug: "logo-marquee",
    name: "Logo marquee",
    description: "One row of stack logos drifting sideways; eases to a stop on hover and resumes when the pointer leaves.",
    files: ["src/components/blocks/logo-cloud.tsx", "src/data/stack.ts"],
    preview: <LogoMarquee />,
  },
  {
    slug: "logo-reveal",
    name: "Logo reveal",
    description: "Logos rise into place from below, left to right, 0.1s after the previous one.",
    files: ["src/components/blocks/logo-cloud.tsx", "src/data/stack.ts"],
    preview: <LogoReveal />,
  },
  {
    slug: "logo-swap",
    name: "Logo swap",
    description: "Slots swap their logo left to right, the old one sliding out as the next slides in.",
    files: ["src/components/blocks/logo-cloud.tsx", "src/data/stack.ts"],
    preview: <LogoSwap />,
  },
  {
    slug: "logo-flip",
    name: "Logo flip",
    description: "Slots flip to the next logo through a blur, rippling from left to right.",
    files: ["src/components/blocks/logo-cloud.tsx", "src/data/stack.ts"],
    preview: <LogoFlip />,
  },
  {
    slug: "temple-reveal",
    name: "Temple landscape: reveal",
    description: "A monochrome dot-matrix temple scanned in from the top down behind a bright line.",
    files: ["src/components/blocks/temple-dots.tsx", "src/components/blocks/temple-scenes.ts"],
    preview: <TempleReveal />,
  },
  {
    slug: "temple-gather",
    name: "Temple landscape: gather",
    description: "Loose pixels drift together and form the temple.",
    files: ["src/components/blocks/temple-dots.tsx", "src/components/blocks/temple-scenes.ts"],
    preview: <TempleGather />,
  },
  {
    slug: "temple-morph",
    name: "Temple landscape: rearrange",
    description: "The same pixels rearrange from one temple to the next, with a short note on each.",
    files: ["src/components/blocks/temple-dots.tsx", "src/components/blocks/temple-scenes.ts"],
    preview: <TempleMorph />,
  },
  {
    slug: "footer",
    tall: true,
    name: "Footer",
    description: "Credits, build details with live package versions, and the pixel wordmark.",
    files: ["src/components/site-footer.tsx", "src/data/site.ts", "scripts/gen-versions.mjs"],
    preview: <SiteFooter />,
  },
];
