import React from "react";
import { Box, Chip } from "@mui/material";
import type { OrderStatus } from "../orders";
import { statusColors } from "../theme";

interface StatusChipProps {
  status: OrderStatus;
}

export const StatusChip: React.FC<StatusChipProps> = ({ status }) => {
  return (
    <Chip
      size="small"
      label={status}
      icon={<Box component="span" sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: statusColors[status] }} />}
      sx={{
        bgcolor: "rgba(255, 255, 255, 0.1)",
        color: "var(--default)",
        "& .MuiChip-icon": { ml: "8px", mr: "-2px" },
      }}
    />
  );
};