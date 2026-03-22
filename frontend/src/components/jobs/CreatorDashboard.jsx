import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MessageCircle, Camera, Loader2, Copy, Check, Share2 } from "lucide-react";
import { NEXT_STATES, getStatusColor, getStatusIcon, API } from "@/lib/constants";

export function CreatorDashboard({ myJobs, onReview, onUpdateStatus, onOpenChat, onJobsReload, currentUser }) {
  const [uploadingJobId, setUploadingJobId] = useState(null);
  const [linkCopied, setLinkCopied] = useState(false);

  const handleCopyPortfolioLink = () => {
    if (!currentUser) return;
    const url = `${window.location.origin}/#/creator/${currentUser.user_id}`;
    navigator.clipboard.writeText(url).then(() => {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    });
  };

  const handlePhotoUpload = async (jobId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingJobId(jobId);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch(`${API}/jobs/${jobId}/upload-photo`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      if (response.ok && onJobsReload) onJobsReload();
    } catch (error) {
      console.error("Photo upload failed:", error);
    } finally {
      setUploadingJobId(null);
    }
  };
  return (
    <Card data-testid="creator-dashboard">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Creator Dashboard</CardTitle>
            <CardDescription>Manage your print jobs</CardDescription>
          </div>
          {currentUser && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyPortfolioLink}
              data-testid="share-portfolio-btn"
            >
              {linkCopied ? (
                <><Check className="w-4 h-4 mr-1 text-green-500" /> Copied!</>
              ) : (
                <><Share2 className="w-4 h-4 mr-1" /> Share Portfolio</>
              )}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {myJobs.length === 0 ? (
          <p className="text-center text-slate-500 py-8">No active jobs yet</p>
        ) : (
          myJobs.map((job) => {
            const StatusIcon = getStatusIcon(job.status);
            return (
              <Card key={job.job_id} className="bg-slate-50">
                <CardContent className="p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">Job #{job.job_id}</p>
                      <p className="text-sm text-slate-600">{job.description}</p>
                      <p className="text-lg font-bold text-orange-600 mt-1">${job.price}</p>
                    </div>
                    <Badge className={getStatusColor(job.status)}>
                      {StatusIcon && <StatusIcon className="w-4 h-4" />}
                      <span className="ml-1">{job.status}</span>
                    </Badge>
                  </div>

                  {job.status === "Pending Review" && (
                    <div className="border-t pt-3 space-y-2">
                      <p className="text-sm font-semibold">Review this request:</p>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="flex-1 bg-green-600 hover:bg-green-700"
                          onClick={() => onReview(job.job_id, "accept", "I can do this!", null)}
                        >
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="flex-1"
                          onClick={() => onReview(job.job_id, "reject", "Sorry, I cannot fulfill this request", null)}
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  )}

                  <Separator />

                  {job.status !== "Pending Review" && job.status !== "Awaiting Payment" && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-slate-600">Update Status:</span>
                      <Select
                        disabled={NEXT_STATES[job.status]?.length === 0}
                        onValueChange={(v) => onUpdateStatus(job.job_id, v)}
                      >
                        <SelectTrigger className="w-44">
                          <SelectValue placeholder="Select..." />
                        </SelectTrigger>
                        <SelectContent>
                          {(NEXT_STATES[job.status] || []).map((next) => (
                            <SelectItem key={next} value={next}>
                              {next}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onOpenChat(job.job_id)}
                    className="w-full"
                  >
                    <MessageCircle className="w-4 h-4 mr-1" />
                    Message Customer
                  </Button>

                  {(job.status === "Delivered" || job.status === "Shipped" || job.status === "Printing") && (
                    <label className="w-full">
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full cursor-pointer"
                        disabled={uploadingJobId === job.job_id}
                        asChild
                      >
                        <span>
                          {uploadingJobId === job.job_id ? (
                            <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                          ) : (
                            <Camera className="w-4 h-4 mr-1" />
                          )}
                          {uploadingJobId === job.job_id ? "Uploading..." : `Add Photo (${job.photos?.length || 0})`}
                        </span>
                      </Button>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handlePhotoUpload(job.job_id, e)}
                      />
                    </label>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
