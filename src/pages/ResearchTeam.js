import React, { useEffect, useState } from "react";
import Papa from "papaparse";
import "./ResearchTeam.css";

const S3_CSV_URL = "https://agfd-data.s3.us-west-2.amazonaws.com/research-team.csv";

const FUNDING = [
  {
    href: "https://www.nsf.gov/awardsearch/showAward?AWD_ID=2438778&HistoricalAwards=false",
    funder: "National Science Foundation",
    project: "Confronting Hazards, Impacts and Risk for a Resilient Planet (CHIRRP)",
    logo: "NSF.png",
  },
  {
    href: "https://akcasc.org/",
    funder: "Alaska Climate Adaptation Science Center",
    project: "Improving Early Warning Forecasting and Mitigation for Glacier Lake Outburst Floods in Alaska",
    logo: "ACASC2.png",
  },
];

const isEmail = (value) => value && value.includes("@") && !value.startsWith("http");

// Photos in the CSV are site-relative ("/images/x.jpg"); prefix them so they also work
// when the site lives in a sub-folder (e.g. codefean.github.io/alaska-glacial-lakes)
const photoSrc = (src) => (src && src.startsWith("/") ? `${process.env.PUBLIC_URL}${src}` : src);

const ResearchTeam = () => {
  const [teamMembers, setTeamMembers] = useState([]);

  useEffect(() => {
    fetch(S3_CSV_URL)
      .then((response) => response.text())
      .then((csvText) => {
        const parsed = Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
        });
        setTeamMembers(parsed.data);
      })
      .catch((error) => {
        console.error("Error loading research-team.csv:", error);
      });
  }, []);

  return (
    <div className="team-page">
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">Funded by NSF and AK CASC</span>
          <h1>Research team</h1>
          <p>
            Our research focuses on understanding and predicting glacier outburst floods. We combine field
            observations, satellite data and advanced computer models to study how glaciers store and release
            water. This work helps us assess current and future flood hazards as glaciers retreat, identify
            locations most prone to glacial floods across Alaska and western British Columbia, and improve
            forecasting tools to protect communities and infrastructure.
          </p>
        </div>
      </header>

      <section className="container team-section">
        <ul className="team-grid">
          {teamMembers.map((member) => {
            const href = member.website
              ? isEmail(member.website)
                ? `mailto:${member.website}`
                : member.website
              : null;
            const external = href && href.startsWith("http");

            return (
              <li key={member.id || member.name} className="team-card">
                <div className="team-card-photo">
                  {member.image && <img src={photoSrc(member.image)} alt={`Portrait of ${member.name}`} loading="lazy" />}
                </div>
                <div className="team-card-info">
                  <h2 className="team-card-name">
                    {href ? (
                      <a
                        href={href}
                        target={external ? "_blank" : undefined}
                        rel={external ? "noopener noreferrer" : undefined}
                      >
                        {member.name}
                      </a>
                    ) : (
                      member.name
                    )}
                  </h2>
                  <p className="team-card-role">{member.role}</p>
                  <p className="team-card-affiliation">{member.affiliation}</p>
                  <p className="team-card-bio">{member.bio}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="container team-section">
        <h2 className="section-title">Funding sources</h2>
        <ul className="funding-grid">
          {FUNDING.map((f) => (
            <li key={f.href}>
              <a href={f.href} target="_blank" rel="noopener noreferrer" className="funding-card">
                <img src={`${process.env.PUBLIC_URL}/${f.logo}`} alt="" className="funding-logo" />
                <span>
                  <span className="funding-funder">{f.funder}</span>
                  <span className="funding-project">{f.project}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default ResearchTeam;
