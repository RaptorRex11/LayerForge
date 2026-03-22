import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User, Package, LogOut } from "lucide-react";
import { Logo3D } from "@/components/Logo3D";

export function Header({ currentUser, jobCount, creatorApplication, onNavigate, onLogout }) {
  return (
    <div className="text-center space-y-4">
      <Logo3D size="large" />

      <Card className="bg-white/50 backdrop-blur">
        <CardContent className="p-3 md:p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 md:gap-3 min-w-0">
              {currentUser.picture ? (
                <img
                  src={currentUser.picture}
                  alt={currentUser.name}
                  className="w-8 h-8 md:w-10 md:h-10 rounded-full flex-shrink-0"
                />
              ) : (
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 md:w-5 md:h-5 text-orange-600" />
                </div>
              )}
              <div className="text-left min-w-0">
                <p className="font-semibold text-sm md:text-base truncate">{currentUser.name}</p>
                <p className="text-xs text-slate-500 capitalize">{currentUser.role}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 md:gap-2 flex-shrink-0">
              {currentUser.role === "customer" && creatorApplication?.status === "none" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onNavigate("apply-creator")}
                  className="text-orange-600 border-orange-300 hidden md:flex"
                  data-testid="become-creator-btn"
                >
                  <Package className="w-4 h-4 mr-1" />
                  Become a Creator
                </Button>
              )}
              {currentUser.role === "customer" && creatorApplication?.status === "none" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onNavigate("apply-creator")}
                  className="text-orange-600 border-orange-300 md:hidden"
                  data-testid="become-creator-btn-mobile"
                >
                  <Package className="w-4 h-4" />
                </Button>
              )}
              {currentUser.role === "customer" && creatorApplication?.status === "pending" && (
                <Badge variant="outline" className="text-amber-600 text-xs">
                  Pending
                </Badge>
              )}
              <Badge variant="outline" className="text-xs">{jobCount} Jobs</Badge>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onNavigate("profile")}
                data-testid="profile-btn"
              >
                <User className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={onLogout}
                data-testid="logout-btn"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
