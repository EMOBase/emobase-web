import { apiFetch, getPublicApiBaseUrl } from "@/utils/apiFetch";
import annotationVersion, {
  appendVersion,
} from "@/utils/services/annotationVersion";
import { getRequestedVersion } from "@/utils/version";

export interface ImageMetadata {
  id: string;
  status: "PENDING" | "APPROVED";
  comment?: string;
}

const imageService = (fetch: typeof apiFetch = apiFetch) => {
  const { withVersion } = annotationVersion(fetch);

  // Used as <img src>, so it cannot wait for the versions list: it sends the
  // version the visitor chose (link or saved selection), if any.
  const imageUrl = (id: string, height?: number) => {
    const baseUrl = getPublicApiBaseUrl("imageservice");
    const path = height ? `/images/${id}?h=${height}` : `/images/${id}`;
    return baseUrl + appendVersion(path, getRequestedVersion());
  };

  const fetchImage = async (id: string, height?: number) => {
    let url;
    if (!height) {
      url = `/images/${id}`;
    } else {
      url = `/images/${id}?h=${height}`;
    }
    return await fetch<Blob>("imageservice", await withVersion(url), {
      responseType: "blob",
    });
  };

  const fetchPendingImageMetadata = async () => {
    return (
      (await fetch<ImageMetadata[]>(
        "imageservice",
        await withVersion("/image-metadata/pending?size=10000"),
      )) || []
    );
  };

  const approve = async (ids: string[]) => {
    await fetch("imageservice", await withVersion("/image-metadata/approve"), {
      method: "POST",
      body: ids,
    });
  };

  const reject = async (ids: string[]) => {
    await fetch("imageservice", await withVersion("/image-metadata/reject"), {
      method: "POST",
      body: ids,
    });
  };

  return { fetchPendingImageMetadata, approve, reject, fetchImage, imageUrl };
};

export default imageService;
