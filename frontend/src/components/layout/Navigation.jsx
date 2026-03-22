import React from "react";
import { Button } from "@/components/ui/button";
import { Home, Package, Camera, User } from "lucide-react";

export function Navigation({ currentUser, step, onNavigate, pendingCreatorsCount }) {
  return (
    <div className="flex gap-2 justify-center flex-wrap">
      <Button
        variant={step === "creators" ? "default" : "outline"}
        onClick={() => onNavigate("creators")}
        data-testid="nav-marketplace-btn"
      >
        <Home className="w-4 h-4 mr-1" />
        Marketplace
      </Button>
      {currentUser.role !== "admin" && (
        <Button
          variant={step === "track" ? "default" : "outline"}
          onClick={() => onNavigate("track")}
          data-testid="nav-track-btn"
        >
          <Package className="w-4 h-4 mr-1" />
          My Jobs
        </Button>
      )}
      <Button
        variant={step === "gallery" ? "default" : "outline"}
        onClick={() => onNavigate("gallery")}
        data-testid="nav-gallery-btn"
      >
        <Camera className="w-4 h-4 mr-1" />
        Gallery
      </Button>
      {currentUser.role === "admin" && (
        <Button
          variant={step === "pending-creators" ? "default" : "outline"}
          onClick={() => onNavigate("pending-creators")}
          data-testid="nav-pending-btn"
        >
          <User className="w-4 h-4 mr-1" />
          Pending ({pendingCreatorsCount})
        </Button>
      )}
    </div>
  );
}
