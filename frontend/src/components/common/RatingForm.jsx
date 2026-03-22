import React, { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export function RatingForm({ onSubmit, onCancel }) {
  const [rating, setRating] = useState({ quality: 5, speed: 5, pricing: 5 });

  return (
    <div className="space-y-3 border rounded-lg p-4 bg-slate-50" data-testid="rating-form">
      <h3 className="font-semibold text-sm">Rate this job</h3>
      {["quality", "speed", "pricing"].map((key) => (
        <div key={key} className="flex items-center gap-3">
          <label className="w-20 capitalize text-sm">{key}</label>
          <Select
            value={String(rating[key])}
            onValueChange={(v) => setRating({ ...rating, [key]: Number(v) })}
          >
            <SelectTrigger className="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4, 5].map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n} Star{n > 1 ? "s" : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ))}
      <div className="flex gap-2">
        <Button size="sm" onClick={() => onSubmit(rating)} data-testid="submit-rating-btn">
          Submit Rating
        </Button>
        <Button size="sm" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
