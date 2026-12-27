import type {
  AssemblyVersion,
  GeneSearchResult,
} from "@/utils/services/genomics";
import { Icon } from "@/components/ui/icon";
import ExternalGeneLink from "@/components/common/ExternalGeneLink";
import IBBGeneId from "@/components/common/IBBGeneId";
import { mainSpecies } from "@/utils/mainSpecies";
import { findAssemblyForSpecies, speciesShortName } from "@/utils/species";

type OrthologyList = Exclude<GeneSearchResult["orthologies"], undefined>;

type SearchResultByOrthologyProps = {
  orthologies: OrthologyList;
  assemblies?: AssemblyVersion[];
  version?: string;
};

const SearchResultByOrthology: React.FC<SearchResultByOrthologyProps> = ({
  orthologies,
  assemblies,
  version,
}) => {
  const allSpecies = [
    ...new Set(
      orthologies.flatMap((o) => o.orthologs.map((entry) => entry.species)),
    ),
  ].sort((a, b) => {
    if (a === mainSpecies) return -1;
    if (b === mainSpecies) return 1;
    return a.localeCompare(b);
  });

  const pairs = new Map<
    string,
    {
      species: string[];
      rows: {
        group: string;
        source: string;
        orthologs: OrthologyList[number]["orthologs"];
        index: number;
      }[];
    }
  >();

  orthologies.forEach((orthology, index) => {
    const species = allSpecies.filter((candidate) =>
      orthology.orthologs.some(
        (entry) => entry.species === candidate && entry.genes.length > 0,
      ),
    );
    const key = species.join("|");
    if (!pairs.has(key)) pairs.set(key, { species, rows: [] });
    pairs.get(key)!.rows.push({ ...orthology, index });
  });

  const pairGroups = [...pairs.values()].sort((a, b) => {
    for (let i = 0; i < Math.min(a.species.length, b.species.length); i++) {
      const diff =
        allSpecies.indexOf(a.species[i]) - allSpecies.indexOf(b.species[i]);
      if (diff !== 0) return diff;
    }
    return a.species.length - b.species.length;
  });

  return (
    <div className="flex flex-col gap-6">
      {pairGroups.map(({ species, rows }) => (
        <div
          key={species.join("|")}
          className="bg-white rounded-xl border border-slate-200 overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full table-fixed">
              <thead className="bg-slate-50/50 border-b border-slate-200">
                <tr>
                  <th className="w-40 px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Algorithm
                  </th>
                  {species.map((speciesName) => (
                    <th
                      key={speciesName}
                      className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider"
                    >
                      {speciesShortName(assemblies, speciesName)} homologs
                    </th>
                  ))}
                  <th className="w-48 px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Link to tree
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map(({ group, source, orthologs, index }) => (
                  <tr key={`${source}-${group}-${index}`}>
                    <td className="px-6 py-5 align-top text-sm font-medium text-slate-900">
                      {source}
                    </td>
                    {species.map((speciesName) => {
                      const entry = orthologs.find(
                        (ortholog) => ortholog.species === speciesName,
                      );
                      const assembly = findAssemblyForSpecies(
                        assemblies,
                        speciesName,
                      );

                      return (
                        <td
                          key={speciesName}
                          className="px-6 py-5 align-top text-sm"
                        >
                          {entry && entry.genes.length > 0 ? (
                            <div className="flex flex-wrap gap-x-4 gap-y-2">
                              {entry.genes.map(({ gene, synonyms }) => (
                                <div
                                  key={gene}
                                  className="flex min-w-0 max-w-full items-center gap-1"
                                >
                                  {speciesName === mainSpecies ? (
                                    <IBBGeneId gene={gene} />
                                  ) : (
                                    <ExternalGeneLink
                                      gene={gene}
                                      species={speciesName}
                                      assemblyInfoUrl={assembly?.infoUrl}
                                      version={version}
                                    />
                                  )}
                                  {synonyms.length > 0 && (
                                    <span className="text-sm text-slate-500 break-words">
                                      ({synonyms.join(", ")})
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-slate-300 italic">—</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="px-6 py-5 align-top text-sm text-slate-500">
                      {source.toLowerCase() === "eggnog6" ? (
                        <a
                          href={`http://eggnog6.embl.de/search/ogs/${group}/`}
                          target="_blank"
                          className="text-slate-700 hover:text-slate-900 transition-colors flex items-center gap-1 font-mono text-xs bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded cursor-pointer w-fit"
                        >
                          {group}
                          <Icon
                            name="open_in_new"
                            className="text-lg text-slate-400"
                          />
                        </a>
                      ) : (
                        <span className="text-slate-300 italic">
                          No tree available
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}

      <div className="px-6 text-xs text-slate-500">
        Showing {orthologies.length} results based on orthology search.
      </div>
    </div>
  );
};

export default SearchResultByOrthology;
