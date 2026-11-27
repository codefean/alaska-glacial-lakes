import React, { useEffect, useState } from "react";
import FloodTable from "./FloodTable";
import "./GLOFData.css";
import Papa from "papaparse";

const S3_CSV_URL_Ref = "https://agfd-data.s3.us-west-2.amazonaws.com/references.csv";

const GLOFData = () => {
  const [references, setReferences] = useState([]);

  useEffect(() => {
    fetch(S3_CSV_URL_Ref)
      .then((response) => response.text())
      .then((csvText) => {
        const parsed = Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
        });
        setReferences(parsed.data);
      })
      .catch((error) => {
        console.error("Error loading references.csv:", error);
      });
  }, []);

  return (
    <div className="data-page">
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">Glacier lakes dataset</span>
          <h1>Explore lake impacts</h1>
          <p>
            Glacial lake data will be updated to incorporate the latest information and share potential
            downstream impacts. The current dataset focuses on lakes with documented flood hazards. Starting in
            2026, research efforts will expand to identify lakes that may pose future flood risks.
          </p>
        </div>
      </header>

      <section className="container data-table-section">
        <FloodTable type="current" />
      </section>

      {references.length > 0 && (
        <section className="container data-sources">
          <h2>Data sources</h2>
          <ul>
            {references.map((ref, index) => (
              <li key={index}>
                <a href={ref.url} target="_blank" rel="noopener noreferrer">
                  {ref.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default GLOFData;
