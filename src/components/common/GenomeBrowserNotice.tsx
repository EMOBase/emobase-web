import { type FC, type ReactNode } from "react";

export type GenomeBrowserNoticeProps = {
  title?: string;
  message?: ReactNode;
  showReload?: boolean;
  /** Where the Reload action points. Pass the current URL from the page. */
  reloadHref?: string;
};

/**
 * Shown instead of the genome browser when the selected version's assembly is
 * not in the JBrowse2 config yet. It never falls back to another assembly, so
 * the message explains that the data may still be processing.
 */
const GenomeBrowserNotice: FC<GenomeBrowserNoticeProps> = ({
  title = "Genome browser not ready yet",
  message = "This version's assembly isn't in the genome browser yet. If the data was uploaded recently, it may still be processing.",
  showReload = true,
  reloadHref,
}) => (
  <div className="w-full h-[300px] flex flex-col items-center justify-center gap-2 px-6 text-center bg-neutral-50 rounded-lg border border-solid border-neutral-200 dark:bg-neutral-900/50 dark:border-neutral-800">
    <p className="font-display font-semibold text-neutral-700 dark:text-neutral-200">
      {title}
    </p>
    {message ? (
      <p className="text-sm text-neutral-500 max-w-md">{message}</p>
    ) : null}
    {showReload && reloadHref ? (
      <a
        href={reloadHref}
        className="mt-1 inline-flex items-center rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
      >
        Reload
      </a>
    ) : null}
  </div>
);

export default GenomeBrowserNotice;
