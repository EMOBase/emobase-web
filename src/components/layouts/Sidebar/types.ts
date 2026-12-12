import type { IconName } from "@/utils/constants/icon";

export type NavItemAction = {
  icon: IconName;
  tooltip?: string;
  onClick: (e: React.MouseEvent) => void;
};

export type NavItemChild = {
  label: React.ReactNode;
  href: string;
  external?: boolean;
  actions?: NavItemAction[];
};

export type NavItem = {
  id?:
    | "DASHBOARD"
    | "MY_GENES"
    | "ADMIN"
    | "GENOME_BROWSER"
    | "BLAST"
    | "ID_CONVERTER"
    | "ONTOLOGY_VIEWER"
    | "RESOURCES"
    | "API_DOCS"
    | "HELP";
  label: string;
  icon: IconName;
  href?: string;
  matchingHref?: string;
  external?: boolean;
  requiresAuth?: boolean;
  children?: NavItemChild[];
  disabled?: boolean;
};

export type SidebarProps = {
  url: string;
  siteTitle?: string;
  logoUrl?: string;
  logoIcon?: IconName;
  forceCollapsed?: boolean;
  /**
   * Render the mobile hamburger that opens the sheet. It sits in the topbar's
   * left gutter, so pages without a topbar (`topbar={false}`) pass `false`.
   */
  mobileTrigger?: boolean;
};
