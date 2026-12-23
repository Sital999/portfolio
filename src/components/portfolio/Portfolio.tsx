"use client";

import { useEffect, useRef } from "react";
import styles from "@/app/page.module.css";
import { CopyEmailButton } from "@/components/portfolio/CopyEmailButton";
import { email, experience, profiles, projects, skills, type Project } from "@/lib/portfolio-content";
import { mountScrollStory } from "@/lib/scroll-story";

const projectNumber = (id: string) => projects.findIndex((p) => p.id === id) + 1;

/**
 * A project screenshot. Each project renders two: one inside its sheet for the
 * static layout, and one on the stage, with its lifting pieces, for the
 * scroll-driven layout. CSS shows whichever matches the current mode.
 */
function Screenshot({ project, onStage }: { project: Project; onStage: boolean }) {
  return (
    <div
      aria-label={project.imageAlt}
      className={`${styles.win} ${styles[project.theme]} ${onStage ? styles.stageWin : styles.sheetWin}`}
      data-story={onStage ? "win" : "sheet-win"}
      role="img"
    >
      <div className={styles.clip}>
        <div className={styles.shot} />
      </div>
      {onStage && (
        <div className={styles.lifts} data-story="lifts">
          {project.reveal && (
            <div
              className={styles.cover}
              data-story="reveal"
              style={{
                left: `${project.reveal.left}%`,
                top: `${project.reveal.top}%`,
                width: `${project.reveal.width}%`,
                height: `${project.reveal.height}%`,
              }}
            />
          )}
          {project.patch &&
            project.lifts.map(([x, y, w, h], j) => (
              <div
                className={styles.cover}
                key={`patch-${j}`}
                style={{
                  left: `${x * 100 - 0.4}%`,
                  top: `${y * 100 - 0.8}%`,
                  width: `${w * 100 + 0.8}%`,
                  height: `${h * 100 + 1.6}%`,
                  background: project.patch ?? undefined,
                }}
              />
            ))}
          {/* Positioned and sized by the scroll story, which draws them 1:1 at full lift */}
          {project.lifts.map((_, j) => (
            <div className={styles.lift} data-story="lift" key={`lift-${j}`} />
          ))}
        </div>
      )}
    </div>
  );
}

export function Portfolio() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rootRef.current) return;
    return mountScrollStory(rootRef.current, projects, {
      navInk: styles.navInk,
      navAccent: styles.navAccent,
      navSolid: styles.navSolid,
      slotsPale: styles.slotsPale,
      wait: styles.wait,
    });
  }, []);

  return (
    <div ref={rootRef}>
      <header className={styles.nav} data-story="nav">
        <a href="#top">
          <b>Sital Nagarkoti</b>
        </a>
        <div>
          <a href="#work">Projects</a>
          <a href="#skills">Skills</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </div>
      </header>

      <main id="top">
        <section aria-label="Introduction and projects" className={styles.story} data-story="story">
          <div className={styles.stage} data-story="stage">
            <div className={styles.slab} data-story="slab" />
            <div className={styles.hero} data-story="hero">
              <h1>
                <span>I Am Sital.</span>
                <span className={styles.heroAccent}>Passionate</span>
                <span>Software Developer</span>
              </h1>
              <p>
                I build web applications, decentralized applications, and reliable testing workflows that turn ideas
                into meaningful products.
              </p>
              <div className={styles.acts}>
                <a className={styles.btn} href="#work">
                  View projects
                </a>
                <a className={`${styles.btn} ${styles.btnQuiet}`} href="#contact">
                  Reach out
                </a>
              </div>
            </div>

            {projects.map((project, i) => (
              <article
                className={`${styles.sheet} ${styles[project.theme]}`}
                data-story="sheet"
                id={i === 0 ? "work" : undefined}
                key={project.id}
              >
                <div className={styles.sheetBody} data-story="sheet-body">
                  <div className={styles.flow} data-story="flow">
                    <div className={styles.txt} data-story="txt">
                      <span className={styles.tag}>{project.tag}</span>
                      <h2>{project.title}</h2>
                      <p>{project.description}</p>
                      <p className={styles.go}>
                        {project.links.map((link) => (
                          <a href={link.href} key={link.href} rel="noopener noreferrer" target="_blank">
                            {link.label}
                          </a>
                        ))}
                      </p>
                    </div>
                    <dl className={styles.case} data-story="case">
                      {project.details.map((detail) => (
                        <div key={detail.term}>
                          <dt>{detail.term}</dt>
                          <dd>{detail.text}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
                <Screenshot onStage={false} project={project} />
              </article>
            ))}

            {projects.map((project) => (
              <Screenshot key={project.id} onStage project={project} />
            ))}

            <nav aria-label="Projects" className={styles.slots} data-story="slots">
              {projects.map((project, i) => (
                <button
                  aria-label={project.title}
                  data-project={i + 1}
                  data-story="slot"
                  key={project.id}
                  type="button"
                />
              ))}
            </nav>
          </div>
        </section>

        <section className={`${styles.skills} ${styles.light}`} data-story="skills" id="skills">
          <h2 className={styles.rv} data-story="reveal-on-scroll">
            Building web apps, dApps, and robust testing-driven systems.
          </h2>
          <dl>
            {skills.map((group) => (
              <div className={styles.rv} data-story="reveal-on-scroll" key={group.title}>
                <dt>{group.title}</dt>
                <dd>
                  {group.values.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={styles.exp} id="experience">
          <h2 className={styles.rv} data-story="reveal-on-scroll">
            Experience
          </h2>
          <ol>
            {experience.map((role) => (
              <li className={`${styles.row} ${styles.rv}`} data-story="reveal-on-scroll" key={role.title}>
                <div>
                  <h3>{role.title}</h3>
                  <div className={styles.where}>{role.where}</div>
                </div>
                <div>
                  <p>{role.description}</p>
                  <ul>
                    {role.highlights.map((parts, j) => (
                      <li key={j}>
                        {parts.map((part, k) =>
                          typeof part === "string" ? (
                            part
                          ) : (
                            <button data-project={projectNumber(part.project)} key={k} type="button">
                              {part.label}
                            </button>
                          ),
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.contact} id="contact">
          <div className={styles.say}>
            <h2 className={styles.rv} data-story="reveal-on-scroll">
              Ready to build your next product together?
            </h2>
            <p className={styles.rv} data-story="reveal-on-scroll">
              I am available for software development collaborations, product engineering roles, and Web3-focused
              project work.
            </p>
            <a className={`${styles.btn} ${styles.rv}`} data-story="reveal-on-scroll" href={`mailto:${email}`}>
              Send an email
            </a>
          </div>
          <div className={`${styles.reach} ${styles.light} ${styles.rv}`} data-story="reveal-on-scroll">
            <dl>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${email}`} id="mail">
                    {email}
                  </a>
                </dd>
                <dd>
                  <CopyEmailButton email={email} selectId="mail" />
                </dd>
              </div>
              {profiles.map((profile) => (
                <div key={profile.label}>
                  <dt>{profile.label}</dt>
                  <dd>
                    <a href={profile.href}>{profile.value}</a>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>
    </div>
  );
}
