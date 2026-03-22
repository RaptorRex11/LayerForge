import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function CreatorApplicationForm({ onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    specialty: "",
    years_experience: "",
    printer_models: "",
    available_materials: "",
    max_build_volume: { length: "", width: "", height: "" },
    categories: [],
    why_creator: "",
    sample_work: "",
  });

  const categories = [
    "functional", "artistic", "miniatures", "prototyping",
    "architectural", "props", "educational", "medical"
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      years_experience: parseInt(formData.years_experience),
      printer_models: formData.printer_models.split(",").map(s => s.trim()).filter(Boolean),
      available_materials: formData.available_materials.split(",").map(s => s.trim()).filter(Boolean),
      max_build_volume: {
        length: parseFloat(formData.max_build_volume.length),
        width: parseFloat(formData.max_build_volume.width),
        height: parseFloat(formData.max_build_volume.height),
      },
    });
  };

  const toggleCategory = (cat) => {
    if (formData.categories.includes(cat)) {
      setFormData({
        ...formData,
        categories: formData.categories.filter(c => c !== cat)
      });
    } else {
      setFormData({
        ...formData,
        categories: [...formData.categories, cat]
      });
    }
  };

  return (
    <Card data-testid="creator-application-form">
      <CardHeader>
        <CardTitle>Become a Creator</CardTitle>
        <CardDescription>
          Apply to offer 3D printing services on LayerForge
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Alert>
            <AlertDescription>
              Your application will be reviewed by our team. We'll notify you once approved!
            </AlertDescription>
          </Alert>

          <div>
            <label className="text-sm font-medium">Specialty *</label>
            <Input
              value={formData.specialty}
              onChange={(e) => setFormData({...formData, specialty: e.target.value})}
              placeholder="e.g., High-detail miniatures and figurines"
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium">Years of Experience *</label>
            <Input
              type="number"
              value={formData.years_experience}
              onChange={(e) => setFormData({...formData, years_experience: e.target.value})}
              placeholder="3"
              required
              min="0"
            />
          </div>

          <div>
            <label className="text-sm font-medium">Your 3D Printers *</label>
            <Input
              value={formData.printer_models}
              onChange={(e) => setFormData({...formData, printer_models: e.target.value})}
              placeholder="Elegoo Centauri Carbon, Prusa i3 MK3 (comma separated)"
              required
            />
            <p className="text-xs text-slate-500 mt-1">List all your printers, separated by commas</p>
          </div>

          <div>
            <label className="text-sm font-medium">Available Materials *</label>
            <Input
              value={formData.available_materials}
              onChange={(e) => setFormData({...formData, available_materials: e.target.value})}
              placeholder="PLA, PLA-CF, PETG, ABS (comma separated)"
              required
            />
            <p className="text-xs text-slate-500 mt-1">Materials you can print with</p>
          </div>

          <div>
            <label className="text-sm font-medium">Maximum Build Volume (mm) *</label>
            <div className="grid grid-cols-3 gap-2 mt-1">
              <Input
                type="number"
                placeholder="Length"
                value={formData.max_build_volume.length}
                onChange={(e) => setFormData({
                  ...formData,
                  max_build_volume: {...formData.max_build_volume, length: e.target.value}
                })}
                required
              />
              <Input
                type="number"
                placeholder="Width"
                value={formData.max_build_volume.width}
                onChange={(e) => setFormData({
                  ...formData,
                  max_build_volume: {...formData.max_build_volume, width: e.target.value}
                })}
                required
              />
              <Input
                type="number"
                placeholder="Height"
                value={formData.max_build_volume.height}
                onChange={(e) => setFormData({
                  ...formData,
                  max_build_volume: {...formData.max_build_volume, height: e.target.value}
                })}
                required
              />
            </div>
            <p className="text-xs text-slate-500 mt-1">Your largest printer's build volume</p>
          </div>

          <div>
            <label className="text-sm font-medium">Categories (select all that apply) *</label>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {categories.map((cat) => (
                <Button
                  key={cat}
                  type="button"
                  variant={formData.categories.includes(cat) ? "default" : "outline"}
                  onClick={() => toggleCategory(cat)}
                  className="justify-start capitalize"
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Why do you want to be a creator? *</label>
            <Textarea
              value={formData.why_creator}
              onChange={(e) => setFormData({...formData, why_creator: e.target.value})}
              placeholder="Tell us about your passion for 3D printing and why you want to offer services..."
              rows={4}
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium">Sample Work (optional)</label>
            <Input
              value={formData.sample_work}
              onChange={(e) => setFormData({...formData, sample_work: e.target.value})}
              placeholder="https://portfolio.com or link to your work"
              type="url"
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" className="flex-1 btn-primary">
              Submit Application
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
