import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { User } from "lucide-react";

export function ProfilePage({ user, editing, onEdit, onCancel, onSave }) {
  if (editing) {
    return <ProfileEditForm user={user} onCancel={onCancel} onSave={onSave} />;
  }

  return (
    <Card data-testid="profile-page">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {user.picture ? (
              <img src={user.picture} alt={user.name} className="w-16 h-16 rounded-full profile-pic-border" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center profile-pic-border">
                <User className="w-8 h-8 text-orange-600" />
              </div>
            )}
            <div>
              <CardTitle>{user.name}</CardTitle>
              <CardDescription>{user.email}</CardDescription>
              <Badge variant="outline" className="capitalize mt-1">{user.role}</Badge>
            </div>
          </div>
          <Button onClick={onEdit} variant="outline" data-testid="edit-profile-btn">
            Edit Profile
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {user.bio && (
          <div>
            <h3 className="font-semibold mb-2">Bio</h3>
            <p className="text-slate-600">{user.bio}</p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-6">
          {user.location && (
            <div>
              <h3 className="font-semibold text-sm mb-1">Location</h3>
              <p className="text-slate-600">{user.location}</p>
            </div>
          )}
          {user.phone && (
            <div>
              <h3 className="font-semibold text-sm mb-1">Phone</h3>
              <p className="text-slate-600">{user.phone}</p>
            </div>
          )}
          {user.website && (
            <div>
              <h3 className="font-semibold text-sm mb-1">Website</h3>
              <a href={user.website} className="text-orange-600 hover:underline" target="_blank" rel="noopener noreferrer">
                {user.website}
              </a>
            </div>
          )}
        </div>

        {user.background && (
          <div>
            <h3 className="font-semibold mb-2">Background</h3>
            <p className="text-slate-600">{user.background}</p>
          </div>
        )}

        {user.intended_use && (
          <div>
            <h3 className="font-semibold mb-2">Intended Use</h3>
            <p className="text-slate-600">{user.intended_use}</p>
          </div>
        )}

        {user.favorite_prints && user.favorite_prints.length > 0 && (
          <div>
            <h3 className="font-semibold mb-2">Favorite Prints</h3>
            <div className="flex flex-wrap gap-2">
              {user.favorite_prints.map((print, i) => (
                <Badge key={i} variant="outline">{print}</Badge>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-6">
          {user.preferred_printer && (
            <div>
              <h3 className="font-semibold text-sm mb-1">Preferred Printer</h3>
              <p className="text-slate-600">{user.preferred_printer}</p>
            </div>
          )}
          {user.preferred_filament && (
            <div>
              <h3 className="font-semibold text-sm mb-1">Preferred Filament</h3>
              <p className="text-slate-600">{user.preferred_filament}</p>
            </div>
          )}
        </div>

        {user.role === "creator" && (
          <div className="border-t pt-6">
            <h3 className="font-semibold mb-4">Creator Information</h3>
            <div className="grid grid-cols-2 gap-6">
              {user.specialty && (
                <div>
                  <h3 className="font-semibold text-sm mb-1">Specialty</h3>
                  <p className="text-slate-600">{user.specialty}</p>
                </div>
              )}
              {user.years_experience && (
                <div>
                  <h3 className="font-semibold text-sm mb-1">Experience</h3>
                  <p className="text-slate-600">{user.years_experience} years</p>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ProfileEditForm({ user, onCancel, onSave }) {
  const [formData, setFormData] = useState({
    name: user.name || "",
    bio: user.bio || "",
    location: user.location || "",
    phone: user.phone || "",
    website: user.website || "",
    background: user.background || "",
    intended_use: user.intended_use || "",
    favorite_prints: user.favorite_prints?.join(", ") || "",
    preferred_printer: user.preferred_printer || "",
    preferred_filament: user.preferred_filament || "",
    preferred_creators: user.preferred_creators?.join(", ") || "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      favorite_prints: formData.favorite_prints.split(",").map(s => s.trim()).filter(Boolean),
      preferred_creators: formData.preferred_creators.split(",").map(s => s.trim()).filter(Boolean),
    });
  };

  return (
    <Card data-testid="profile-edit-form">
      <CardHeader>
        <CardTitle>Edit Profile</CardTitle>
        <CardDescription>Update your personal information</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Full Name</label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          </div>
          <div>
            <label className="text-sm font-medium">Bio</label>
            <Textarea
              value={formData.bio}
              onChange={(e) => setFormData({...formData, bio: e.target.value})}
              placeholder="Tell us about yourself..."
              rows={3}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Location</label>
              <Input
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                placeholder="City, State"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Phone</label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                placeholder="(555) 555-5555"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Website</label>
            <Input
              value={formData.website}
              onChange={(e) => setFormData({...formData, website: e.target.value})}
              placeholder="https://yoursite.com"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Background</label>
            <Textarea
              value={formData.background}
              onChange={(e) => setFormData({...formData, background: e.target.value})}
              placeholder="Your experience with 3D printing..."
              rows={3}
            />
          </div>
          <div>
            <label className="text-sm font-medium">Intended Use of LayerForge</label>
            <Textarea
              value={formData.intended_use}
              onChange={(e) => setFormData({...formData, intended_use: e.target.value})}
              placeholder="What do you plan to use LayerForge for?"
              rows={2}
            />
          </div>
          <div>
            <label className="text-sm font-medium">Favorite Prints</label>
            <Input
              value={formData.favorite_prints}
              onChange={(e) => setFormData({...formData, favorite_prints: e.target.value})}
              placeholder="Miniatures, functional parts, art (comma separated)"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Preferred Printer</label>
              <Input
                value={formData.preferred_printer}
                onChange={(e) => setFormData({...formData, preferred_printer: e.target.value})}
                placeholder="Bambu Lab X1"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Preferred Filament</label>
              <Input
                value={formData.preferred_filament}
                onChange={(e) => setFormData({...formData, preferred_filament: e.target.value})}
                placeholder="PLA, PETG"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" className="flex-1 btn-primary" data-testid="save-profile-btn">
              Save Changes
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
