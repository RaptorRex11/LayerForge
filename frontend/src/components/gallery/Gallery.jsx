import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Star } from "lucide-react";
import { BACKEND_URL } from "@/lib/constants";

function resolvePhotoUrl(url) {
  if (!url) return null;
  if (url.startsWith("/api/")) return `${BACKEND_URL}${url}`;
  if (url.startsWith("http")) return url;
  return url;
}

export function Gallery({ galleryItems }) {
  return (
    <Card data-testid="gallery">
      <CardHeader>
        <CardTitle>Print Gallery</CardTitle>
        <CardDescription>Showcase of completed 3D prints from our community</CardDescription>
      </CardHeader>
      <CardContent>
        {galleryItems.length === 0 ? (
          <p className="text-center text-slate-500 py-8">No completed prints with photos yet</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {galleryItems.map((item) => (
              <Card key={item.job_id} className="overflow-hidden">
                <CardContent className="p-0">
                  {item.photos && item.photos.length > 0 && (
                    <div className="aspect-square bg-slate-100 flex items-center justify-center">
                      <img
                        src={resolvePhotoUrl(item.photos[0])}
                        alt={item.description}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-4 space-y-2">
                    <p className="font-semibold">{item.description}</p>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <span>{item.material}</span>
                      <span>|</span>
                      <span>
                        {item.dimensions.length}x{item.dimensions.width}x{item.dimensions.height}mm
                      </span>
                    </div>
                    {item.rating && (
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-orange-500 text-orange-500" />
                        <span className="text-sm font-semibold">
                          {((item.rating.quality + item.rating.speed + item.rating.pricing) / 3).toFixed(1)}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-xs text-slate-500 pt-2 border-t">
                      <span>By {item.creator?.name}</span>
                      {item.customer && (
                        <>
                          <span>|</span>
                          <span>For {item.customer.name}</span>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
