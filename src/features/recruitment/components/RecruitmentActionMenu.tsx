import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import {
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
} from "@mui/material";
import { useState } from "react";

export interface RecruitmentActionMenuItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  color?: "default" | "primary" | "error" | "warning" | "success";
  disabled?: boolean;
  tooltip?: string;
  onSelect: () => void;
}

interface RecruitmentActionMenuProps {
  items: RecruitmentActionMenuItem[];
  ariaLabel: string;
}

export function RecruitmentActionMenu({
  items,
  ariaLabel,
}: RecruitmentActionMenuProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);

  const visibleItems = items.filter((item) => !item.disabled);

  if (visibleItems.length === 0) {
    return null;
  }

  function handleClose() {
    setAnchorEl(null);
  }

  return (
    <>
      <Tooltip title={ariaLabel}>
        <IconButton
          size="small"
          aria-label={ariaLabel}
          aria-haspopup="menu"
          aria-expanded={open ? "true" : undefined}
          onClick={(event) => setAnchorEl(event.currentTarget)}
        >
          <MoreHorizIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{
          list: { "aria-label": ariaLabel },
        }}
      >
        {items.map((item) => (
          <MenuItem
            key={item.key}
            disabled={item.disabled}
            onClick={() => {
              handleClose();
              item.onSelect();
            }}
            sx={{ color: item.color !== "default" ? `${item.color}.main` : undefined }}
          >
            {item.icon && (
              <ListItemIcon
                sx={{
                  color: item.color !== "default" ? `${item.color}.main` : undefined,
                }}
              >
                {item.icon}
              </ListItemIcon>
            )}
            <ListItemText>{item.label}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
