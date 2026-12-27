import { apiFetch } from "@/utils/apiFetch";
import { mainSpecies } from "@/utils/mainSpecies";
import { createVersionResolver } from "@/utils/version";

export type VersionItem = {
  id: number;
  name: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  isDefault: boolean;
  status: "DRAFT" | "PROCESSING" | "ERROR" | "READY" | "MISSING_REQUIRED_FILE";
  totalFileSize: number;
};

type FetchVersionsResponse = {
  data: {
    page: number;
    pageSize: number;
    total: number;
    versions: VersionItem[];
  };
  requestId: string;
};

export type FileJobSummary = {
  id: number;
  type: string;
  description: string;
  status: "PENDING" | "RUNNING" | "DONE" | "FAILED";
  payload: any;
  error?: string | null;
};

export type FileDetail = {
  id: string;
  filePath: string;
  fileSize: number;
  uploadStatus: "UPLOADING" | "COMPLETED" | "FAILED";
  createdAt: string;
  createdBy: string;
  completedAt?: string | null;
  jobs: FileJobSummary[];
};

export type VersionStatus =
  "DRAFT" | "PROCESSING" | "ERROR" | "READY" | "MISSING_REQUIRED_FILE";

export type AssemblyVersion = {
  id: number;
  versionId: number;
  name: string;
  speciesCode: string;
  speciesName: string;
  imagePath?: string | null;
  infoUrl?: string | null;
  status: VersionStatus;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
};

type FetchVersionDetailResponse = {
  data: {
    id: number;
    name: string;
    isDefault: boolean;
    status: VersionStatus;
    createdAt: string;
    createdBy: string;
    updatedAt: string;
    updatedBy: string;
    totalFileSize: number;
    orthologyTSV: FileDetail[];
    orthologyBundle: FileDetail[];
    assemblies: AssemblyVersion[];
  };
  requestId: string;
};

export type GeneSequence = {
  id: string;
  seq: string;
};

export type GeneDetail = {
  id: string;
  assemblyVersionId: number;
  assemblyKey: string;
  symbol?: string;
  fullname?: string;
  annotationId?: string;
  /** Identifiers of the gene in earlier annotations, sorted. */
  previousIds?: string[];
  seqname?: string;
  start?: number;
  end?: number;
  strand?: string;
  mRNAs?: GeneSequence[];
  CDS?: GeneSequence[];
  proteins?: GeneSequence[];
};

export type GeneSearchResult = {
  genes?: string[];
  orthologies?: {
    source: string;
    group: string;
    orthologs: {
      species: string;
      genes: {
        gene: string;
        synonyms: string[];
      }[];
    }[];
  }[];
  otherGenes?: {
    species: string;
    gene: string;
  }[];
};

export type OrthologItem = {
  gene: string;
  source: string;
};

export type GeneOrthology = {
  gene: string;
  orthologs: OrthologItem[];
};

export type SilencingSeq = {
  id: string;
  geneIds: string[];
  seq: string;
  leftPrimer: string;
  rightPrimer: string;
};

const genomicsService = (fetch: typeof apiFetch = apiFetch) => {
  const fetchPublicVersions = async (): Promise<VersionItem[]> => {
    const res = await fetch<FetchVersionsResponse>(
      "genomicsservice",
      "/versions",
      {
        query: {
          page: "1",
          page_size: "100",
          species: mainSpecies || undefined,
        },
      },
    );
    return res.data.versions;
  };

  const resolveVersion = createVersionResolver(fetchPublicVersions);

  const fetchVersionDetail = async (version: string) => {
    return await fetch<FetchVersionDetailResponse>(
      "genomicsservice",
      `/versions/${version}/detail`,
      {
        query: {
          name: version,
        },
      },
    );
  };

  const search = async (query: string) => {
    const version = (await resolveVersion())?.name;
    let url = `/search?query=${encodeURIComponent(query)}`;
    if (version) url += `&version=${encodeURIComponent(version)}`;
    url += `&species=${encodeURIComponent(mainSpecies)}`;
    const res = await fetch<{
      data: GeneSearchResult;
      requestId: string;
    }>("genomicsservice", url);
    return res.data;
  };

  const suggest = async (query: string) => {
    const version = (await resolveVersion())?.name;
    let url = `/search/_suggest?query=${encodeURIComponent(query)}`;
    if (version) url += `&version=${encodeURIComponent(version)}`;
    url += `&species=${encodeURIComponent(mainSpecies)}`;
    const res = await fetch<{
      data: string[];
      requestId: string;
    }>("genomicsservice", url);
    return res.data || [];
  };

  const fetchGenes = async (species: string, ids: string[]) => {
    if (ids.length === 0) return [];
    const version = (await resolveVersion())?.name;
    let url = `/genes/${species}?ids=${ids.join(",")}`;
    if (version) url += `&version=${encodeURIComponent(version)}`;
    const res = await fetch<{
      data: GeneDetail[];
      requestId: string;
    }>("genomicsservice", url);
    return res.data;
  };

  const fetchIBs = async (species: string, gene: string) => {
    const version = (await resolveVersion())?.name;
    let url = `/silencingseqs/${encodeURIComponent(species)}?geneIds=${encodeURIComponent(gene)}`;
    if (version) url += `&version=${encodeURIComponent(version)}`;
    const res = await fetch<{
      data: SilencingSeq[];
      requestId: string;
    }>("genomicsservice", url);
    return res.data || [];
  };

  const fetchOrthology = async (species: string, gene: string) => {
    const version = (await resolveVersion())?.name;
    let url = `/orthology/${encodeURIComponent(species)}?genes=${encodeURIComponent(gene)}`;
    if (version) url += `&version=${encodeURIComponent(version)}`;
    const res = await fetch<{
      data: GeneOrthology[];
      requestId: string;
    }>("genomicsservice", url);
    return res.data[0] || { gene, orthologs: [] };
  };

  return {
    fetchPublicVersions,
    fetchVersionDetail,
    fetchGenes,
    fetchIBs,
    fetchOrthology,
    search,
    suggest,
  };
};

export default genomicsService;
