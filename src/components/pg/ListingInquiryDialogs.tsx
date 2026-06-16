"use client";

import Link from "next/link";
import { useState } from "react";
import { Calendar, Phone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSeekerSession } from "@/components/SeekerAuthProvider";
import { createInquiry } from "@/lib/api/http";
import { Textarea } from "@/components/ui/textarea";

type InquiryKind = "visit" | "contact";

type ListingInquiryDialogsProps = {
  listingId: string;
  listingTitle: string;
};

export function ListingInquiryDialogs({ listingId, listingTitle }: ListingInquiryDialogsProps) {
  const { session, loading } = useSeekerSession();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<InquiryKind>("visit");
  const [message, setMessage] = useState("");
  const [preferredLocal, setPreferredLocal] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const returnTo = `/pg/${encodeURIComponent(listingId)}`;

  function openVisit() {
    setKind("visit");
    setMessage("");
    setPreferredLocal("");
    setOpen(true);
  }

  function openContact() {
    setKind("contact");
    setMessage("");
    setPreferredLocal("");
    setOpen(true);
  }

  async function submit() {
    const token = session?.access_token;
    if (!token) {
      toast.error("Please sign in to continue.");
      return;
    }
    let preferredAt: string | undefined;
    if (kind === "visit" && preferredLocal.trim()) {
      const d = new Date(preferredLocal);
      if (Number.isNaN(d.getTime())) {
        toast.error("Pick a valid date and time for your visit.");
        return;
      }
      preferredAt = d.toISOString();
    }
    setSubmitting(true);
    const result = await createInquiry(token, {
      listingId,
      type: kind,
      message: message.trim() || undefined,
      preferredAt: kind === "visit" ? preferredAt : undefined,
    });
    setSubmitting(false);
    if (result.ok === true) {
      setOpen(false);
      if (result.data.emailsSent) {
        toast.success("Request sent. Check your email for owner contact details.");
      } else {
        toast.success(
          "Request saved. Email could not be sent (server may be missing Resend). Owner details are not in your inbox.",
        );
      }
      return;
    }
    toast.error(result.error);
  }

  if (loading) {
    return (
      <div className="space-y-3">
        <Button className="w-full" disabled type="button">
          <Calendar className="w-4 h-4" /> Schedule a Visit
        </Button>
        <Button className="w-full bg-teal text-teal-foreground hover:bg-teal/90" disabled type="button">
          <Phone className="w-4 h-4" /> Contact Owner
        </Button>
      </div>
    );
  }

  if (!session) {
    const q = `?returnTo=${encodeURIComponent(returnTo)}`;
    return (
      <div className="space-y-3">
        <Button className="w-full" asChild>
          <Link href={`/sign-in${q}`}>
            <Calendar className="w-4 h-4" /> Schedule a Visit
          </Link>
        </Button>
        <Button className="w-full bg-teal text-teal-foreground hover:bg-teal/90" asChild>
          <Link href={`/sign-in${q}`}>
            <Phone className="w-4 h-4" /> Contact Owner
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        <Button type="button" className="w-full" onClick={openVisit}>
          <Calendar className="w-4 h-4" /> Schedule a Visit
        </Button>
        <Button
          type="button"
          className="w-full bg-teal text-teal-foreground hover:bg-teal/90"
          onClick={openContact}
        >
          <Phone className="w-4 h-4" /> Contact Owner
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{kind === "visit" ? "Schedule a visit" : "Contact owner"}</DialogTitle>
            <DialogDescription>
              {listingTitle}. We will email the owner and send you their contact details.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {kind === "visit" ? (
              <div className="space-y-2">
                <Label htmlFor="visit-when">Preferred time</Label>
                <Input
                  id="visit-when"
                  type="datetime-local"
                  value={preferredLocal}
                  onChange={(e) => setPreferredLocal(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">Optional but helps the owner prepare.</p>
              </div>
            ) : null}
            <div className="space-y-2">
              <Label htmlFor="inquiry-msg">Message {kind === "contact" ? "" : "(optional)"}</Label>
              <Textarea
                id="inquiry-msg"
                rows={4}
                placeholder={kind === "visit" ? "e.g. I will be in town next week…" : "Your question for the owner… Optional for visits."}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={() => void submit()} disabled={submitting}>
              {submitting ? "Sending…" : "Send request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
