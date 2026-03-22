import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Star, MapPin, Clock, Wrench, Package, Camera,
  ExternalLink, ChevronLeft, Copy, Check, Printer
} from "lucide-react";
import { API, BACKEND_URL } from "@/lib/constants";
import { Logo3D } from "@/components/Logo3D";

function resolvePhotoUrl(url) {
  if (!url) return null;
  if (url.startsWith("/api/")) return `${BACKEND_URL}${url}`;
  if (url.startsWith("http")) return url;
  return url;
}

export function CreatorPortfolio({ creatorId, isAuthenticated, onRequestPrint, onBack, onShowLogin }) {
  const [creator, setCreator] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [activePhoto, setActivePhoto] = useState(null);

  useEffect(() => {
    const loadCreator = async () => {
      try {
        const response = await fetch(`${API}/creators/${creatorId}/portfolio`);
        if (!response.ok) {
          if (response.status === 404) throw new Error("Creator not found");
          throw new Error("Failed to load creator");
        }
        setCreator(await response.json());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadCreator();
  }, [creatorId]);

  const handleCopyLink = () => {
    const url = `${window.location.origin}/#/creator/${creatorId}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleRequestPrint = () => {
    if (isAuthenticated && onRequestPrint) {
      onRequestPrint(creator);
    } else if (onShowLogin) {
      onShowLogin();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--navy-deep)' }}>
        <div className="animate-pulse text-white">Loading portfolio...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background: 'var(--navy-deep)' }}>
        <p className="text-white text-lg">{error}</p>
        <Button variant="outline" onClick={onBack} className="text-white border-white/30">
          <ChevronLeft className="w-4 h-4 mr-1" /> Go Back
        </Button>
      </div>
    );
  }

  const allPhotos = [
    ...(creator.sample_photos || []),
    ...(creator.gallery_photos || []).map(p => p.url),
  ];

  return (
    <div className="min-h-screen" style={{ background: 'var(--navy-deep)' }}>
      {/* Hero Banner */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-15"
          style={{
            background: 'radial-gradient(ellipse at 30% 20%, var(--orange-500) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, var(--navy-400) 0%, transparent 50%)',
          }}
        />
        <div className="max-w-5xl mx-auto px-4 md:px-8 pt-6 pb-10 relative z-10">
          {/* Top Nav */}
          <div className="flex items-center justify-between mb-8">
            <Button
              variant="ghost"
              onClick={onBack}
              className="text-white/70 hover:text-white hover:bg-white/10"
              data-testid="portfolio-back-btn"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopyLink}
                className="text-white/70 hover:text-white hover:bg-white/10"
                data-testid="portfolio-copy-link-btn"
              >
                {copied ? <Check className="w-4 h-4 mr-1 text-green-400" /> : <Copy className="w-4 h-4 mr-1" />}
                {copied ? "Copied!" : "Share"}
              </Button>
              <Logo3D size="small" />
            </div>
          </div>

          {/* Creator Info */}
          <div className="flex flex-col md:flex-row items-start gap-6">
            {/* Avatar */}
            <div className="flex-shrink-0">
              {creator.picture ? (
                <img
                  src={creator.picture}
                  alt={creator.name}
                  className="w-24 h-24 md:w-32 md:h-32 rounded-2xl object-cover"
                  style={{ border: '3px solid var(--orange-500)', boxShadow: '0 8px 32px rgba(255,107,53,0.3)' }}
                />
              ) : (
                <div
                  className="w-24 h-24 md:w-32 md:h-32 rounded-2xl flex items-center justify-center text-3xl font-bold"
                  style={{
                    background: 'linear-gradient(135deg, var(--orange-500), var(--glow-500))',
                    color: 'white',
                    boxShadow: '0 8px 32px rgba(255,107,53,0.3)',
                  }}
                >
                  {creator.name?.charAt(0)?.toUpperCase()}
                </div>
              )}
            </div>

            {/* Name & Details */}
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl md:text-4xl font-bold text-white mb-1">
                {creator.name}
              </h1>
              <p className="text-base md:text-lg mb-3" style={{ color: 'var(--orange-400)' }}>
                {creator.specialty}
              </p>

              <div className="flex flex-wrap gap-3 text-sm mb-4">
                {creator.avg_rating && (
                  <div className="flex items-center gap-1 text-white">
                    <Star className="w-4 h-4 fill-orange-400 text-orange-400" />
                    <span className="font-bold">{creator.avg_rating.toFixed(1)}</span>
                    <span className="text-white/50">({creator.total_ratings} reviews)</span>
                  </div>
                )}
                {creator.total_completed > 0 && (
                  <div className="flex items-center gap-1 text-white/70">
                    <Package className="w-4 h-4" />
                    {creator.total_completed} completed
                  </div>
                )}
                {creator.location && (
                  <div className="flex items-center gap-1 text-white/70">
                    <MapPin className="w-4 h-4" />
                    {creator.location}
                  </div>
                )}
                {creator.turnaround_days && (
                  <div className="flex items-center gap-1 text-white/70">
                    <Clock className="w-4 h-4" />
                    ~{creator.turnaround_days} day{creator.turnaround_days > 1 ? "s" : ""} turnaround
                  </div>
                )}
                {creator.years_experience && (
                  <div className="flex items-center gap-1 text-white/70">
                    <Wrench className="w-4 h-4" />
                    {creator.years_experience} yrs experience
                  </div>
                )}
              </div>

              {/* CTA */}
              <Button
                size="lg"
                className="btn-primary text-base px-8"
                onClick={handleRequestPrint}
                data-testid="portfolio-request-print-btn"
              >
                <Printer className="w-5 h-5 mr-2" />
                Request a Print
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 md:px-8 pb-16 space-y-8">

        {/* Bio */}
        {creator.bio && (
          <Card className="border-0" style={{
            background: 'linear-gradient(145deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)',
          }}>
            <CardContent className="p-5 md:p-6">
              <h2 className="text-lg font-semibold text-white mb-2">About</h2>
              <p className="text-sm md:text-base leading-relaxed" style={{ color: 'var(--steel-300)' }}>
                {creator.bio}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Materials", value: creator.materials?.length || 0, color: "var(--orange-500)" },
            { label: "Printers", value: creator.printers?.length || 0, color: "var(--steel-400)" },
            { label: "Categories", value: creator.categories?.length || 0, color: "var(--glow-500)" },
            { label: "Completed", value: creator.total_completed || 0, color: "#22c55e" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl p-4 text-center"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <p className="text-2xl font-bold" style={{ color: stat.color }}>{stat.value}</p>
              <p className="text-xs" style={{ color: 'var(--steel-400)' }}>{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Materials & Equipment */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Materials */}
          <Card className="border-0" style={{
            background: 'rgba(255,255,255,0.04)',
          }}>
            <CardContent className="p-5">
              <h3 className="text-sm font-semibold text-white mb-3">Available Materials</h3>
              <div className="flex flex-wrap gap-2">
                {(creator.materials || []).map((mat) => (
                  <Badge
                    key={mat}
                    className="text-xs px-3 py-1"
                    style={{
                      background: 'rgba(255,107,53,0.15)',
                      color: 'var(--orange-400)',
                      border: '1px solid rgba(255,107,53,0.3)',
                    }}
                  >
                    {mat}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Equipment */}
          <Card className="border-0" style={{
            background: 'rgba(255,255,255,0.04)',
          }}>
            <CardContent className="p-5">
              <h3 className="text-sm font-semibold text-white mb-3">Equipment</h3>
              <div className="space-y-2">
                {(creator.printers || []).map((printer, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Printer className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--steel-400)' }} />
                    <span className="text-sm" style={{ color: 'var(--steel-300)' }}>{printer}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Categories */}
        {creator.categories && creator.categories.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Specializes In</h3>
            <div className="flex flex-wrap gap-2">
              {creator.categories.map((cat) => (
                <Badge
                  key={cat}
                  variant="outline"
                  className="capitalize text-sm px-4 py-1.5"
                  style={{ color: 'var(--steel-300)', borderColor: 'rgba(255,255,255,0.15)' }}
                >
                  {cat}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Portfolio Photos */}
        {allPhotos.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Camera className="w-5 h-5" style={{ color: 'var(--orange-400)' }} />
              <h2 className="text-lg font-semibold text-white">Portfolio</h2>
              <span className="text-sm" style={{ color: 'var(--steel-500)' }}>({allPhotos.length})</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {allPhotos.map((url, i) => (
                <button
                  key={i}
                  onClick={() => setActivePhoto(activePhoto === i ? null : i)}
                  className={`aspect-square rounded-xl overflow-hidden transition-all duration-300 ${
                    activePhoto === i ? "col-span-2 row-span-2 md:col-span-2 md:row-span-2" : ""
                  }`}
                  style={{ border: '2px solid rgba(255,255,255,0.08)' }}
                >
                  <img
                    src={resolvePhotoUrl(url)}
                    alt={`Portfolio ${i + 1}`}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Ratings */}
        {creator.ratings_breakdown && creator.ratings_breakdown.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-white mb-4">Recent Reviews</h2>
            <div className="space-y-3">
              {creator.ratings_breakdown.slice(0, 5).map((rating, i) => {
                const avg = ((rating.quality + rating.speed + rating.pricing) / 3).toFixed(1);
                return (
                  <Card key={i} className="border-0" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Star className="w-4 h-4 fill-orange-400 text-orange-400" />
                        <span className="font-bold text-white">{avg}</span>
                        <Separator orientation="vertical" className="h-4" />
                        <div className="flex gap-3 text-xs" style={{ color: 'var(--steel-400)' }}>
                          <span>Quality: {rating.quality}/5</span>
                          <span>Speed: {rating.speed}/5</span>
                          <span>Value: {rating.pricing}/5</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom CTA */}
        <Separator style={{ borderColor: 'rgba(255,255,255,0.08)' }} />
        <div className="text-center space-y-4">
          <h2 className="text-xl font-bold text-white">
            Ready to work with {creator.name}?
          </h2>
          <p style={{ color: 'var(--steel-400)' }}>
            Describe your project and get a custom quote
          </p>
          <Button
            size="lg"
            className="btn-primary text-base px-10"
            onClick={handleRequestPrint}
            data-testid="portfolio-bottom-cta-btn"
          >
            <Printer className="w-5 h-5 mr-2" />
            Request a Print
          </Button>
        </div>

        {/* Footer */}
        <div className="text-center pt-8">
          <p className="text-xs" style={{ color: 'var(--steel-600)' }}>
            Powered by LayerForge &mdash; 3D Printing Innovations
          </p>
          {creator.website && (
            <a
              href={creator.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs mt-1 hover:underline"
              style={{ color: 'var(--orange-400)' }}
            >
              <ExternalLink className="w-3 h-3" />
              {creator.website}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
