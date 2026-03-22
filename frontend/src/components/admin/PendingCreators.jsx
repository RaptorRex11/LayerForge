import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CheckCircle } from "lucide-react";

export function PendingCreators({ pendingCreators, onApprove }) {
  return (
    <Card data-testid="pending-creators">
      <CardHeader>
        <CardTitle>Pending Creator Applications</CardTitle>
        <CardDescription>Review and approve creator applications</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {pendingCreators.length === 0 ? (
          <p className="text-center text-slate-500 py-8">No pending applications</p>
        ) : (
          pendingCreators.map((creator) => (
            <Card key={creator.user_id} className="bg-slate-50">
              <CardContent className="p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold text-lg">{creator.name}</p>
                    <p className="text-sm text-slate-600">{creator.email}</p>
                  </div>
                  <Badge variant="outline" className="text-amber-600">Pending</Badge>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-semibold">Specialty:</p>
                    <p className="text-slate-600">{creator.specialty}</p>
                  </div>
                  <div>
                    <p className="font-semibold">Experience:</p>
                    <p className="text-slate-600">{creator.years_experience} years</p>
                  </div>
                </div>

                <div className="text-sm">
                  <p className="font-semibold">Printers:</p>
                  <p className="text-slate-600">{creator.printer_models?.join(", ")}</p>
                </div>

                <div className="text-sm">
                  <p className="font-semibold">Materials:</p>
                  <p className="text-slate-600">{creator.available_materials?.join(", ")}</p>
                </div>

                <div className="text-sm">
                  <p className="font-semibold">Categories:</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {creator.categories?.map((cat) => (
                      <Badge key={cat} variant="secondary" className="text-xs">
                        {cat}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="text-sm">
                  <p className="font-semibold">Why Creator:</p>
                  <p className="text-slate-600">{creator.why_creator}</p>
                </div>

                {creator.sample_work && (
                  <div className="text-sm">
                    <p className="font-semibold">Sample Work:</p>
                    <a
                      href={creator.sample_work}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-orange-600 hover:underline"
                    >
                      {creator.sample_work}
                    </a>
                  </div>
                )}

                <Separator />

                <div className="flex gap-2">
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700"
                    onClick={() => onApprove(creator.user_id, "approve", "")}
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Approve
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    onClick={() => onApprove(creator.user_id, "reject", "")}
                  >
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </CardContent>
    </Card>
  );
}
