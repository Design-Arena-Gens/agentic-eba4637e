"use client";

import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import apiClient from '../lib/api-client';

interface Suggestion {
  _id: string;
  title: string;
}

interface Props {
  onSearch: (term: string) => void;
}

export const SearchBar = ({ onSearch }: Props) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!query) {
      setSuggestions([]);
      return;
    }

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(async () => {
      try {
        const { data } = await apiClient.get('/videos/autocomplete', {
          params: { query }
        });
        setSuggestions(data.suggestions);
        setOpen(true);
      } catch (error) {
        console.error(error);
      }
    }, 250);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setOpen(false);
    }
  };

  return (
    <div className="relative w-full max-w-lg">
      <form onSubmit={handleSubmit} className="flex w-full items-center gap-2 rounded-full bg-neutral-800 px-4 py-2 shadow">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => query && setOpen(true)}
          placeholder="Search"
          className="w-full bg-transparent text-sm text-white placeholder:text-neutral-400 focus:outline-none"
        />
        <button type="submit" className="text-sm font-semibold text-white">
          Search
        </button>
      </form>
      <div
        className={clsx(
          'absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-md border border-neutral-700 bg-neutral-900 shadow-lg',
          { hidden: !open || suggestions.length === 0 }
        )}
      >
        <ul>
          {suggestions.map((suggestion) => (
            <li
              key={suggestion._id}
              className="cursor-pointer px-4 py-2 text-sm text-neutral-200 hover:bg-neutral-800"
              onMouseDown={() => {
                setQuery(suggestion.title);
                onSearch(suggestion.title);
                setOpen(false);
              }}
            >
              {suggestion.title}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
