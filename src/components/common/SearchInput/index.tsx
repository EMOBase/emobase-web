"use client";

import { useState, useRef, useCallback } from "react";
import { useDebounceCallback } from "usehooks-ts";
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete";
import { navigate } from "astro:transitions/client";

import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteList,
  AutocompleteItem,
} from "@/components/ui/autocomplete";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/spinner";
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
} from "@/components/ui/input-group";
import useService from "@/hooks/useService";
import genomicsService from "@/utils/services/genomics";
import { cn } from "@/utils/classname";
import { hasFeature } from "@/utils/features";
import { withVersionOverride } from "@/utils/version";

import { SearchHelpModal } from "./SearchHelpModal";

export interface SearchInputProps {
  size: "big" | "small";
  placeholder?: string;
  className?: string;
  initialValue?: string;
  autoFocus?: boolean;
}

const SearchInput = ({
  size,
  placeholder = "Search for gene IDs or phenotypes...",
  className,
  initialValue = "",
  autoFocus = false,
}: SearchInputProps) => {
  const { suggest } = useService(genomicsService);
  const [searchValue, setSearchValue] = useState(initialValue);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [highlightedValue, setHighlightedValue] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);

  const suggestRef = useRef(suggest);
  suggestRef.current = suggest;

  const fetchSuggestions = useDebounceCallback(
    useCallback(async (query: string) => {
      const trimmed = query.trim();
      if (!trimmed) {
        setSuggestions([]);
        return;
      }
      setLoading(true);
      try {
        const results = await suggestRef.current(trimmed);
        setSuggestions(results || []);
      } catch (error) {
        console.error("Failed to fetch suggestions:", error);
      } finally {
        setLoading(false);
      }
    }, []),
    300,
  );

  const handleSubmit = (e?: React.FormEvent, value?: string) => {
    e?.preventDefault();
    const target = (value ?? searchValue).trim();
    if (target) {
      navigate(withVersionOverride(`/search/${target}`));
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchValue(val);
    fetchSuggestions(val);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) {
      return;
    }

    // When a suggestion is highlighted (e.g. via arrow keys), search for that
    // suggestion rather than the partially typed query. Base UI's own Enter
    // handler would only commit the item to the input, so take over here.
    if (highlightedValue) {
      // Prevent the big variant's form from submitting the stale typed query.
      e.preventDefault();
      handleSubmit(undefined, highlightedValue);
      return;
    }

    // The big variant is a form and submits on Enter by itself.
    if (size === "small") {
      handleSubmit();
    }
  };

  const helpButton = hasFeature("searchInstruction") ? (
    <SearchHelpModal>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        title="Search instruction"
        className={cn(
          "text-slate-400 hover:text-slate-600 shrink-0",
          size === "big" ? "size-9 @3xl/page:size-10" : "size-8",
        )}
      >
        <Icon name="help" className={size === "big" ? "text-2xl" : "text-xl"} />
      </Button>
    </SearchHelpModal>
  ) : (
    <button
      className={cn(
        "pointer-events-none",
        size === "big" ? "size-9 @3xl/page:size-10" : "size-8",
      )}
    />
  );

  const Container = size === "big" ? ("form" as const) : InputGroup;

  return (
    <Autocomplete
      onValueChange={(val: string | null) => {
        if (val) {
          setSearchValue(val);
        }
      }}
      onItemHighlighted={(value: string | undefined) => {
        setHighlightedValue(value ?? null);
      }}
    >
      <div className="contents">
        <Container
          ref={formRef as any}
          onSubmit={size === "big" ? handleSubmit : undefined}
          className={cn(
            "relative transition-all",
            size === "big"
              ? cn("w-full flex items-center", className)
              : className,
          )}
        >
          {/* Prefix: Search Icon */}
          {size === "big" ? (
            <Icon
              name="search"
              className="hidden @3xl/page:inline-flex text-2xl text-slate-400 ml-4 shrink-0"
            />
          ) : (
            <InputGroupAddon>
              <Icon name="search" className="text-lg" />
            </InputGroupAddon>
          )}

          <AutocompletePrimitive.Input
            render={
              size === "big" ? (
                <input
                  name="search"
                  type="text"
                  autoComplete="off"
                  autoCorrect="off"
                  placeholder={placeholder}
                  className="block w-full px-3 @3xl/page:px-4 py-3 bg-transparent border-none text-slate-800 placeholder-slate-400 focus:ring-0 text-base @3xl/page:text-lg outline-none"
                  autoFocus={autoFocus}
                  value={searchValue}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyDown}
                />
              ) : (
                <InputGroupInput
                  className="rounded-md w-full min-w-0 @2xl/page:w-90 px-3 py-2"
                  placeholder={placeholder}
                  autoFocus={autoFocus}
                  value={searchValue}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyDown}
                />
              )
            }
          />

          {/* Suffix: Spinner, Help, and Search Button */}
          {size === "big" ? (
            <div className="flex items-center gap-1 pr-1 shrink-0">
              <div className="flex items-center justify-center size-9 @3xl/page:size-10 shrink-0">
                {loading ? <Spinner className="size-5" /> : helpButton}
              </div>
              <Button
                type="submit"
                variant="primary"
                aria-label="Search"
                className="px-3.5 @3xl/page:px-8 font-bold rounded-lg @3xl/page:rounded-xl h-12"
              >
                <span className="hidden @3xl/page:inline">Search</span>
                <Icon name="search" className="@3xl/page:hidden text-xl" />
              </Button>
            </div>
          ) : (
            <InputGroupAddon align="inline-end">
              {loading ? (
                <div className="flex items-center justify-center size-8 shrink-0 -mr-[0.45rem]">
                  <Spinner className="size-4" />
                </div>
              ) : (
                helpButton
              )}
            </InputGroupAddon>
          )}
        </Container>

        {suggestions.length > 0 && (
          <AutocompleteContent
            sideOffset={8}
            anchor={formRef}
            container={portalRef?.current}
            className="w-full min-w-(--anchor-width)"
          >
            <AutocompleteList>
              {suggestions.map((suggestion) => (
                <AutocompleteItem key={suggestion} value={suggestion}>
                  {suggestion}
                </AutocompleteItem>
              ))}
            </AutocompleteList>
          </AutocompleteContent>
        )}
        <div ref={portalRef} />
      </div>
    </Autocomplete>
  );
};

export default SearchInput;
