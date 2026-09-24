import { Autocomplete, CircularProgress, TextField } from "@mui/material";
import { useEffect, useRef, useState } from "react";

export interface RecServerOption {
  id: number;
  label: string;
}

interface ServerSearchAutocompleteProps {
  label: string;
  value: number | null;
  /** Label for the currently selected id (needed when re-rendering a form). */
  valueLabel?: string | null;
  onChange: (id: number | null) => void;
  fetchOptions: (search: string) => Promise<RecServerOption[]>;
  placeholder?: string;
  error?: boolean;
  helperText?: string;
  disabled?: boolean;
  required?: boolean;
  id?: string;
}

/**
 * Server-backed search/typeahead built on the Recruitment paged list
 * endpoints (`search` + `pageSize`). Never assumes the first page is
 * the complete dataset — queries the server on each input change.
 */
export function ServerSearchAutocomplete({
  label,
  value,
  valueLabel,
  onChange,
  fetchOptions,
  placeholder,
  error,
  helperText,
  disabled,
  required,
  id,
}: ServerSearchAutocompleteProps) {
  const [inputValue, setInputValue] = useState("");
  const [options, setOptions] = useState<RecServerOption[]>([]);
  const [loading, setLoading] = useState(false);
  const requestIdRef = useRef(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      const requestId = ++requestIdRef.current;
      setLoading(true);
      fetchOptions(inputValue)
        .then((result) => {
          if (requestId !== requestIdRef.current) return;
          setOptions(result);
        })
        .catch(() => {
          if (requestId !== requestIdRef.current) return;
          setOptions([]);
        })
        .finally(() => {
          if (requestId !== requestIdRef.current) return;
          setLoading(false);
        });
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
    // fetchOptions is expected to be stable (wrapped by the caller) or
    // intentionally re-created per render; the debounce keeps refetches cheap.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputValue]);

  const selectedOption =
    value != null
      ? options.find((option) => option.id === value) ??
        (valueLabel ? { id: value, label: valueLabel } : null)
      : null;

  return (
    <Autocomplete
      id={id}
      options={options}
      loading={loading}
      disabled={disabled}
      value={selectedOption}
      inputValue={inputValue}
      onInputChange={(_event, newInputValue, reason) => {
        if (reason === "input" || reason === "clear") {
          setInputValue(newInputValue);
        }
        if (reason === "clear") {
          onChange(null);
        }
      }}
      onChange={(_event, option) => {
        onChange(option ? option.id : null);
        if (option) {
          setInputValue(option.label);
        }
      }}
      isOptionEqualToValue={(option, optionValue) =>
        option.id === optionValue.id
      }
      getOptionLabel={(option) =>
        typeof option === "string" ? option : option.label
      }
      noOptionsText={placeholder ?? label}
      renderInput={(fieldParams) => (
        <TextField
          {...fieldParams}
          label={label}
          required={required}
          error={error}
          helperText={helperText}
          slotProps={{
            ...fieldParams.slotProps,
            input: {
              ...fieldParams.slotProps.input,
              endAdornment: (
                <>
                  {loading ? (
                    <CircularProgress color="inherit" size={14} />
                  ) : null}
                  {fieldParams.slotProps.input.endAdornment}
                </>
              ),
            },
          }}
        />
      )}
    />
  );
}
