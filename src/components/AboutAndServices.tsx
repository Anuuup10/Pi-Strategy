import type { RefObject } from 'react';
import { SITE_CONFIG } from '@/config/site';

interface AboutAndServicesProps {
  aboutRef: RefObject<HTMLElement | null>;
  servicesRef: RefObject<HTMLElement | null>;
  onSelectService: (serviceName: string) => void;
}

export function AboutAndServices({
  aboutRef,
  servicesRef,
  onSelectService,
}: AboutAndServicesProps) {
  const { about, serviceDetails, leadership } = SITE_CONFIG;

  return (
    <>
      {/* ─── ABOUT: OUR STORY, VALUES, SIGNATURE & LEADERSHIP ─── */}
      <section
        id="about"
        ref={aboutRef}
        className="relative z-10 border-t border-white/10 bg-[#12141B] px-4 py-20 text-white sm:px-6 md:px-12 md:py-28 lg:px-20"
      >
        <div className="mx-auto max-w-6xl space-y-20 md:space-y-24">
          {/* Our Story */}
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="min-w-0 space-y-6 lg:col-span-6">
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.22em] text-[#DDAD95]">
                {about.eyebrow}
              </span>
              <h2 className="text-3xl font-medium leading-[1.12] tracking-tight text-white sm:text-4xl md:text-[44px]">
                {about.headline}
              </h2>
              <div className="space-y-4 text-sm leading-relaxed text-[#8C8F9A] sm:text-base">
                {about.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <div className="grid gap-4 pt-2 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#EFCEBE]">
                    {about.vision.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/80">
                    {about.vision.text}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#BAD9E6]">
                    {about.mission.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/80">
                    {about.mission.text}
                  </p>
                </div>
              </div>
            </div>

            <div className="relative min-w-0 lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
                <img
                  src={about.teamImage}
                  alt="Pi Strategies team collaborating on visual direction and creative materials"
                  className="aspect-[4/3] w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="mt-4 inline-flex items-center gap-4 rounded-2xl border border-white/15 bg-[#181B24] px-5 py-3.5 shadow-xl sm:absolute sm:-bottom-5 sm:left-6 sm:mt-0">
                <span className="text-3xl font-semibold text-[#DDAD95]">π</span>
                <span className="text-xs font-medium uppercase tracking-[0.18em] text-white/70">
                  Possibilities Without Limit
                </span>
              </div>
            </div>
          </div>

          {/* Our Values */}
          <div className="space-y-8 border-t border-white/10 pt-16">
            <div>
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.22em] text-[#DDAD95]">
                Our Values
              </span>
              <h3 className="mt-2 text-2xl font-medium tracking-tight text-white sm:text-3xl">
                What drives everything we do.
              </h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {about.values.map(val => (
                <div
                  key={val.num}
                  className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 transition hover:border-[#DDAD95]/40"
                >
                  <div className="font-mono text-xs font-semibold tracking-widest text-[#DDAD95]">
                    {val.num}
                  </div>
                  <h4 className="mt-3 text-base font-medium text-white">{val.title}</h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#8C8F9A] sm:text-sm">
                    {val.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* The Pi Signature */}
          <div className="grid gap-8 rounded-3xl border border-white/10 bg-white/[0.02] p-6 sm:p-8 lg:grid-cols-12 lg:items-center lg:p-10">
            <div className="lg:col-span-4">
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.22em] text-[#EFCEBE]">
                The Pi Signature
              </span>
              <h3 className="mt-2 text-2xl font-medium tracking-tight text-white sm:text-3xl">
                Strategy with room to grow.
              </h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:col-span-8">
              {about.signature.map(pt => (
                <div
                  key={pt.num}
                  className="rounded-2xl border border-white/10 bg-black/25 p-4"
                >
                  <span className="font-mono text-xs text-[#DDAD95]">{pt.num}</span>
                  <h4 className="mt-2 text-base font-medium text-white">{pt.title}</h4>
                  <p className="mt-1 text-xs text-[#8C8F9A]">{pt.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Leadership + Quote */}
          <div className="space-y-8 border-t border-white/10 pt-16">
            <div>
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.22em] text-[#DDAD95]">
                Leadership
              </span>
              <h3 className="mt-2 text-2xl font-medium tracking-tight text-white sm:text-3xl">
                The minds behind the brand.
              </h3>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {leadership.map(leader => (
                <div
                  key={leader.name}
                  className="flex flex-col gap-5 rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:flex-row sm:items-center sm:p-6"
                >
                  <img
                    src={leader.image}
                    alt={`${leader.name}, ${leader.role} of Pi Strategies`}
                    className="h-28 w-28 shrink-0 rounded-2xl border border-white/10 object-cover object-top sm:h-32 sm:w-32"
                    loading="lazy"
                  />
                  <div className="min-w-0 space-y-2">
                    <div>
                      <h4 className="text-lg font-medium text-white">{leader.name}</h4>
                      <span className="text-xs font-medium uppercase tracking-wider text-[#DDAD95]">
                        {leader.role}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#8C8F9A]">{leader.bio}</p>
                    <div className="flex flex-wrap gap-2 pt-1 text-xs">
                      {leader.website ? (
                        <a
                          href={leader.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg border border-white/15 px-2.5 py-1 text-white/80 hover:border-[#DDAD95] hover:text-white"
                        >
                          Website
                        </a>
                      ) : null}
                      {leader.linkedin ? (
                        <a
                          href={leader.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg border border-white/15 px-2.5 py-1 text-white/80 hover:border-[#DDAD95] hover:text-white"
                        >
                          LinkedIn
                        </a>
                      ) : null}
                      {leader.instagram ? (
                        <a
                          href={leader.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg border border-white/15 px-2.5 py-1 text-white/80 hover:border-[#DDAD95] hover:text-white"
                        >
                          Instagram
                        </a>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 sm:p-8">
              <p className="text-xl font-medium leading-snug tracking-tight text-white sm:text-2xl">
                &ldquo;<span className="text-[#DDAD95]">π</span> represents infinity — the
                possibilities we create for your brand are truly{' '}
                <em className="italic text-[#EFCEBE]">limitless</em>.&rdquo;
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs uppercase tracking-widest text-[#8C8F9A]">
                  {about.quote.author}
                </span>
                <div className="flex flex-wrap gap-2">
                  {about.quote.pillars.map(pill => (
                    <span
                      key={pill}
                      className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/80"
                    >
                      {pill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SERVICES: END-TO-END SOLUTIONS ─── */}
      <section
        id="services"
        ref={servicesRef}
        className="relative z-10 border-t border-white/10 bg-[#0E1016] px-4 py-20 text-white sm:px-6 md:px-12 md:py-28 lg:px-20"
      >
        <div className="mx-auto max-w-6xl space-y-16 md:space-y-20">
          <div className="max-w-3xl space-y-4">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.22em] text-[#DDAD95]">
              What We Do
            </span>
            <h2 className="text-3xl font-medium leading-[1.1] tracking-tight text-white sm:text-4xl md:text-5xl">
              Marketing and branding for business growth.
            </h2>
            <p className="text-sm leading-relaxed text-[#8C8F9A] sm:text-base">
              Pi Strategies helps businesses in Nepal grow with brand strategy, digital marketing,
              social media, creative campaigns and digital experiences.
            </p>
          </div>

          <div className="space-y-14 md:space-y-20">
            {serviceDetails.map((svc, idx) => {
              const reversed = idx % 2 === 1;
              return (
                <div
                  key={svc.num}
                  className="grid items-center gap-8 rounded-3xl border border-white/10 bg-white/[0.02] p-5 sm:p-8 lg:grid-cols-12 lg:gap-12"
                >
                  <div
                    className={`relative min-w-0 lg:col-span-6 ${reversed ? 'lg:order-2' : ''}`}
                  >
                    <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/30">
                      <img
                        src={svc.image}
                        alt={svc.label}
                        className="aspect-[16/11] w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <span className="absolute left-4 top-4 rounded-xl border border-white/15 bg-[#12141B]/90 px-3 py-1.5 font-mono text-xs font-semibold tracking-widest text-[#DDAD95] backdrop-blur-sm">
                      {svc.num}
                    </span>
                  </div>

                  <div
                    className={`min-w-0 space-y-5 lg:col-span-6 ${reversed ? 'lg:order-1' : ''}`}
                  >
                    <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-[#EFCEBE]">
                      {svc.label}
                    </span>
                    <h3 className="text-2xl font-medium leading-tight tracking-tight text-white sm:text-3xl">
                      {svc.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#8C8F9A] sm:text-base">
                      {svc.description}
                    </p>
                    <ul className="grid gap-2 pt-1 text-sm text-white/85 sm:grid-cols-2">
                      {svc.features.map(feat => (
                        <li key={feat} className="flex items-start gap-2">
                          <span className="mt-0.5 text-[#DDAD95]">✓</span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => onSelectService(svc.label)}
                        className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-medium text-[#1F2430] transition hover:bg-[#EFCEBE]"
                      >
                        <span>Start a Project</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
