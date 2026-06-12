"use client";

import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import {
  defaultArticleFilters,
  type ArticleFiltersState,
  type ArticleStatus,
} from "./types";

type Props = {
  filters: ArticleFiltersState;
  onChange: (filters: ArticleFiltersState) => void;
};

export function ArticleFilters({ filters, onChange }: Props) {
  return (
    <Stack
      direction={{ xs: "column", md: "row" }}
      spacing={1.5}
      sx={{ alignItems: { xs: "stretch", md: "center" } }}
    >
      <FormControl size="small" sx={{ minWidth: 150 }}>
        <InputLabel id="category-filter-label">Catégorie</InputLabel>
        <Select
          label="Catégorie"
          labelId="category-filter-label"
          value={filters.category}
          onChange={(event) =>
            onChange({ ...filters, category: event.target.value as ArticleFiltersState["category"] })
          }
          sx={{ bgcolor: "background.paper", borderRadius: 1 }}
        >
          <MenuItem value="">Toutes</MenuItem>
          <MenuItem value="irc">irc</MenuItem>
          <MenuItem value="adl">adl</MenuItem>
        </Select>
      </FormControl>

      <FormControl size="small" sx={{ minWidth: 190 }}>
        <InputLabel id="status-filter-label">Status</InputLabel>
        <Select
          label="Status"
          labelId="status-filter-label"
          value={filters.status}
          onChange={(event) =>
            onChange({ ...filters, status: event.target.value as "" | ArticleStatus })
          }
          sx={{ bgcolor: "background.paper", borderRadius: 1 }}
        >
          <MenuItem value="">Tous</MenuItem>
          <MenuItem value="just_added">just_added</MenuItem>
          <MenuItem value="extracting_infos">extracting_infos</MenuItem>
          <MenuItem value="process_done">process_done</MenuItem>
        </Select>
      </FormControl>

      <FormControlLabel
        sx={{
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "#dbe2ec",
          borderRadius: 1,
          height: 40,
          m: 0,
          pl: 0.5,
          pr: 1.25,
        }}
        control={
          <Checkbox
            checked={filters.onlyErrors}
            onChange={(event) =>
              onChange({ ...filters, onlyErrors: event.target.checked })
            }
          />
        }
        label="Erreurs"
      />

      <Button
        size="small"
        variant="text"
        onClick={() => onChange(defaultArticleFilters)}
        sx={{ borderRadius: 1, fontWeight: 700, textTransform: "none" }}
      >
        Réinitialiser
      </Button>
    </Stack>
  );
}
