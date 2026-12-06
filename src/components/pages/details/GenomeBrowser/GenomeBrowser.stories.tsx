import type { Meta, StoryObj } from "@storybook/react-vite";

import GenomeBrowserNotice from "@/components/common/GenomeBrowserNotice";
import { buildJBrowseConfig } from "@/utils/pages/details/jbrowseConfig";

import JBrowseGenomeView from "./JBrowseGenomeView";
import GenomeBrowser from "./index";

/**
 * The "Genome Browser" section of the gene details page.
 *
 * The section itself only provides the heading; the page decides what goes
 * inside it:
 *
 * - the embedded JBrowse2 viewer, when the selected version's assembly and
 *   tracks are in `config.json`;
 * - "Loading Genome Browser..." while the viewer island hydrates;
 * - a `GenomeBrowserNotice` when the assembly is not in `config.json` yet
 *   (it never falls back to another version's assembly);
 * - "Genome browser unavailable for this gene" when the gene has no position.
 */

// A tiny self-contained genome, so the Ready story needs no network: one
// 1,050 bp contig served by FromConfigSequenceAdapter and one feature track.
const DEMO_SEQUENCE = "GATTACA".repeat(150);

const demoRawConfig = {
  assemblies: [
    {
      name: "demo",
      displayName: "Demo assembly",
      sequence: {
        type: "ReferenceSequenceTrack",
        trackId: "demo-ReferenceSequenceTrack",
        adapter: {
          type: "FromConfigSequenceAdapter",
          features: [
            {
              uniqueId: "demo-chr1",
              refName: "chr1",
              start: 0,
              end: DEMO_SEQUENCE.length,
              seq: DEMO_SEQUENCE,
            },
          ],
        },
      },
    },
  ],
  tracks: [
    {
      type: "FeatureTrack",
      trackId: "demo-genes",
      name: "Demo genes",
      assemblyNames: ["demo"],
      adapter: {
        type: "FromConfigAdapter",
        features: [
          {
            uniqueId: "gene-a",
            refName: "chr1",
            start: 100,
            end: 300,
            name: "geneA",
            type: "gene",
          },
          {
            uniqueId: "gene-b",
            refName: "chr1",
            start: 400,
            end: 700,
            name: "geneB",
            type: "gene",
          },
        ],
      },
    },
  ],
  defaultSession: {
    views: [
      {
        id: "view-demo",
        type: "LinearGenomeView",
        init: {
          assembly: "demo",
          loc: "chr1:1-1050",
          tracks: ["demo-genes"],
        },
      },
    ],
  },
};

const demoConfig = buildJBrowseConfig(demoRawConfig, "chr1:1-1050", "demo");

/** The real embedded viewer, over a small in-memory demo genome. */
const DemoGenomeView = () => (
  <>
    <div id="jbrowse-styles-container" />
    <JBrowseGenomeView config={demoConfig} />
  </>
);

const LoadingPlaceholder = () => (
  <div className="w-full h-[300px] flex items-center justify-center text-neutral-400 italic bg-neutral-50 rounded-lg border border-dashed border-neutral-200">
    Loading Genome Browser...
  </div>
);

const meta = {
  title: "Pages/Gene details/Genome Browser",
  component: GenomeBrowser,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Cases rendered inside the gene details page's Genome Browser section.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="max-w-4xl">
        <Story />
      </div>
    ),
  ],
  args: {
    id: "genome-browser",
    children: null,
  },
} satisfies Meta<typeof GenomeBrowser>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The selected version's assembly and tracks are available. */
export const Ready: Story = {
  args: {
    children: <DemoGenomeView />,
  },
};

/** The JBrowse viewer island is still hydrating. */
export const Loading: Story = {
  args: {
    children: <LoadingPlaceholder />,
  },
};

/**
 * The selected version's assembly is not in `config.json` yet (for example
 * while its JBrowse2 setup job is still running).
 */
export const AssemblyNotReady: Story = {
  args: {
    children: (
      <GenomeBrowserNotice
        title="Genome browser not ready for this version"
        reloadHref="#reload"
      />
    ),
  },
};

/** The gene record has no assembly information at all (legacy index). */
export const NoAssemblyInformation: Story = {
  args: {
    children: (
      <GenomeBrowserNotice
        title="Genome browser not ready for this version"
        reloadHref="#reload"
        message="No assembly information is available for this gene yet."
      />
    ),
  },
};

/** The gene has no genomic coordinates, so there is nothing to open. */
export const UnavailableForGene: Story = {
  args: {
    children: (
      <GenomeBrowserNotice
        title="Genome browser unavailable for this gene"
        message={null}
        showReload={false}
      />
    ),
  },
};
