import React, { useMemo } from "react";
import { NavLink } from "react-router-dom";
import "./Home.css";
import SBmodel from "./SBmodel";
import HeroLakeMap from "./HeroLakeMap";
import FEATURED_LAKES from "./featuredLakes";

const PUBLIC = process.env.PUBLIC_URL;

const cardData = [
  {
    title: "Glacial Lake Map",
    link: "/map",
    image: `${PUBLIC}/images/flood-map.png`,
    description: "Known and predicted locations of glacial lake outburst floods.",
    cta: "Open map",
  },
  {
    title: "Explore Data",
    link: "/data",
    image: `${PUBLIC}/images/flood-events.jpg`,
    description: "Impacts, flood records and sources for each lake.",
    cta: "Browse data",
  },
  {
    title: "Glacial Lake Hazards",
    link: "/about-glacial-lakes",
    image: `${PUBLIC}/images/glof-hazard.jpg`,
    description: "How ice-dammed lakes form, fill and release.",
    cta: "Learn more",
  },
  {
    title: "Research Team",
    link: "/research-team",
    image: `${PUBLIC}/images/suicide-basin.jpg`,
    description: "The scientists and partners behind the project.",
    cta: "Meet the team",
  },
];

const faqData = [
  {
    question: "What are glacial lake outburst floods (GLOFs)?",
    answer:
      "Glacial lake outburst floods (GLOFs) happen when ice-dammed or moraine-dammed lakes release large volumes of water to downstream river systems.",
  },
  {
    question: "What is an ice-dammed glacial lake?",
    answer:
      "Ice-dammed lakes form when glacial ice blocks the drainage of rivers or meltwater. These lakes often occur along the margins of mountain and icefield glaciers.",
  },
  {
    question: "What if I find an ice-dammed glacial lake that is not listed?",
    answer: (
      <>
        Please email us the coordinates or additional information at{" "}
        <a href="mailto:UAS-GLOF-info@alaska.edu">UAS-GLOF-info@alaska.edu</a>.
      </>
    ),
  },
];

const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const Chevron = () => (
  <svg className="faq-chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M6 9l6 6 6-6" />
  </svg>
);

const Home = () => {
  // A different featured lake on every page load
  const heroLake = useMemo(() => FEATURED_LAKES[Math.floor(Math.random() * FEATURED_LAKES.length)], []);

  return (
    <div className="home">
      {/* ---------- Hero ---------- */}
      <section className="home-hero">
        <HeroLakeMap lake={heroLake} fallbackSrc={`${PUBLIC}/images/flood-map.png`} />
        <div className="home-hero-shade" aria-hidden="true" />
        <div className="home-hero-fade" aria-hidden="true" />

        <div className="container home-hero-content">
          <span className="eyebrow">Glacier lake outburst floods</span>
          <h1>Explore glacial lakes across Alaska, British Columbia and the Yukon</h1>
          <p>
            An interactive record of known ice-dammed lakes and the downstream communities their outburst
            floods can reach.
          </p>
          <div className="home-hero-actions">
            <NavLink to="/map" className="btn btn-primary">
              Open the lake map <Arrow />
            </NavLink>
            <NavLink to="/data" className="btn btn-ghost">
              Explore the data
            </NavLink>
          </div>
        </div>

        <NavLink to="/map" className="home-hero-key">
          <span className="home-hero-key-label">Featured lake</span>
          <span className="home-hero-key-name">{heroLake.name}</span>
          <span aria-hidden="true">→</span>
        </NavLink>
      </section>

      {/* ---------- Explore cards ---------- */}
      <section className="container home-explore">
        <div className="home-section-head">
          <h2 className="section-title">Explore the dashboard</h2>
        </div>
        <div className="home-cards">
          {cardData.map((card) => (
            <NavLink to={card.link} key={card.title} className="home-card">
              <img src={card.image} alt="" className="home-card-img" loading="lazy" />
              <span className="home-card-body">
                <span className="home-card-title">{card.title}</span>
                <span className="home-card-desc">{card.description}</span>
                <span className="home-card-cta">
                  {card.cta} <span aria-hidden="true">→</span>
                </span>
              </span>
            </NavLink>
          ))}
        </div>
      </section>

      {/* ---------- How they work + 3D model ---------- */}
      <section className="container section home-split">
        <div className="home-split-text">
          <span className="eyebrow">How they work</span>
          <h2 className="section-title">Ice-dammed glacial lakes</h2>
          <p>
            Ice-dammed glacial lakes represent a serious flood hazard. These lakes form when glaciers block
            natural valleys, creating reservoirs that can release suddenly. As glaciers retreat, more glacial
            lakes become exposed.
          </p>
          <NavLink to="/about-glacial-lakes" className="btn btn-outline">
            Read about the hazard
          </NavLink>
        </div>
        <div className="home-split-model">
          <SBmodel />
        </div>
      </section>

      {/* ---------- About + forecasting + FAQ ---------- */}
      <section className="container section home-info">
          <article className="card home-info-card">
            <h3>About this dashboard</h3>
            <p>
              This dashboard provides an interactive view of the locations of known glacier-dammed lakes in
              Alaska, British Columbia and Yukon. Glacier-dammed lakes can impound large volumes of water,
              creating the potential for downstream glacier lake outburst floods (GLOFs). In the region, GLOFs
              pose a threat to infrastructure in communities ranging from the Kenai Peninsula to Valdez and
              Juneau.
            </p>
            <p>
              Created by the University of Alaska Southeast in cooperation with the Alaska Climate Adaptation
              Science Center, with funding from the National Science Foundation and the Alaska Climate
              Adaptation Science Center.
            </p>
          </article>

          <article className="card home-info-card">
            <span className="badge">In progress</span>
            <h3>Glacial lake forecasting</h3>
            <p>
              Over the coming years, our team will project the potential formation and locations of
              ice-dammed glacial lakes across Alaska, British Columbia and Yukon, integrating state-of-the-art
              glacier evolution models with the latest climate projections to identify where new glacial
              lakes are likely to emerge.
            </p>
          </article>

        <div className="card home-info-card home-faq">
          <h3>Frequently asked questions</h3>
          {faqData.map((faq) => (
            <details key={faq.question} className="faq-item">
              <summary>
                <span>{faq.question}</span>
                <Chevron />
              </summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ---------- Contact ---------- */}
      <section className="container section home-contact-wrap">
        <div className="home-contact">
          <div>
            <h2>Questions, corrections or a lake to add?</h2>
            <p>This dashboard is maintained by the University of Alaska Southeast.</p>
          </div>
          <a href="mailto:UAS-GLOF-info@alaska.edu" className="btn btn-primary">
            Email the team
          </a>
        </div>
      </section>
    </div>
  );
};

export default Home;
