import genomicsService from "@/utils/services/genomics";
import { createVersionResolver } from "@/utils/version";

export const getCurrentVersion = async () => {
  const { fetchPublicVersions } = genomicsService();
  return createVersionResolver(fetchPublicVersions)();
};

export const getCurrentVersionName = async (): Promise<string | undefined> => {
  const version = await getCurrentVersion();
  return version?.name;
};
