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
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {currentUser.picture ? (
                <img
                  src={currentUser.picture}
                  alt={currentUser.name}
                  className="w-10 h-10 rounded-full"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                  <User className="w-5 h-5 text-orange-600" />
                </div>
              )}
              <div className="text-left">
                <p className="font-semibold">{currentUser.name}</p>
                <p className="text-xs text-slate-500 capitalize">{currentUser.role}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {currentUser.role === "customer" && creatorApplication?.status === "none" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onNavigate("apply-creator")}
                  className="text-orange-600 border-orange-300"
                  data-testid="become-creator-btn"
                >
                  <Package className="w-4 h-4 mr-1" />
                  Become a Creator
                </Button>
              )}
              {currentUser.role === "customer" && creatorApplication?.status === "pending" && (
                <Badge variant="outline" className="text-amber-600">
                  Creator App Pending
                </Badge>
              )}
              <Badge variant="outline">{jobCount} Jobs</Badge>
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
