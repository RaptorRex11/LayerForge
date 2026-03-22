import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Upload, Loader2 } from "lucide-react";
import { BUILD_VOLUME, calcPrice, API } from "@/lib/constants";

export function RequestForm({ selectedCreator, onSubmit, onCancel }) {
  const [request, setRequest] = useState({
    description: "",
    length: "",
    width: "",
    height: "",
    material: "PLA",
    file: null,
    fileUrl: null,
  });
  const [fileError, setFileError] = useState(null);
  const [uploading, setUploading] = useState(false);

  const priceEstimate = useMemo(
    () => calcPrice(request.length, request.width, request.height, request.material),
    [request.length, request.width, request.height, request.material]
  );

  const exceedsBuildVolume =
    Number(request.length) > BUILD_VOLUME.length ||
    Number(request.width) > BUILD_VOLUME.width ||
    Number(request.height) > BUILD_VOLUME.height;

  const sizeIncomplete = !request.length || !request.width || !request.height;

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !["stl", "obj", "3mf"].includes(ext)) {
      setFileError("Unsupported file type. Use STL, OBJ, or 3MF");
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setFileError("File too large. Max 50MB");
      return;
    }

    setFileError(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${API}/upload/file`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || "Upload failed");
      }

      const data = await response.json();
      setRequest((prev) => ({
        ...prev,
        file: { name: file.name, size: file.size },
        fileUrl: data.storage_path,
      }));
    } catch (err) {
      setFileError(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = () => {
    onSubmit({
      creator_id: selectedCreator.creator_id,
      description: request.description,
      dimensions: {
        length: Number(request.length),
        width: Number(request.width),
        height: Number(request.height),
      },
      material: request.material,
      file_url: request.fileUrl || request.file?.name,
    });
  };

  return (
    <Card data-testid="request-form">
      <CardHeader>
        <CardTitle>Submit Print Request</CardTitle>
        <CardDescription>to {selectedCreator.name}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-sm font-medium">Description</label>
          <Textarea
            placeholder="Describe what you need printed..."
            value={request.description}
            onChange={(e) => setRequest({ ...request, description: e.target.value })}
            rows={3}
            data-testid="request-description-input"
          />
        </div>
        <div>
          <label className="text-sm font-medium">Dimensions (mm)</label>
          <div className="grid grid-cols-3 gap-2 mt-1">
            <Input
              type="number"
              placeholder="Length"
              value={request.length}
              onChange={(e) => setRequest({ ...request, length: e.target.value })}
              data-testid="request-length-input"
            />
            <Input
              type="number"
              placeholder="Width"
              value={request.width}
              onChange={(e) => setRequest({ ...request, width: e.target.value })}
              data-testid="request-width-input"
            />
            <Input
              type="number"
              placeholder="Height"
              value={request.height}
              onChange={(e) => setRequest({ ...request, height: e.target.value })}
              data-testid="request-height-input"
            />
          </div>
          {exceedsBuildVolume && (
            <p className="text-sm text-red-600 mt-1">
              Exceeds build volume ({BUILD_VOLUME.length}x{BUILD_VOLUME.width}x{BUILD_VOLUME.height}mm)
            </p>
          )}
        </div>
        <div>
          <label className="text-sm font-medium">Material</label>
          <Select
            value={request.material}
            onValueChange={(v) => setRequest({ ...request, material: v })}
          >
            <SelectTrigger data-testid="request-material-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PLA">PLA (Standard)</SelectItem>
              <SelectItem value="PLA-CF">PLA-CF (Carbon Fiber)</SelectItem>
              <SelectItem value="OTHER">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-sm font-medium">Upload 3D File (Optional)</label>
          <p className="text-xs text-slate-500 mb-1">
            You can upload a file now or discuss details with the creator first
          </p>
          <Input
            type="file"
            accept=".stl,.obj,.3mf"
            onChange={handleFile}
            className="mt-1"
            disabled={uploading}
            data-testid="request-file-input"
          />
          {uploading && (
            <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              Uploading file...
            </div>
          )}
          {fileError && <p className="text-sm text-red-600 mt-1">{fileError}</p>}
          {request.file && !uploading && (
            <div className="flex items-center gap-2 mt-2 text-sm text-green-600">
              <Upload className="w-4 h-4" />
              {request.file.name} uploaded successfully
            </div>
          )}
        </div>
        <Separator />
        <div className="bg-orange-50 p-4 rounded-lg" style={{
          background: 'linear-gradient(135deg, var(--glow-50) 0%, var(--orange-50) 100%)',
          border: '2px solid var(--orange-200)'
        }}>
          <div className="flex justify-between items-center">
            <span className="font-semibold" style={{ color: 'var(--navy-deep)' }}>Estimated Price:</span>
            <span className="text-2xl font-bold text-orange-600">${priceEstimate}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            className="flex-1 btn-primary"
            disabled={exceedsBuildVolume || sizeIncomplete || !request.description}
            onClick={handleSubmit}
            data-testid="submit-request-btn"
          >
            Submit Request
          </Button>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
