import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";

type SearchArticlesToolComponentProps = {
  isSearching: boolean;
  query: string;
};

export function SearchArticlesToolComponent({
  isSearching,
  query,
}: SearchArticlesToolComponentProps) {
  return (
    <Tooltip arrow title={query}>
      <Box
        sx={{
          alignItems: "center",
          bgcolor: isSearching ? "#fffaf3" : "#f7fef9",
          border: "1px solid",
          borderColor: isSearching ? "#fed7aa" : "#bbf7d0",
          borderRadius: "18px",
          boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
          color: isSearching ? "#c2410c" : "#15803d",
          display: "flex",
          gap: 1,
          mx: 1,
          my: 1.25,
          px: 2,
          py: 1.5,
        }}
      >
        {isSearching && (
          <CircularProgress color="inherit" size={14} thickness={5} />
        )}
        <Typography
          component="span"
          sx={{
            color: "inherit",
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: 0,
            lineHeight: 1.2,
          }}
        >
          {isSearching ? "Recherche en cours" : "Recherche terminée"}
        </Typography>
      </Box>
    </Tooltip>
  );
}
