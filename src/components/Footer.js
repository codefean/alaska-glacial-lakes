import React from "react";
import "./Footer.css";

const PUBLIC = process.env.PUBLIC_URL;

const PARTNERS = [
  { href: "https://uas.alaska.edu/", src: "UAS.png", alt: "University of Alaska Southeast", h: 64 },
  { href: "https://cmu.edu/", src: "CMU.png", alt: "Carnegie Mellon University", h: 54 },
  { href: "https://nsf.gov/", src: "NSF.png", alt: "National Science Foundation", h: 64 },
  { href: "https://akcasc.gov/", src: "ACASC2.png", alt: "Alaska Climate Adaptation Science Center", h: 48 },
  { href: "https://usgs.gov/", src: "USGS.png", alt: "U.S. Geological Survey", h: 40 },
  { href: "https://www.iarc.uaf.edu/", src: "IARC.png", alt: "International Arctic Research Center", h: 42 },
  { href: "https://www.uaf.edu/", src: "UAF.png", alt: "University of Alaska Fairbanks", h: 64 },
];

const Footer = () => (
  <footer className="site-footer">
    <div className="container footer-inner">
      <h2 className="footer-heading">Supported by</h2>

      <ul className="footer-logos">
        {PARTNERS.map((p) => (
          <li key={p.href}>
            <a href={p.href} target="_blank" rel="noopener noreferrer" className="footer-logo-tile">
              <img src={`${PUBLIC}/${p.src}`} alt={p.alt} style={{ maxHeight: p.h }} />
            </a>
          </li>
        ))}
      </ul>

      <div className="footer-meta">
        <p>
          Questions or a lake to add? Email{" "}
          <a href="mailto:UAS-GLOF-info@alaska.edu">UAS-GLOF-info@alaska.edu</a>
        </p>
        <p>
          The{" "}
          <a href="https://www.alaska.edu/alaska" target="_blank" rel="noopener noreferrer">
            University of Alaska
          </a>{" "}
          is an Equal Opportunity/Equal Access Employer and Educational Institution. The University is committed to a{" "}
          <a href="https://www.alaska.edu/nondiscrimination" target="_blank" rel="noopener noreferrer">
            policy of nondiscrimination
          </a>{" "}
          against individuals on the basis of any legally protected status.
        </p>
        <p>
          UA is committed to providing accessible websites.{" "}
          <a href="https://www.alaska.edu/webaccessibility" target="_blank" rel="noopener noreferrer">
            Learn more about UA’s notice of web accessibility.
          </a>
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
