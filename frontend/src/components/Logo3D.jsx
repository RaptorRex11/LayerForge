import React from "react";

export function Logo3D({ size = "large" }) {
  const isLarge = size === "large";

  return (
    <div className="logo-3d-wrapper" data-testid="logo-3d">
      <div className={`logo-3d-container ${isLarge ? "logo-lg" : "logo-sm"}`}>
        <div className="logo-3d-glow" />
        <img
          src="/layerforge-logo.png"
          alt="LayerForge - 3D Printing Innovations"
          className="logo-3d-image"
          draggable={false}
        />
      </div>
    </div>
  );
}
