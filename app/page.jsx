"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { features } from "@/data/features";
import { howItWorks } from "@/data/howItWorks";
import { faqs } from "@/data/faqs";
import { startLandingEffects } from "./landing-effects";
import "./landing.css";

const VIDEO = "/door.mp4";
const SHORT_NAMES = ["Guidance", "Interview", "Insights", "Resume"];
const STATS = [
  { end: 50, suffix: "+", label: "Specializations" },
  { end: 10, suffix: "/hr", label: "AI Quizzes" },
  { text: "<0.4s", label: "Cached Search" },
  { text: "24/7", label: "AI Support" },
];

// the liquid blobs behind buttons and the menu
const Goo = ({ sizes = [24, 18, 14] }) => (
  <span className="goo" aria-hidden="true">
    <b />
    {sizes.map((size, i) => (
      <b key={size} style={{ "--s": `${size}px`, "--t": ["1.1s", ".8s", ".65s"][i] }} />
    ))}
  </span>
);

const PillLink = ({ href, children }) => (
  <Link href={href} className="pill">
    <span>{children}</span>
    <Goo />
  </Link>
);

export default function LandingPage() {
  const root = useRef(null);
  useEffect(() => startLandingEffects(root.current), []);

  return (
    <div className="lp" ref={root}>
      <link
        rel="stylesheet"
        precedence="default"
        href="https://fonts.googleapis.com/css2?family=Manrope:wght@300..700&family=Doto:wght,ROND@100..900,100&display=swap"
      />

      <div className="bg">
        <video src={VIDEO} autoPlay muted playsInline preload="auto" aria-hidden="true" />
        <video src={VIDEO} muted playsInline preload="auto" aria-hidden="true" style={{ opacity: 0 }} />
        <canvas id="soft" width="320" height="180" aria-hidden="true" />
        <div className="edge" />
      </div>
      <div className="scrim" />
      <div className="shade" />
      <div className="glow"><i /><i /></div>

      <nav>
        <a className="logo" href="#"><img src="/logo.png" alt="SensAI logo" /></a>
        <div className="links">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#start">Get started</a>
          <Goo sizes={[24, 18, 13]} />
        </div>
        <SignedOut>
          <SignInButton>
            <button type="button" className="pill ink">
              <span>Sign in</span>
              <Goo />
            </button>
          </SignInButton>
        </SignedOut>
        <SignedIn>
          <div className="user">
            <PillLink href="/dashboard">Dashboard</PillLink>
            <UserButton />
          </div>
        </SignedIn>
      </nav>

      <div className="hero">
        <div className="copy">
          <h1>Your next career move,<br />sharpened by AI.</h1>
          <p>Practice interviews, build your resume and see where your industry is heading, all in one place.</p>
          <PillLink href="/dashboard">Get started</PillLink>
          <a className="ghost" href="#how">See how it works</a>
        </div>
      </div>

      <div style={{ position: "relative", zIndex: 2 }}>
        <section id="features">
          <div className="head" tabIndex={0} role="button">
            <h2>Powerful Features For Your Career Growth</h2>
            <p className="lead">Empowering you with AI-driven tools, guidance, and opportunities.</p>
          </div>
          <div className="grid">
            {features.map((feature, i) => (
              <div className="card" data-n={SHORT_NAMES[i]} key={feature.title}>
                {feature.icon}
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="stats r">
            {STATS.map((stat) => (
              <div key={stat.label}>
                {stat.end ? (
                  <b data-t={stat.end} data-s={stat.suffix}>{`${stat.end}${stat.suffix}`}</b>
                ) : (
                  <b>{stat.text}</b>
                )}
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section id="how">
          <h2 className="r">How It Works</h2>
          <p className="lead r">Four simple steps to accelerate your career growth</p>
          <div className="grid how">
            {howItWorks.map((item) => (
              <div className="r" key={item.title}>
                <i>{item.icon}</i>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="faq">
          <h2 className="r">Frequently Asked Questions</h2>
          <p className="lead r">Find answers to common questions about our platform</p>
          <div className="faq">
            {faqs.map((faq) => (
              <details className="r" key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="start">
          <div className="end r">
            <h2>Ready to Accelerate Your Career?</h2>
            <p className="lead">Advance your career with AI-powered guidance.</p>
            <PillLink href="/dashboard">Start Your Journey Today</PillLink>
          </div>
        </section>
        <footer className="lp-foot">Made by Shivam 😎</footer>
      </div>

      <svg style={{ position: "absolute", width: 0, height: 0 }} aria-hidden="true">
        <filter id="goo">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" />
          <feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 20 -9" />
        </filter>
      </svg>
    </div>
  );
}
