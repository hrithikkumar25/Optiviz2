"use client";

import React from "react";

function BulletList({ text }) {
  if (!text) return null;
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.replace(/^[•\-*]\s*/, "").trim())
    .filter(Boolean);

  return (
    <ul className="list-disc pl-5 space-y-1 text-[13px] leading-relaxed text-gray-800">
      {lines.map((line, i) => (
        <li key={i}>{line}</li>
      ))}
    </ul>
  );
}

function EntryBlock({ entries, title, accentClass = "border-gray-900 text-gray-900" }) {
  if (!entries?.length) return null;

  return (
    <section className="space-y-2.5">
      <h2
        className={`text-[13px] font-bold uppercase tracking-wider border-b pb-1 ${accentClass}`}
      >
        {title}
      </h2>
      <div className="space-y-3">
        {entries.map((item, idx) => (
          <div key={idx} className="space-y-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="text-[14px] font-bold text-gray-900">
                {item.title}
                {item.organization && (
                  <span className="font-semibold text-gray-700">
                    {" "}
                    — {item.organization}
                  </span>
                )}
              </div>
              <div className="text-[12px] font-medium text-gray-600">
                {item.startDate}
                {item.current ? " – Present" : item.endDate ? ` – ${item.endDate}` : ""}
              </div>
            </div>
            <BulletList text={item.description} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function OfficialResumeSheet({
  userName = "Your Name",
  formValues = {},
  format = "official",
}) {
  const {
    contactInfo = {},
    summary = "",
    skills = "",
    experience = [],
    education = [],
    projects = [],
  } = formValues;

  const contactItems = [
    contactInfo.email && { label: contactInfo.email, href: `mailto:${contactInfo.email}` },
    contactInfo.mobile && { label: contactInfo.mobile },
    contactInfo.linkedin && { label: "LinkedIn", href: contactInfo.linkedin },
    contactInfo.github && { label: "GitHub", href: contactInfo.github },
  ].filter(Boolean);

  if (format === "two-column") {
    return (
      <div className="bg-white text-gray-900 shadow-2xl rounded-sm border max-w-[820px] mx-auto min-h-[1050px] grid grid-cols-1 md:grid-cols-3 overflow-hidden font-sans">
        {/* Left Sidebar */}
        <aside className="bg-slate-900 text-white p-7 space-y-6">
          <div className="space-y-1 border-b border-slate-700 pb-4">
            <h1 className="text-2xl font-bold tracking-tight uppercase">
              {userName}
            </h1>
            <p className="text-xs text-slate-300">Curriculum Vitae</p>
          </div>

          {contactItems.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Contact
              </h3>
              <div className="space-y-1 text-xs text-slate-200 break-all">
                {contactItems.map((c, i) =>
                  c.href ? (
                    <a
                      key={i}
                      href={c.href}
                      target="_blank"
                      rel="noreferrer"
                      className="block hover:underline text-sky-300"
                    >
                      {c.label}
                    </a>
                  ) : (
                    <p key={i}>{c.label}</p>
                  )
                )}
              </div>
            </div>
          )}

          {skills && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Skills
              </h3>
              <p className="text-xs leading-relaxed text-slate-200 whitespace-pre-line">
                {skills}
              </p>
            </div>
          )}

          {education?.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Education
              </h3>
              <div className="space-y-3">
                {education.map((edu, i) => (
                  <div key={i} className="text-xs space-y-0.5">
                    <p className="font-semibold text-white">{edu.title}</p>
                    <p className="text-slate-300">{edu.organization}</p>
                    <p className="text-slate-400">
                      {edu.startDate} – {edu.current ? "Present" : edu.endDate}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Right Main Content */}
        <main className="md:col-span-2 p-8 space-y-5">
          {summary && (
            <section className="space-y-1.5">
              <h2 className="text-[13px] font-bold uppercase tracking-wider text-slate-900 border-b-2 border-slate-900 pb-1">
                Professional Summary
              </h2>
              <p className="text-[13px] leading-relaxed text-gray-800">{summary}</p>
            </section>
          )}

          <EntryBlock
            entries={experience}
            title="Work Experience"
            accentClass="border-slate-900 text-slate-900"
          />
          <EntryBlock
            entries={projects}
            title="Key Projects"
            accentClass="border-slate-900 text-slate-900"
          />
        </main>
      </div>
    );
  }

  if (format === "modern") {
    return (
      <div className="bg-white text-gray-900 shadow-2xl rounded-sm border max-w-[820px] mx-auto min-h-[1050px] p-10 space-y-5 font-sans">
        <header className="border-l-4 border-blue-700 pl-4 space-y-1.5">
          <h1 className="text-3xl font-bold tracking-tight text-gray-950">
            {userName}
          </h1>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600">
            {contactItems.map((c, i) =>
              c.href ? (
                <a
                  key={i}
                  href={c.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-700 hover:underline font-medium"
                >
                  {c.label}
                </a>
              ) : (
                <span key={i}>{c.label}</span>
              )
            )}
          </div>
        </header>

        {summary && (
          <section className="space-y-1.5">
            <h2 className="text-[13px] font-bold uppercase tracking-wider text-blue-800 border-b border-blue-200 pb-1">
              Professional Summary
            </h2>
            <p className="text-[13px] leading-relaxed text-gray-800">{summary}</p>
          </section>
        )}

        {skills && (
          <section className="space-y-1.5">
            <h2 className="text-[13px] font-bold uppercase tracking-wider text-blue-800 border-b border-blue-200 pb-1">
              Technical Skills
            </h2>
            <p className="text-[13px] leading-relaxed text-gray-800">{skills}</p>
          </section>
        )}

        <EntryBlock
          entries={experience}
          title="Work Experience"
          accentClass="border-blue-200 text-blue-800"
        />
        <EntryBlock
          entries={projects}
          title="Projects"
          accentClass="border-blue-200 text-blue-800"
        />
        <EntryBlock
          entries={education}
          title="Education"
          accentClass="border-blue-200 text-blue-800"
        />
      </div>
    );
  }

  // Default: "official" (Harvard / FAANG Official ATS Format)
  return (
    <div className="bg-white text-gray-900 shadow-2xl rounded-sm border max-w-[820px] mx-auto min-h-[1050px] p-10 space-y-5 font-serif">
      {/* Official Centered Header */}
      <header className="text-center border-b-2 border-gray-900 pb-3 space-y-1.5">
        <h1 className="text-2xl md:text-3xl font-bold uppercase tracking-wide text-gray-950">
          {userName}
        </h1>
        {contactItems.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-gray-700 font-sans">
            {contactItems.map((c, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span className="text-gray-400">•</span>}
                {c.href ? (
                  <a
                    href={c.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-gray-800 hover:underline font-medium"
                  >
                    {c.label}
                  </a>
                ) : (
                  <span>{c.label}</span>
                )}
              </React.Fragment>
            ))}
          </div>
        )}
      </header>

      {summary && (
        <section className="space-y-1.5">
          <h2 className="text-[13px] font-bold uppercase tracking-wider border-b border-gray-900 pb-1 font-sans">
            Professional Summary
          </h2>
          <p className="text-[13px] leading-relaxed text-gray-800 font-sans">
            {summary}
          </p>
        </section>
      )}

      {skills && (
        <section className="space-y-1.5">
          <h2 className="text-[13px] font-bold uppercase tracking-wider border-b border-gray-900 pb-1 font-sans">
            Technical Skills
          </h2>
          <p className="text-[13px] leading-relaxed text-gray-800 font-sans">
            {skills}
          </p>
        </section>
      )}

      <div className="font-sans space-y-5">
        <EntryBlock entries={experience} title="Work Experience" />
        <EntryBlock entries={projects} title="Projects" />
        <EntryBlock entries={education} title="Education" />
      </div>
    </div>
  );
}
