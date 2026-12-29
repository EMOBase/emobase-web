import { Checkbox } from "@/components/ui/checkbox";
import { Icon } from "@/components/ui/icon";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type SpeciesMultiSelectProps = {
  species: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
  getLabel: (species: string) => string;
};

const SpeciesMultiSelect: React.FC<SpeciesMultiSelectProps> = ({
  species,
  selected,
  onChange,
  getLabel,
}) => {
  const selectedLabels = species
    .filter((candidate) => selected.includes(candidate))
    .map(getLabel);
  const summary =
    selectedLabels.length === 0
      ? "Select species"
      : selectedLabels.length === 1
        ? selectedLabels[0]
        : `${selectedLabels.length} species selected`;

  const someSelected = species.some((candidate) =>
    selected.includes(candidate),
  );
  const allSelected =
    species.length > 0 &&
    species.every((candidate) => selected.includes(candidate));

  const toggle = (speciesName: string, checked: boolean) => {
    onChange(
      checked
        ? [...selected, speciesName]
        : selected.filter((candidate) => candidate !== speciesName),
    );
  };

  return (
    <Popover>
      <PopoverTrigger
        type="button"
        aria-label="Choose species to show"
        className="flex min-w-44 max-w-64 cursor-pointer items-center justify-between gap-3 rounded-sm border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-xs transition-colors outline-none hover:border-slate-400 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
      >
        <span className="truncate">{summary}</span>
        <Icon
          name="keyboard_arrow_down"
          className="shrink-0 text-lg text-slate-400"
        />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 gap-0 p-0">
        <div className="border-b border-slate-200 p-1.5">
          <label
            htmlFor="species-select-all"
            className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Checkbox
              id="species-select-all"
              checked={
                allSelected ? true : someSelected ? "indeterminate" : false
              }
              onCheckedChange={(checked) =>
                onChange(checked === true ? species : [])
              }
            />
            Select all species
          </label>
        </div>
        <div className="max-h-72 overflow-y-auto p-1.5">
          {species.map((speciesName) => {
            const id = `species-option-${speciesName}`;
            return (
              <label
                key={speciesName}
                htmlFor={id}
                className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                <Checkbox
                  id={id}
                  checked={selected.includes(speciesName)}
                  onCheckedChange={(checked) =>
                    toggle(speciesName, checked === true)
                  }
                />
                {getLabel(speciesName)}
              </label>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default SpeciesMultiSelect;
