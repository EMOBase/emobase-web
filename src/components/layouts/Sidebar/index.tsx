import React, { useState } from "react";
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import SidebarHeader from "./SidebarHeader";
import SidebarNavItem from "./SidebarNavItem";
import { useSidebarSections } from "./useSidebarSections";
import type { SidebarProps } from "./types";

const SidebarInner: React.FC<SidebarProps> = (props) => {
  const { url } = props;
  const { homeItems, toolItems, resourceItems, activeView } =
    useSidebarSections(url);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader {...props} />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {homeItems.map((item) => (
                <SidebarNavItem
                  key={item.id ?? item.label}
                  item={item}
                  url={url}
                  activeView={activeView}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="px-3 text-xs font-bold text-sidebar-muted uppercase tracking-wider mb-3">
            Tools
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {toolItems.map((item) => (
                <SidebarNavItem
                  key={item.id ?? item.label}
                  item={item}
                  url={url}
                  activeView={activeView}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="px-3 text-xs font-bold text-sidebar-muted uppercase tracking-wider mb-3">
            Resources
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {resourceItems.map((item) => (
                <SidebarNavItem
                  key={item.id ?? item.label}
                  item={item}
                  url={url}
                  activeView={activeView}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};

const ThisSidebar: React.FC<SidebarProps> = (props) => {
  const [open, setOpen] = useState(true);

  return (
    <SidebarProvider
      open={props.forceCollapsed ? false : open}
      onOpenChange={setOpen}
    >
      {/*
        The desktop sidebar is hidden below md, so the sheet it opens needs a
        trigger that lives outside it. It sits in the topbar's left gutter, so
        pages without a topbar do not render it.
      */}
      {props.mobileTrigger !== false && (
        <SidebarTrigger
          tooltip={false}
          className="md:hidden fixed top-3.5 left-3 z-40"
        />
      )}
      <SidebarInner {...props} />
    </SidebarProvider>
  );
};

export default ThisSidebar;
