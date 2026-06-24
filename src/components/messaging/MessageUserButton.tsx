"use client";

import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useSeekerSession } from "@/components/SeekerAuthProvider";
import { useMessaging } from "./MessagingProvider";

type Props = {
  peerId?: string | null;
  peerName?: string | null;
  contextId?: string;
  contextTitle?: string;
  label?: string;
  className?: string;
};

export function MessageUserButton({
  peerId,
  peerName,
  contextId,
  contextTitle,
  label = "Message Seller",
  className,
}: Props) {
  const pathname = usePathname();
  const { session, loading } = useSeekerSession();
  const { openThreadWithUser } = useMessaging();
  const isSelf = Boolean(session?.user.id && peerId === session.user.id);

  function handleClick() {
    if (!session) {
      const safePath = pathname.startsWith("/") && !pathname.startsWith("//") ? pathname : "/";
      window.location.assign(`/sign-in?returnTo=${encodeURIComponent(safePath)}`);
      return;
    }
    if (peerId) {
      void openThreadWithUser({
        peerId,
        peerName: peerName || "Property owner",
        optionalContextId: contextId,
        optionalContextTitle: contextTitle,
      });
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className={className}
      onClick={handleClick}
      disabled={loading || !peerId || isSelf}
      title={!peerId ? "Messaging is unavailable for this listing" : isSelf ? "This is your listing" : undefined}
    >
      <MessageCircle className="mr-2 h-4 w-4" />
      {isSelf ? "Your listing" : label}
    </Button>
  );
}
