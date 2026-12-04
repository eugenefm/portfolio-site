import * as React from "react"
import { Link } from "@tanstack/react-router"
import { ArrowUpRight, ChevronDown, ChevronUp, Mail } from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import { Button, buttonVariants } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Input } from "@workspace/ui/components/input"
// import { Led } from "@workspace/ui/components/led"
import { Legend, LegendBracket } from "@workspace/ui/components/legend"
import { Panel, PanelHeader } from "@workspace/ui/components/panel"
import { cn } from "@workspace/ui/lib/utils"

import {
  // EDUCATION,
  // EXPERIENCE,
  EXPERTISE,
  PROJECTS,
  SOCIAL_LINKS,
  type Project,
  type SocialLink,
} from "./data"
import { LogoWall } from "./logo-wall"
import { MiniPlayer } from "./mini-player"

function SocialIcon({ id }: { id: SocialLink["id"] }) {
  switch (id) {
    case "email":
      return <Mail aria-hidden />
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M4.98 3.5a2.48 2.48 0 1 1 0 4.96 2.48 2.48 0 0 1 0-4.96ZM3 9h4v12H3V9Zm7 0h3.8v1.64h.05c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.6c0-1.34-.02-3.06-1.86-3.06-1.87 0-2.16 1.46-2.16 2.96V21h-4V9Z" />
        </svg>
      )
    case "twitter":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M22 5.8a8.5 8.5 0 0 1-2.36.65 4.1 4.1 0 0 0 1.8-2.27 8.2 8.2 0 0 1-2.6 1 4.1 4.1 0 0 0-7 3.74A11.65 11.65 0 0 1 3.39 4.6a4.1 4.1 0 0 0 1.27 5.47 4.07 4.07 0 0 1-1.86-.51v.05a4.1 4.1 0 0 0 3.29 4.02 4.1 4.1 0 0 1-1.85.07 4.1 4.1 0 0 0 3.83 2.85A8.23 8.23 0 0 1 2 18.29 11.62 11.62 0 0 0 8.29 20c7.55 0 11.68-6.25 11.68-11.67 0-.18 0-.35-.01-.53A8.35 8.35 0 0 0 22 5.8Z" />
        </svg>
      )
    case "github":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
        </svg>
      )
  }
}

function SectionHeading({
  eyebrow,
  title,
}: {
  eyebrow: string
  title: string
}) {
  return (
    <PanelHeader className="gap-2">
      <span className="type-label text-primary-ink">{eyebrow}</span>
      <h2 className="type-section uppercase">{title}</h2>
    </PanelHeader>
  )
}

function ProjectCard({ project }: { project: Project }) {
  const [expanded, setExpanded] = React.useState(false)
  const detailsId = `project-details-${project.id}`

  return (
    <Card className="flex flex-col justify-between">
      <div className="flex flex-col gap-5">
        <CardHeader className="gap-1">
          <span className="type-micro text-primary-ink">
            {project.category}
          </span>
          <CardTitle>{project.title}</CardTitle>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {project.summary}
          </p>

          {expanded && (
            <div
              id={detailsId}
              className="flex flex-col gap-4 border-t border-border pt-4"
            >
              {project.details.map((paragraph) => (
                <p
                  key={paragraph}
                  className="text-sm leading-relaxed text-foreground/90"
                >
                  {paragraph}
                </p>
              ))}

              <ul
                aria-label={`${project.title} technologies`}
                className="flex flex-wrap gap-1.5"
              >
                {project.tech.map((item) => (
                  <li key={item}>
                    <Badge variant="secondary">{item}</Badge>
                  </li>
                ))}
              </ul>

              {project.links.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {project.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      {link.label}
                      <ArrowUpRight className="size-3.5" aria-hidden />
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </div>

      <CardFooter className="border-t border-border">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          aria-expanded={expanded}
          aria-controls={detailsId}
          onClick={() => setExpanded((open) => !open)}
        >
          {expanded ? "Less Details" : "More Details"}
          {expanded ? (
            <ChevronUp className="size-3.5" aria-hidden />
          ) : (
            <ChevronDown className="size-3.5" aria-hidden />
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}

function Portfolio() {
  return (
    <div className="flex flex-col gap-12 pb-24">
      <Panel className="flex flex-col gap-8 p-6 sm:p-10">
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="type-label text-primary-ink">
              Software Developer
            </span>
            <Legend size="micro">Toronto</Legend>
          </div>

          <h1 className="max-w-2xl type-display uppercase">Eugene Michasiw</h1>

          <div className="flex flex-wrap items-start gap-6">
            <LegendBracket label="Connect">
              <div className="flex items-center gap-2">
                {SOCIAL_LINKS.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    target={link.id === "email" ? undefined : "_blank"}
                    rel={link.id === "email" ? undefined : "noreferrer"}
                    aria-label={link.label}
                    title={link.label}
                    className={buttonVariants({
                      variant: "secondary",
                      size: "icon-lg",
                    })}
                  >
                    <SocialIcon id={link.id} />
                  </a>
                ))}
              </div>
            </LegendBracket>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-border pt-6">
          <h2 className="type-label text-muted-foreground">Expertise</h2>
          <ul aria-label="Expertise" className="flex flex-wrap gap-2">
            {EXPERTISE.map((skill) => (
              <li key={skill}>
                <Badge variant="outline">{skill}</Badge>
              </li>
            ))}
          </ul>
        </div>
      </Panel>

      <section
        id="about"
        className="relative flex flex-col gap-6 overflow-hidden border-b border-border pb-10"
      >
        <div
          aria-hidden="true"
          data-slot="grille"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,var(--muted-foreground)_1.75px,transparent_2.25px)] [mask-image:linear-gradient(345deg,black_0%,black_12%,transparent_70%)] bg-[length:14px_14px] bg-[position:bottom_right] opacity-15 md:[mask-image:linear-gradient(290deg,black_0%,black_18%,transparent_72%)]"
        />
        <header className="relative flex flex-col gap-2">
          <h2 className="type-section uppercase">Frontend isn&apos;t dead.</h2>
          <p className="type-title text-muted-foreground">
            It&apos;s harder than ever.
          </p>
        </header>
        <div className="relative flex max-w-3xl flex-col gap-4 text-base leading-relaxed text-foreground/90">
          <p>
            AI can generate a UI in minutes. Without the right harness, it
            can&apos;t decide how that UI fits into a larger system, or keep a
            hundred small decisions consistent across a team. Someone still has
            to build the foundation. That&apos;s the work I do.
          </p>
          <p>
            I&apos;m a full stack software developer with deep roots in modern
            frontend. I build architecture that scales, design systems that
            teams actually adopt, and tooling that lets engineers and AI agents
            ship fast without drifting from the design language. Guardrails, not
            gatekeeping.
          </p>
          <p>
            Accessibility is part of that foundation, not an afterthought.
            Semantic, well-structured UI works for everyone, whether that&apos;s
            a person with a screen reader or an agent navigating the page.
          </p>
          <p>
            I&apos;ve led design system initiatives at TELUS and VTS, and
            I&apos;m now modernizing DealMaker&apos;s frontend platform. The
            tools will keep changing. The need for solid foundations won&apos;t.
          </p>
        </div>
      </section>

      <section id="portfolio" className="flex flex-col gap-6">
        <SectionHeading eyebrow="Portfolio" title="Recent projects" />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {PROJECTS.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      <LogoWall />

      {/* <Panel id="resume" className="flex flex-col gap-10 p-6 sm:p-10">
        <SectionHeading
          eyebrow="Resume"
          title="What I've done and where I did it."
        />

        <div className="flex flex-col gap-6">
          <h3 className="type-label text-muted-foreground">Experience</h3>

          <div className="flex flex-col divide-y divide-border border-y border-border">
            {EXPERIENCE.map((item) => (
              <article
                key={item.company}
                className="grid gap-4 py-6 md:grid-cols-[16rem_1fr] md:gap-8"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Led on={item.roles.some((role) => role.current)} />
                    <h4 className="type-title">{item.company}</h4>
                  </div>
                  <div className="flex flex-col gap-1.5 pl-4">
                    {item.roles.map((role) => (
                      <div key={role.title} className="flex flex-col">
                        <span className="text-sm font-medium text-foreground">
                          {role.title}
                        </span>
                        <span className="type-micro text-muted-foreground">
                          {role.dates}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  {item.intro && (
                    <p className="text-sm leading-relaxed text-foreground/90">
                      {item.intro}
                    </p>
                  )}
                  <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-muted-foreground">
                    {item.highlights.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <h3 className="type-label text-muted-foreground">Education</h3>

          <div className="grid gap-4 sm:grid-cols-2">
            {EDUCATION.map((item) => (
              <Card key={item.school} size="sm">
                <CardHeader>
                  <CardTitle className="text-base">{item.school}</CardTitle>
                  <p className="type-micro text-primary-ink">{item.program}</p>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </Panel> */}

      <Panel id="contact" className="flex flex-col gap-8 p-6 sm:p-10">
        <SectionHeading eyebrow="Contact" title="Get in touch" />

        <div className="grid gap-8 md:grid-cols-[1.3fr_0.7fr]">
          <form
            method="POST"
            action="https://formspree.io/eugene@michasiw.com"
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="contact-name"
                className="type-label text-muted-foreground"
              >
                Your name
              </label>
              <Input
                id="contact-name"
                type="text"
                name="name"
                placeholder="Your name"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="contact-email"
                className="type-label text-muted-foreground"
              >
                Your email
              </label>
              <Input
                id="contact-email"
                type="email"
                name="_replyto"
                placeholder="Your email"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="contact-message"
                className="type-label text-muted-foreground"
              >
                Your Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                placeholder="Message"
                required
                className={cn(
                  "w-full min-w-0 rounded-lg border border-input bg-card px-3 py-2 text-base transition-[color,box-shadow] duration-200 outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 md:text-sm"
                )}
              />
            </div>

            <div>
              <Button type="submit" size="lg">
                Submit
              </Button>
            </div>
          </form>

          <div className="flex flex-col justify-between gap-6 border-t border-border pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-8">
            <div className="flex flex-col gap-4">
              <h3 className="type-label text-muted-foreground">Connect</h3>
              <ul className="flex flex-col gap-2">
                {SOCIAL_LINKS.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.href}
                      target={link.id === "email" ? undefined : "_blank"}
                      rel={link.id === "email" ? undefined : "noreferrer"}
                      className={cn(
                        buttonVariants({ variant: "outline" }),
                        "w-full justify-between"
                      )}
                    >
                      <span className="inline-flex items-center gap-2">
                        <SocialIcon id={link.id} />
                        {link.label}
                      </span>
                      <ArrowUpRight className="size-3.5" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Panel>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
        <Legend size="micro">Built by Eugene Michasiw</Legend>
        <Link to="/fm" className="type-micro text-primary-ink hover:underline">
          Eugene.FM
        </Link>
      </footer>

      <MiniPlayer />
    </div>
  )
}

export { Portfolio }
