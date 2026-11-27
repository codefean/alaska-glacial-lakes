import React from "react";
import "./aboutglaciallakes.css";

const STORY_MAP_URL = "https://storymaps.arcgis.com/stories/f67262b3d214409b9840386c25ec1bea";

const AboutGlacialLakes = () => {
  return (
    <div className="hazards-page">
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">Glacial lake hazards</span>
          <h1>Ice-dammed glacial lakes</h1>
          <p>
            Ice-dammed glacial lakes represent a serious flood hazard in Alaska. These lakes form when glaciers
            block natural valleys, creating reservoirs that can release suddenly and catastrophically. Explore
            the story map below to learn how they work.
          </p>
        </div>
      </header>

      <section className="container hazards-story">
        <div className="story-map-frame">
          <iframe
            src={STORY_MAP_URL}
            title="Ice-dammed glacial lakes story map"
            allowFullScreen
            allow="geolocation"
            loading="lazy"
          />
        </div>
        <a className="btn btn-outline story-map-open" href={STORY_MAP_URL} target="_blank" rel="noopener noreferrer">
          Open the story map in a new tab
        </a>
      </section>
    </div>
  );
};

export default AboutGlacialLakes;
