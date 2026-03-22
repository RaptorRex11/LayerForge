import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageCircle } from "lucide-react";

export function MessagingPanel({ job, currentUser, onSendMessage, onClose }) {
  const [newMessage, setNewMessage] = useState("");

  const handleSend = () => {
    if (newMessage.trim()) {
      onSendMessage(newMessage);
      setNewMessage("");
    }
  };

  return (
    <Card data-testid="messaging-panel">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <MessageCircle className="w-5 h-5" />
          Messages - Job #{job.job_id}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2 max-h-64 overflow-y-auto bg-slate-50 p-3 rounded">
          {!job.messages || job.messages.length === 0 ? (
            <p className="text-sm text-slate-500">No messages yet</p>
          ) : (
            job.messages.map((m, i) => (
              <div
                key={i}
                className={`p-2 rounded ${
                  m.sender_id === currentUser.user_id ? "bg-orange-100 ml-8" : "bg-white mr-8"
                }`}
              >
                <p className="text-sm">{m.text}</p>
                <p className="text-xs text-slate-400 mt-1">
                  {m.sender_role} - {new Date(m.timestamp).toLocaleString()}
                </p>
              </div>
            ))
          )}
        </div>
        <div className="flex gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            data-testid="message-input"
          />
          <Button onClick={handleSend} className="btn-primary" data-testid="send-message-btn">
            Send
          </Button>
        </div>
        <Button variant="outline" size="sm" onClick={onClose} className="w-full">
          Close
        </Button>
      </CardContent>
    </Card>
  );
}
