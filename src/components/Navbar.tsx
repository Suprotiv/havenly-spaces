"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Heart, LogOut, MessageCircle, Search } from "lucide-react";
import { useSeekerSession } from "@/components/SeekerAuthProvider";
import { Button } from "@/components/ui/button";
import SearchBar from "@/components/SearchBar";
import { useMessaging } from "@/components/messaging/MessagingProvider";

const Navbar = () => {
  const { session, loading, signOut } = useSeekerSession();
  const { openInbox, totalUnread } = useMessaging();
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!searchOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (!searchRef.current?.contains(event.target as Node)) {
        setSearchOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [searchOpen]);

  function handleSignOut() {
    signOut();
    window.location.href = "/";
  }

  return (
    <header className="sticky top-0 z-50 bg-card/90 backdrop-blur-xl border-b border-border nav-shadow">
      <div className="container flex items-center justify-between gap-3 h-16">
        <Link href="/" className="flex shrink-0 items-center gap-2 group sm:gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-sm group-hover:bg-primary/90 transition-colors">
            <span className="text-primary-foreground font-display font-bold text-sm">S</span>
          </div>
          <span className="font-display font-bold text-lg text-foreground sm:text-xl">StayNest</span>
        </Link>

        <div ref={searchRef} className="relative flex min-w-0 flex-1 justify-end md:block md:flex-none">
          <button
            type="button"
            onClick={() => setSearchOpen((open) => !open)}
            className="flex min-w-0 items-center gap-2 rounded-full border border-border bg-secondary px-3 py-2 transition-all hover:border-teal/30 hover:shadow-md md:gap-3 md:px-4"
          >
            <span className="min-w-0 truncate text-sm font-medium text-foreground md:border-r md:border-border md:pr-3">Anywhere</span>
            <span className="hidden text-sm font-medium text-foreground border-r border-border pr-3 md:inline">Any price</span>
            <span className="hidden text-sm text-muted-foreground pr-1 sm:inline">Search</span>
            <div className="w-8 h-8 shrink-0 rounded-full bg-primary flex items-center justify-center">
              <Search className="w-4 h-4 text-primary-foreground" />
            </div>
          </button>

          {searchOpen ? (
            <div className="fixed left-4 right-4 top-20 z-50 md:absolute md:left-1/2 md:right-auto md:top-full md:mt-3 md:w-[min(36rem,calc(100vw-2rem))] md:-translate-x-1/2">
              <SearchBar variant="navbar" autoFocus onOpenChange={setSearchOpen} />
            </div>
          ) : null}
        </div>

        <div className="hidden md:flex items-center gap-2">
          <Link href="/favorites" className="p-2.5 rounded-full hover:bg-teal/10 hover:text-teal transition-colors">
            <Heart className="w-5 h-5 text-muted-foreground" />
          </Link>
          {!loading && session ? (
            <button
              type="button"
              onClick={() => void openInbox()}
              className="relative rounded-full p-2.5 transition-colors hover:bg-teal/10 hover:text-teal"
              aria-label={`Open messages${totalUnread ? `, ${totalUnread} unread` : ""}`}
            >
              <MessageCircle className="h-5 w-5 text-muted-foreground" />
              {totalUnread > 0 ? (
                <span className="absolute right-0 top-0 min-w-4 rounded-full bg-primary px-1 text-[9px] font-bold leading-4 text-primary-foreground">
                  {totalUnread > 99 ? "99+" : totalUnread}
                </span>
              ) : null}
            </button>
          ) : null}
          {!loading && session ? (
            <>
              <span className="max-w-[140px] truncate text-xs text-muted-foreground" title={session.user.email ?? ""}>
                {session.user.email}
              </span>
              <Button type="button" variant="ghost" size="icon" onClick={handleSignOut} aria-label="Sign out">
                <LogOut className="w-5 h-5" />
              </Button>
            </>
          ) : !loading ? (
            <>
              <Link
                href="/sign-in"
                className="rounded-full border border-border px-3 py-2 text-sm font-medium text-foreground hover:bg-teal/10 transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="rounded-full border border-border px-3 py-2 text-sm font-medium text-foreground hover:bg-teal/10 transition-colors"
              >
                Sign up
              </Link>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
