import React from "react";
import { Button } from "@/components/ui/button";
import { Home, Package, Camera, User } from "lucide-react";

export function Navigation({ currentUser, step, onNavigate, pendingCreatorsCount }) {
  return (
    <div className="flex gap-1.5 md:gap-2 justify-center flex-wrap">
      <Button
        size="sm"
        variant={step === "creators" ? "default" : "outline"}
        onClick={() => onNavigate("creators")}
        data-testid="nav-marketplace-btn"
        className="text-xs md:text-sm"
      >
        <Home className="w-4 h-4 mr-1" />
        <span className="hidden sm:inline">Marketplace</span>
        <span className="sm:hidden">Market</span>
      </Button>
      {currentUser.role !== "admin" && (
        <Button
          size="sm"
          variant={step === "track" ? "default" : "outline"}
          onClick={() => onNavigate("track")}
          data-testid="nav-track-btn"
          className="text-xs md:text-sm"
        >
          <Package className="w-4 h-4 mr-1" />
          <span className="hidden sm:inline">My Jobs</span>
          <span className="sm:hidden">Jobs</span>
        </Button>
      )}
      <Button
        size="sm"
        variant={step === "gallery" ? "default" : "outline"}
        onClick={() => onNavigate("gallery")}
        data-testid="nav-gallery-btn"
        className="text-xs md:text-sm"
      >
        <Camera className="w-4 h-4 mr-1" />
        Gallery
      </Button>
      {currentUser.role === "admin" && (
        <Button
          size="sm"
          variant={step === "pending-creators" ? "default" : "outline"}
          onClick={() => onNavigate("pending-creators")}
          data-testid="nav-pending-btn"
          className="text-xs md:text-sm"
        >
          <User className="w-4 h-4 mr-1" />
          Pending ({pendingCreatorsCount})
        </Button>
      )}
    </div>
  );
}
