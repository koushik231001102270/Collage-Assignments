import React from "react";
import { Box, Button, FilledInput, MenuItem, Select, Stack, Typography } from "@mui/material";
import { Title } from "../../components/Title";
import { FIRST_DAY, LAST_DAY, categories, statuses } from "../orders";
import type { CategoryFilter, Filters, StatusFilter } from "../orders";
import { statusColors } from "../theme";

interface FilterBarProps {
  value: Filters;
  onChange: (value: Filters) => void;
  onReset: () => void;
}

const selectSx = {
  flex: 1,
  minWidth: 0,
  "& .MuiSelect-icon": { right: "12px", color: "var(--subdued)" },
};

export const FilterBar: React.FC<FilterBarProps> = ({ value, onChange, onReset }) => {
  const invalidRange = Boolean(value.from && value.to && value.from > value.to);

  return (
    <Stack sx={{ gap: "12px", mt: "16px" }}>
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
        <Title>Filters</Title>
        <Button onClick={onReset} sx={{ bgcolor: "rgba(255, 255, 255, 0.1)", "&:hover": { bgcolor: "rgba(255, 255, 255, 0.1)" } }}>
          Reset
        </Button>
      </Stack>

      <Stack sx={{ gap: "2px" }}>
        <Stack direction="row" sx={{ gap: "2px" }}>
          <FilledInput
            type="date"
            value={value.from}
            onChange={(e) => onChange({ ...value, from: e.target.value })}
            inputProps={{ min: FIRST_DAY, max: LAST_DAY, "aria-label": "From date" }}
            sx={{ flex: 1, minWidth: 0, borderRadius: "20px 4px 4px 4px" }}
          />
          <FilledInput
            type="date"
            value={value.to}
            onChange={(e) => onChange({ ...value, to: e.target.value })}
            inputProps={{ min: FIRST_DAY, max: LAST_DAY, "aria-label": "To date" }}
            sx={{ flex: 1, minWidth: 0, borderRadius: "4px 20px 4px 4px" }}
          />
        </Stack>
        <Stack direction="row" sx={{ gap: "2px" }}>
          <Select
            variant="filled"
            value={value.category}
            onChange={(e) => onChange({ ...value, category: e.target.value as CategoryFilter })}
            inputProps={{ "aria-label": "Category" }}
            sx={{ ...selectSx, borderRadius: "4px 4px 4px 20px" }}
          >
            <MenuItem value="All">All categories</MenuItem>
            {categories.map((category) => (
              <MenuItem key={category} value={category}>{category}</MenuItem>
            ))}
          </Select>
          <Select
            variant="filled"
            value={value.status}
            onChange={(e) => onChange({ ...value, status: e.target.value as StatusFilter })}
            inputProps={{ "aria-label": "Status" }}
            sx={{ ...selectSx, borderRadius: "4px 4px 20px 4px" }}
          >
            <MenuItem value="All">All statuses</MenuItem>
            {statuses.map((status) => (
              <MenuItem key={status} value={status}>
                <Box component="span" sx={{
                  display: "inline-block", width: 8, height: 8, borderRadius: "50%",
                  bgcolor: statusColors[status], mr: "12px",
                }} />
                {status}
              </MenuItem>
            ))}
          </Select>
        </Stack>
      </Stack>

      {invalidRange && (
        <Typography variant="body2" role="alert" sx={{ color: "#ffb4ab" }}>
          The start date is after the end date.
        </Typography>
      )}
    </Stack>
  );
};