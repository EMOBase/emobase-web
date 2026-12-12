import { useEffect, useState } from "react";

import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSession } from "@/hooks/session/useSession";
import SearchInput from "@/components/common/SearchInput";
import { cn } from "@/utils/classname";
import { getEnv } from "@/utils/env";

function getAvatarChars(value: string) {
  const words = value.trim().split(/\s+/);

  if (words.length > 1) {
    return words[0][0] + words[1][0];
  }

  if (words[0]?.length > 1) {
    return words[0][0] + words[0][1];
  }

  return words[0]?.[0] ?? "?";
}

const Topbar = ({
  keycloakBaseUrl,
  keycloakRealm,
}: {
  keycloakBaseUrl: string;
  keycloakRealm: string;
}) => {
  const { session, logout, canManageUsers } = useSession();
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  useEffect(() => {
    if (!mobileSearchOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileSearchOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileSearchOpen]);

  return (
    <header
      className={cn(
        "relative h-16 border-b border-border-light bg-white/80 backdrop-blur-md pl-14 pr-4 sm:px-10 flex items-center justify-between flex-shrink-0",
        mobileSearchOpen ? "z-50" : "z-30",
      )}
    >
      <div></div>

      <div className="flex items-center gap-2 md:gap-5 min-w-0">
        <div className="hidden @3xl/page:block">
          <SearchInput size="small" />
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="@3xl/page:hidden rounded-full"
          aria-label="Search"
          onClick={() => setMobileSearchOpen(true)}
        >
          <Icon name="search" className="text-xl" />
        </Button>

        {session && (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Avatar>
                    <AvatarFallback>
                      {getAvatarChars(
                        (session.user?.name || session.user?.email) ?? "",
                      )}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuGroup className="px-6 py-5 bg-slate-50/50 rounded-t-xl -m-1">
                <p className="text-sm font-bold text-slate-900">
                  {session.user?.name}
                </p>
                <p className="text-xs text-slate-500">{session.user?.email}</p>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup className="space-y-1 p-1">
                <DropdownMenuItem
                  render={<a href="/admin/review" />}
                  className="text-slate-600 gap-2 px-3 py-2"
                >
                  <Icon name="dashboard" className="text-lg" />
                  Review Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem
                  render={
                    <a
                      href={`${getEnv("PUBLIC_DIRECTUS_URL")}/admin`}
                      target="_blank"
                    />
                  }
                  className="text-slate-600 gap-2 px-3 py-2"
                >
                  <Icon name="settings" className="text-lg" />
                  Site Configuration
                  <span className="flex-1 inline-flex justify-end">
                    <Icon
                      name="open_in_new"
                      className="text-base text-slate-400"
                    />
                  </span>
                </DropdownMenuItem>
                {keycloakBaseUrl && keycloakRealm && canManageUsers && (
                  <DropdownMenuItem
                    render={
                      <a
                        href={`${keycloakBaseUrl}/keycloak/admin/${keycloakRealm}/console/`}
                        target="_blank"
                      />
                    }
                    className="text-slate-600 gap-2 px-3 py-2"
                  >
                    <Icon name="group" className="text-lg" />
                    User Management
                    <span className="flex-1 inline-flex justify-end">
                      <Icon
                        name="open_in_new"
                        className="text-base text-slate-400"
                      />
                    </span>
                  </DropdownMenuItem>
                )}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup className="p-1">
                <DropdownMenuItem
                  onClick={logout}
                  className="text-slate-600 gap-2 px-3 py-2"
                >
                  <Icon name="logout" className="text-lg" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {mobileSearchOpen && (
        <div className="@3xl/page:hidden absolute inset-0 z-10 flex items-center gap-2 bg-white px-4">
          <SearchInput size="small" autoFocus className="flex-1 min-w-0" />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close search"
            onClick={() => setMobileSearchOpen(false)}
          >
            <Icon name="close" className="text-xl" />
          </Button>
        </div>
      )}
    </header>
  );
};

export default Topbar;
