import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { User, Star, Search, ExternalLink } from "lucide-react";

export function Marketplace({
  creators,
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  materialFilter,
  onMaterialChange,
  onSelectCreator,
  onViewPortfolio,
}) {
  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search creators..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
            data-testid="search-creators-input"
          />
        </div>
        <Select value={categoryFilter} onValueChange={onCategoryChange}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="functional">Functional Parts</SelectItem>
            <SelectItem value="artistic">Artistic</SelectItem>
            <SelectItem value="miniatures">Miniatures</SelectItem>
            <SelectItem value="prototyping">Prototyping</SelectItem>
            <SelectItem value="architectural">Architectural</SelectItem>
            <SelectItem value="props">Props & Cosplay</SelectItem>
            <SelectItem value="educational">Educational</SelectItem>
            <SelectItem value="medical">Medical</SelectItem>
          </SelectContent>
        </Select>
        <Select value={materialFilter} onValueChange={onMaterialChange}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Material" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Materials</SelectItem>
            <SelectItem value="PLA">PLA</SelectItem>
            <SelectItem value="PLA-CF">PLA-CF</SelectItem>
            <SelectItem value="PETG">PETG</SelectItem>
            <SelectItem value="ABS">ABS</SelectItem>
            <SelectItem value="TPU">TPU</SelectItem>
            <SelectItem value="Nylon">Nylon</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card data-testid="creator-marketplace">
        <CardHeader>
          <CardTitle>Available Creators</CardTitle>
          <CardDescription>Choose a trusted 3D printing service</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {creators.length === 0 ? (
            <p className="text-center text-slate-500 py-8">No creators available</p>
          ) : (
            creators.map((c) => (
              <Card key={c.creator_id} className="card-steel">
                <CardContent className="p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      {c.picture ? (
                        <img src={c.picture} alt={c.name} className="w-12 h-12 rounded-full profile-pic-border" />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center profile-pic-border">
                          <User className="w-6 h-6 text-orange-600" />
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="font-bold text-lg" style={{ color: 'var(--navy-deep)' }}>{c.name}</p>
                        <div className="flex items-center gap-1 text-sm">
                          <Star className="w-4 h-4 fill-orange-500 text-orange-500" />
                          <span className="font-semibold">
                            {c.avg_rating ? c.avg_rating.toFixed(1) : "New"}
                          </span>
                          <span className="text-steel-600">({c.ratings.length} reviews)</span>
                        </div>
                        {c.specialty && (
                          <p className="text-xs text-steel-600 mt-1">{c.specialty}</p>
                        )}
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {c.years_experience ? `${c.years_experience} yrs` : "New"}
                    </Badge>
                  </div>

                  {c.categories && c.categories.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {c.categories.slice(0, 3).map((cat) => (
                        <Badge key={cat} variant="secondary" className="text-xs">
                          {cat}
                        </Badge>
                      ))}
                      {c.categories.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{c.categories.length - 3}
                        </Badge>
                      )}
                    </div>
                  )}

                  <div className="text-xs">
                    <span className="font-semibold text-steel-700">Materials:</span>{" "}
                    <span className="text-steel-600">
                      {c.materials?.join(", ") || "PLA, PLA-CF"}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      className="flex-1 btn-primary"
                      onClick={() => onSelectCreator(c)}
                      data-testid={`select-creator-${c.creator_id}-btn`}
                    >
                      Request Print
                    </Button>
                    {onViewPortfolio && (
                      <Button
                        variant="outline"
                        onClick={() => onViewPortfolio(c.creator_id)}
                        data-testid={`view-portfolio-${c.creator_id}-btn`}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
