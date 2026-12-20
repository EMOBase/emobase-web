import { Icon } from "@/components/ui/icon";
import GeneFavoriteMark from "@/components/common/GeneFavoriteMark";
import CopyButton from "@/components/common/CopyButton";
import { type GeneDetail } from "@/utils/services/genomics";

import ViewSequencesButton from "./ViewSequencesButton";

export type GeneLinkTemplate = {
  label: string;
  template: string;
};

type GeneOverviewProps = {
  id: string;
  gene: string;
  geneInfo: GeneDetail;
  linkTemplates: GeneLinkTemplate[];
  assemblyKey?: string;
};

const GeneOverview: React.FC<GeneOverviewProps> = ({
  id: sectionId,
  gene,
  geneInfo,
  linkTemplates,
  assemblyKey,
}) => {
  const { seqname, start, end, id, mRNAs, CDS, proteins, previousIds } =
    geneInfo;
  const genomicLocation = `${seqname}:${start}..${end}`;

  // The genome browser page resolves the default tracks and location from
  // config.json, so the gene link only has to pin the gene's own assembly and
  // location. Without `assembly` JBrowse2 opens whatever the default session
  // is, which is another version's genome.
  const genomeBrowserHref = assemblyKey
    ? `/genomebrowser?loc=${genomicLocation}&assembly=${encodeURIComponent(assemblyKey)}`
    : undefined;

  const sequencesButtons = [
    {
      text: "mRNA sequences",
      title: `${id} mRNAs`,
      sequences: mRNAs,
      icon: "data_object" as const,
    },
    {
      text: "Coding sequences",
      title: `${id} CDS`,
      sequences: CDS,
      icon: "code" as const,
    },
    {
      text: "Protein sequences",
      title: `${id} Proteins`,
      sequences: proteins,
      icon: "biotech" as const,
    },
  ];

  return (
    <div
      id={sectionId}
      className="flex flex-col gap-4 border-b border-slate-200 pb-8"
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-4xl font-bold text-slate-900 font-display tracking-tight">
              {gene}
            </h1>
            <GeneFavoriteMark gene={gene} className="text-3xl" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 bg-neutral-50 rounded-xl border border-neutral-200 dark:bg-neutral-900/50 dark:border-neutral-800">
        <div className="md:col-span-5 flex flex-col gap-1">
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
            Gene Identifier
          </span>
          <div className="flex items-center gap-2">
            <Icon
              name="fingerprint"
              weight={700}
              className="text-neutral-500 text-xl"
            />
            <span className="font-mono text-sm font-medium text-neutral-700 dark:text-neutral-300">
              {gene}
            </span>
            <CopyButton icon content={gene} />
          </div>
          {previousIds?.map((previousId) => (
            <div
              key={previousId}
              title="Identifier this gene had in an earlier annotation. Searching for it finds this gene."
              className="flex items-center gap-2"
            >
              <Icon
                name="fingerprint"
                weight={700}
                className="text-neutral-500 text-xl"
              />
              <span className="font-mono text-sm text-neutral-500 dark:text-neutral-400">
                {previousId}
              </span>
              <span className="text-xs italic text-neutral-400">formerly</span>
              <CopyButton icon content={previousId} />
            </div>
          ))}
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 mt-4">
            Genomic Location
          </span>
          <div className="flex items-center gap-2">
            <Icon name="dns" className="text-neutral-400 text-xl" />
            {genomeBrowserHref ? (
              <a
                href={genomeBrowserHref}
                className="text-neutral-700 dark:text-neutral-300 hover:text-primary font-mono text-sm font-medium"
              >
                {genomicLocation}
              </a>
            ) : (
              <span
                title="This version's assembly isn't in the genome browser yet."
                className="text-neutral-500 font-mono text-sm font-medium"
              >
                {genomicLocation}
              </span>
            )}
            <CopyButton icon content={genomicLocation} />
          </div>
        </div>
        <div className="md:col-span-3">
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 block mb-2">
            View Info
          </span>
          <div className="flex flex-col gap-2 text-sm">
            {sequencesButtons.map((props) => (
              <ViewSequencesButton key={props.text} {...props} />
            ))}
          </div>
        </div>
        <div className="md:col-span-4">
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 block mb-2">
            Quick Links
          </span>
          <div className="flex flex-col gap-2 text-sm">
            {linkTemplates.map((link) => (
              <a
                key={link.label}
                href={link.template.replace("{gene}", gene)}
                target="_blank"
                className="flex items-start gap-2 text-neutral-600 hover:text-primary transition-colors dark:text-neutral-400 dark:hover:text-primary"
              >
                <div className="h-5 flex items-center">
                  <Icon name="open_in_new" className="text-base" />
                </div>
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeneOverview;
