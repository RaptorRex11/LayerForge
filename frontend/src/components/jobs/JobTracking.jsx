import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MessageCircle, Star, CreditCard, Search, Camera, Loader2 } from "lucide-react";
import { getStatusColor, getStatusIcon, API } from "@/lib/constants";
import { RatingForm } from "@/components/common/RatingForm";

export function JobTracking({
  myJobs,
  currentUser,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  paymentFilter,
  onPaymentChange,
  onOpenChat,
  onPayment,
  onRate,
  activeRatingId,
  onSubmitRating,
  onCancelRating,
  onJobsReload,
}) {
  const [uploadingJobId, setUploadingJobId] = useState(null);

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

      if (response.ok) {
        if (onJobsReload) onJobsReload();
      }
    } catch (error) {
      console.error("Photo upload failed:", error);
    } finally {
      setUploadingJobId(null);
    }
  };
  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search jobs..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
            data-testid="search-jobs-input"
          />
        </div>
        <Select value={statusFilter} onValueChange={onStatusChange}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Pending Review">Pending</SelectItem>
            <SelectItem value="In Queue">In Queue</SelectItem>
            <SelectItem value="Printing">Printing</SelectItem>
            <SelectItem value="Shipped">Shipped</SelectItem>
            <SelectItem value="Delivered">Delivered</SelectItem>
          </SelectContent>
        </Select>
        <Select value={paymentFilter} onValueChange={onPaymentChange}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Payment" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Payments</SelectItem>
            <SelectItem value="unpaid">Unpaid</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card data-testid="job-tracking">
        <CardHeader>
          <CardTitle>My Jobs ({myJobs.length})</CardTitle>
          <CardDescription>Track your print requests</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {myJobs.length === 0 ? (
            <p className="text-center text-slate-500 py-8">No jobs match your filters</p>
          ) : (
            myJobs.map((job) => {
              const StatusIcon = getStatusIcon(job.status);
              return (
                <Card key={job.job_id} className="bg-slate-50">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold">Job #{job.job_id}</p>
                          <Badge className={getStatusColor(job.status)}>
                            {StatusIcon && <StatusIcon className="w-4 h-4" />}
                            <span className="ml-1">{job.status}</span>
                          </Badge>
                          {job.payment_status === "paid" && (
                            <Badge className="bg-green-100 text-green-800">
                              <CreditCard className="w-3 h-3 mr-1" />
                              Paid
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-slate-600 mt-1">{job.description}</p>
                        <p className="text-xs text-slate-500">
                          {job.dimensions.length}x{job.dimensions.width}x{job.dimensions.height}mm | {job.material}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-orange-600">${job.price}</p>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex gap-2 flex-wrap">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onOpenChat(job.job_id)}
                        className="flex-1"
                        data-testid={`open-chat-${job.job_id}-btn`}
                      >
                        <MessageCircle className="w-4 h-4 mr-1" />
                        Message ({job.messages?.length || 0})
                      </Button>
                      {currentUser.role === "customer" &&
                        job.status === "Awaiting Payment" &&
                        job.payment_status === "unpaid" && (
                          <Button
                            size="sm"
                            className="flex-1 bg-green-600 hover:bg-green-700"
                            onClick={() => onPayment(job.job_id)}
                            data-testid={`pay-job-${job.job_id}-btn`}
                          >
                            <CreditCard className="w-4 h-4 mr-1" />
                            Pay Now
                          </Button>
                        )}
                      {currentUser.role === "customer" &&
                        job.status === "Delivered" &&
                        !job.rating && (
                          <Button
                            size="sm"
                            onClick={() => onRate(job.job_id)}
                            className="flex-1 bg-orange-600 hover:bg-orange-700"
                            data-testid={`rate-job-${job.job_id}-btn`}
                          >
                            <Star className="w-4 h-4 mr-1" />
                            Rate
                          </Button>
                        )}
                      {job.rating && (
                        <Badge variant="outline" className="flex items-center gap-1">
                          <Star className="w-3 h-3 fill-orange-500 text-orange-500" />
                          Rated
                        </Badge>
                      )}
                      {(job.status === "Delivered" || job.status === "Shipped") && (
                        <label className="flex-1">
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
                              {uploadingJobId === job.job_id ? "Uploading..." : "Add Photo"}
                            </span>
                          </Button>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handlePhotoUpload(job.job_id, e)}
                            data-testid={`upload-photo-${job.job_id}-input`}
                          />
                        </label>
                      )}
                      {job.photos && job.photos.length > 0 && (
                        <Badge variant="outline" className="text-xs">
                          {job.photos.length} photo{job.photos.length > 1 ? "s" : ""}
                        </Badge>
                      )}
                    </div>
                    {activeRatingId === job.job_id && (
                      <RatingForm
                        onSubmit={onSubmitRating}
                        onCancel={onCancelRating}
                      />
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
