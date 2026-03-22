import React, { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronRight, ChevronLeft, Check, Upload, Loader2, Camera, Star, Wrench, Layers, Rocket } from "lucide-react";
import { API, BACKEND_URL } from "@/lib/constants";
import { Logo3D } from "@/components/Logo3D";

const STEPS = [
  { id: "welcome", label: "Welcome", icon: Rocket },
  { id: "profile", label: "Profile", icon: Star },
  { id: "equipment", label: "Equipment", icon: Wrench },
  { id: "categories", label: "Services", icon: Layers },
  { id: "samples", label: "Portfolio", icon: Camera },
  { id: "review", label: "Go Live", icon: Check },
];

const ALL_CATEGORIES = [
  { id: "functional", label: "Functional Parts", desc: "Practical, mechanical, or utilitarian prints" },
  { id: "artistic", label: "Artistic", desc: "Sculptures, decorations, and creative pieces" },
  { id: "miniatures", label: "Miniatures", desc: "Tabletop gaming figures and small models" },
  { id: "prototyping", label: "Prototyping", desc: "Product prototypes and test parts" },
  { id: "architectural", label: "Architectural", desc: "Building models and architectural pieces" },
  { id: "props", label: "Props & Cosplay", desc: "Costumes, props, and wearable items" },
  { id: "educational", label: "Educational", desc: "Teaching aids and STEM models" },
  { id: "medical", label: "Medical", desc: "Medical models and assistive devices" },
];

const ALL_MATERIALS = ["PLA", "PLA-CF", "PETG", "ABS", "TPU", "Nylon", "Resin", "ASA", "PC"];

export function CreatorOnboarding({ currentUser, onComplete }) {
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const [data, setData] = useState({
    bio: currentUser.bio || "",
    specialty: currentUser.specialty || "",
    printer_models: currentUser.printer_models?.join(", ") || "",
    available_materials: currentUser.available_materials || [],
    max_build_volume: currentUser.max_build_volume || { length: "", width: "", height: "" },
    categories: currentUser.categories || [],
    turnaround_days: currentUser.turnaround_days || 3,
    sample_photos: currentUser.sample_photos || [],
  });

  const currentStep = STEPS[step];

  const saveProgress = async () => {
    setSaving(true);
    try {
      const payload = {
        ...data,
        printer_models: data.printer_models.split(",").map(s => s.trim()).filter(Boolean),
        max_build_volume: {
          length: parseFloat(data.max_build_volume.length) || 0,
          width: parseFloat(data.max_build_volume.width) || 0,
          height: parseFloat(data.max_build_volume.height) || 0,
        },
      };
      await fetch(`${API}/creators/onboarding`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
    } catch (err) {
      console.error("Save error:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleNext = async () => {
    if (step < STEPS.length - 1) {
      await saveProgress();
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleComplete = async () => {
    setSaving(true);
    try {
      await saveProgress();
      const response = await fetch(`${API}/creators/onboarding/complete`, {
        method: "POST",
        credentials: "include",
      });
      if (response.ok) {
        const updatedUser = await response.json();
        onComplete(updatedUser);
      }
    } catch (err) {
      console.error("Complete error:", err);
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${API}/upload/file`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        const photoUrl = `/api/files/${result.file_id}`;
        setData(prev => ({
          ...prev,
          sample_photos: [...prev.sample_photos, photoUrl],
        }));
      }
    } catch (err) {
      console.error("Upload error:", err);
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (index) => {
    setData(prev => ({
      ...prev,
      sample_photos: prev.sample_photos.filter((_, i) => i !== index),
    }));
  };

  const toggleMaterial = (mat) => {
    setData(prev => ({
      ...prev,
      available_materials: prev.available_materials.includes(mat)
        ? prev.available_materials.filter(m => m !== mat)
        : [...prev.available_materials, mat],
    }));
  };

  const toggleCategory = (cat) => {
    setData(prev => ({
      ...prev,
      categories: prev.categories.includes(cat)
        ? prev.categories.filter(c => c !== cat)
        : [...prev.categories, cat],
    }));
  };

  const completionPct = Math.round(
    ([
      data.bio,
      data.specialty,
      data.printer_models,
      data.available_materials.length > 0,
      data.categories.length > 0,
    ].filter(Boolean).length / 5) * 100
  );

  function resolvePhotoUrl(url) {
    if (!url) return null;
    if (url.startsWith("/api/")) return `${BACKEND_URL}${url}`;
    if (url.startsWith("http")) return url;
    return url;
  }

  return (
    <div className="min-h-screen" style={{
      background: 'linear-gradient(135deg, #1a2332 0%, #243448 50%, #2a1a0e 100%)'
    }}>
      <div className="max-w-3xl mx-auto p-4 md:p-8 space-y-6">

        {/* Progress Bar */}
        <div className="flex items-center justify-between gap-1 px-2">
          {STEPS.map((s, i) => {
            const StepIcon = s.icon;
            const isActive = i === step;
            const isDone = i < step;
            return (
              <div key={s.id} className="flex flex-col items-center flex-1">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                    isDone
                      ? "bg-green-500 text-white"
                      : isActive
                      ? "text-white shadow-lg shadow-orange-500/40"
                      : "bg-white/10 text-white/40"
                  }`}
                  style={isActive ? { background: 'var(--orange-500)' } : {}}
                >
                  {isDone ? <Check className="w-4 h-4" /> : <StepIcon className="w-4 h-4" />}
                </div>
                <span className={`text-xs mt-1 hidden md:block ${isActive ? "text-white font-semibold" : "text-white/40"}`}>
                  {s.label}
                </span>
                {i < STEPS.length - 1 && (
                  <div className="hidden" />
                )}
              </div>
            );
          })}
        </div>

        {/* Step Content */}
        <Card className="border-0 shadow-2xl" data-testid="onboarding-wizard">
          {/* Welcome Step */}
          {currentStep.id === "welcome" && (
            <>
              <CardContent className="p-8 text-center space-y-6">
                <Logo3D size="large" />
                <div>
                  <h1 className="text-2xl font-bold" style={{ color: 'var(--navy-deep)' }}>
                    Welcome to LayerForge, {currentUser.name}!
                  </h1>
                  <p className="text-slate-500 mt-2 max-w-md mx-auto">
                    Your creator application has been approved! Let's set up your profile so customers can find and hire you.
                  </p>
                </div>
                <div className="bg-orange-50 rounded-lg p-4 max-w-sm mx-auto text-left space-y-2"
                  style={{ border: '2px solid var(--orange-200)' }}>
                  <p className="font-semibold text-sm" style={{ color: 'var(--navy-deep)' }}>
                    What we'll cover:
                  </p>
                  <ul className="text-sm text-slate-600 space-y-1">
                    <li className="flex items-center gap-2"><Star className="w-3 h-3 text-orange-500" /> Your creator profile & bio</li>
                    <li className="flex items-center gap-2"><Wrench className="w-3 h-3 text-orange-500" /> Your printers & materials</li>
                    <li className="flex items-center gap-2"><Layers className="w-3 h-3 text-orange-500" /> Service categories</li>
                    <li className="flex items-center gap-2"><Camera className="w-3 h-3 text-orange-500" /> Sample work photos</li>
                  </ul>
                </div>
              </CardContent>
            </>
          )}

          {/* Profile Step */}
          {currentStep.id === "profile" && (
            <>
              <CardHeader>
                <CardTitle>Your Creator Profile</CardTitle>
                <CardDescription>Tell customers about yourself and your 3D printing expertise</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Specialty *</label>
                  <Input
                    value={data.specialty}
                    onChange={(e) => setData({ ...data, specialty: e.target.value })}
                    placeholder="e.g., High-detail miniatures and figurines"
                    data-testid="onboarding-specialty"
                  />
                  <p className="text-xs text-slate-500 mt-1">Your main area of expertise</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Bio *</label>
                  <Textarea
                    value={data.bio}
                    onChange={(e) => setData({ ...data, bio: e.target.value })}
                    placeholder="Tell customers about your experience, passion for 3D printing, and what makes you unique..."
                    rows={4}
                    data-testid="onboarding-bio"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Turnaround Time</label>
                  <Select
                    value={String(data.turnaround_days)}
                    onValueChange={(v) => setData({ ...data, turnaround_days: Number(v) })}
                  >
                    <SelectTrigger data-testid="onboarding-turnaround">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 day</SelectItem>
                      <SelectItem value="2">2 days</SelectItem>
                      <SelectItem value="3">3 days</SelectItem>
                      <SelectItem value="5">5 days</SelectItem>
                      <SelectItem value="7">1 week</SelectItem>
                      <SelectItem value="14">2 weeks</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </>
          )}

          {/* Equipment Step */}
          {currentStep.id === "equipment" && (
            <>
              <CardHeader>
                <CardTitle>Your Equipment & Materials</CardTitle>
                <CardDescription>What printers and materials do you work with?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Your 3D Printers *</label>
                  <Input
                    value={data.printer_models}
                    onChange={(e) => setData({ ...data, printer_models: e.target.value })}
                    placeholder="Bambu Lab X1 Carbon, Prusa i3 MK3S+ (comma separated)"
                    data-testid="onboarding-printers"
                  />
                  <p className="text-xs text-slate-500 mt-1">List all printers, separated by commas</p>
                </div>

                <div>
                  <label className="text-sm font-medium">Available Materials *</label>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {ALL_MATERIALS.map((mat) => (
                      <Button
                        key={mat}
                        type="button"
                        size="sm"
                        variant={data.available_materials.includes(mat) ? "default" : "outline"}
                        onClick={() => toggleMaterial(mat)}
                        className="justify-center"
                        data-testid={`onboarding-material-${mat}`}
                      >
                        {mat}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Max Build Volume (mm)</label>
                  <div className="grid grid-cols-3 gap-2 mt-1">
                    <Input
                      type="number"
                      placeholder="Length"
                      value={data.max_build_volume.length}
                      onChange={(e) => setData({
                        ...data,
                        max_build_volume: { ...data.max_build_volume, length: e.target.value }
                      })}
                    />
                    <Input
                      type="number"
                      placeholder="Width"
                      value={data.max_build_volume.width}
                      onChange={(e) => setData({
                        ...data,
                        max_build_volume: { ...data.max_build_volume, width: e.target.value }
                      })}
                    />
                    <Input
                      type="number"
                      placeholder="Height"
                      value={data.max_build_volume.height}
                      onChange={(e) => setData({
                        ...data,
                        max_build_volume: { ...data.max_build_volume, height: e.target.value }
                      })}
                    />
                  </div>
                </div>
              </CardContent>
            </>
          )}

          {/* Categories Step */}
          {currentStep.id === "categories" && (
            <>
              <CardHeader>
                <CardTitle>Service Categories</CardTitle>
                <CardDescription>Select the types of prints you specialize in (pick at least 1)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {ALL_CATEGORIES.map((cat) => {
                    const selected = data.categories.includes(cat.id);
                    return (
                      <button
                        key={cat.id}
                        onClick={() => toggleCategory(cat.id)}
                        className={`p-3 rounded-lg border-2 text-left transition-all ${
                          selected
                            ? "border-orange-500 bg-orange-50"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                        data-testid={`onboarding-category-${cat.id}`}
                      >
                        <p className={`font-semibold text-sm ${selected ? "text-orange-700" : ""}`}>
                          {cat.label}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">{cat.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </>
          )}

          {/* Samples Step */}
          {currentStep.id === "samples" && (
            <>
              <CardHeader>
                <CardTitle>Portfolio Photos</CardTitle>
                <CardDescription>Upload photos of your best prints to showcase your work (up to 6)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {data.sample_photos.map((url, i) => (
                    <div key={i} className="relative aspect-square rounded-lg overflow-hidden bg-slate-100 group">
                      <img
                        src={resolvePhotoUrl(url)}
                        alt={`Sample ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={() => removePhoto(i)}
                        className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        X
                      </button>
                    </div>
                  ))}

                  {data.sample_photos.length < 6 && (
                    <label className="aspect-square rounded-lg border-2 border-dashed border-slate-300 flex flex-col items-center justify-center cursor-pointer hover:border-orange-400 hover:bg-orange-50 transition-colors">
                      {uploading ? (
                        <Loader2 className="w-8 h-8 text-slate-400 animate-spin" />
                      ) : (
                        <>
                          <Upload className="w-8 h-8 text-slate-400" />
                          <span className="text-xs text-slate-500 mt-1">Add Photo</span>
                        </>
                      )}
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handlePhotoUpload}
                        disabled={uploading}
                        data-testid="onboarding-photo-upload"
                      />
                    </label>
                  )}
                </div>

                {data.sample_photos.length === 0 && (
                  <p className="text-sm text-slate-500 text-center py-4">
                    No photos yet. Upload at least 1 photo of your work to help attract customers.
                  </p>
                )}
              </CardContent>
            </>
          )}

          {/* Review Step */}
          {currentStep.id === "review" && (
            <>
              <CardHeader>
                <CardTitle>Ready to Go Live!</CardTitle>
                <CardDescription>Review your profile before launching</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-slate-50 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold">Profile Completion</span>
                    <Badge
                      className={completionPct >= 80 ? "bg-green-500" : completionPct >= 50 ? "bg-amber-500" : "bg-red-500"}
                    >
                      {completionPct}%
                    </Badge>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all duration-500"
                      style={{
                        width: `${completionPct}%`,
                        background: completionPct >= 80 ? '#22c55e' : completionPct >= 50 ? '#f59e0b' : '#ef4444'
                      }}
                    />
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-semibold text-slate-700">Specialty</p>
                    <p className="text-slate-500">{data.specialty || "Not set"}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-700">Turnaround</p>
                    <p className="text-slate-500">{data.turnaround_days} day{data.turnaround_days > 1 ? "s" : ""}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-700">Printers</p>
                    <p className="text-slate-500">{data.printer_models || "Not set"}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-700">Materials</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {data.available_materials.length > 0
                        ? data.available_materials.map(m => <Badge key={m} variant="secondary" className="text-xs">{m}</Badge>)
                        : <span className="text-slate-400">None selected</span>
                      }
                    </div>
                  </div>
                </div>

                <div className="text-sm">
                  <p className="font-semibold text-slate-700">Categories</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {data.categories.length > 0
                      ? data.categories.map(c => <Badge key={c} variant="outline" className="text-xs capitalize">{c}</Badge>)
                      : <span className="text-slate-400">None selected</span>
                    }
                  </div>
                </div>

                <div className="text-sm">
                  <p className="font-semibold text-slate-700">Portfolio</p>
                  <p className="text-slate-500">{data.sample_photos.length} photo{data.sample_photos.length !== 1 ? "s" : ""} uploaded</p>
                </div>

                {data.bio && (
                  <div className="text-sm">
                    <p className="font-semibold text-slate-700">Bio</p>
                    <p className="text-slate-500 line-clamp-3">{data.bio}</p>
                  </div>
                )}
              </CardContent>
            </>
          )}

          {/* Navigation Buttons */}
          <div className="p-6 pt-0">
            <Separator className="mb-4" />
            <div className="flex justify-between items-center">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={step === 0}
                data-testid="onboarding-back-btn"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Back
              </Button>

              <span className="text-sm text-slate-400">
                {step + 1} of {STEPS.length}
              </span>

              {step < STEPS.length - 1 ? (
                <Button
                  onClick={handleNext}
                  disabled={saving}
                  className="btn-primary"
                  data-testid="onboarding-next-btn"
                >
                  {saving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : null}
                  Next
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              ) : (
                <Button
                  onClick={handleComplete}
                  disabled={saving}
                  className="bg-green-600 hover:bg-green-700 text-white"
                  data-testid="onboarding-complete-btn"
                >
                  {saving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Check className="w-4 h-4 mr-1" />}
                  Go Live!
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
