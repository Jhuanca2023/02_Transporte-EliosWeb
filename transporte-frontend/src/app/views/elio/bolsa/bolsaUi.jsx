import { Box, Typography } from "@mui/material";
import InboxIcon from "@mui/icons-material/InboxOutlined";
import { ELIO } from "../canvas/elioTheme";

export function PageShell({ children }) {
  return <Box sx={{ p: { xs: 2, md: 3.5 }, maxWidth: 1180, mx: "auto", fontFamily: "Barlow, system-ui, sans-serif" }}>{children}</Box>;
}

export function BolsaHeader({ eyebrow, title, sub, actions }) {
  return (
    <Box sx={{ display: "flex", alignItems: { xs: "flex-start", md: "flex-end" }, gap: 2, mb: 3, flexDirection: { xs: "column", md: "row" } }}>
      <Box sx={{ flex: 1 }}>
        <Typography sx={{ fontSize: 12, fontWeight: 600, letterSpacing: ".14em", textTransform: "uppercase", color: ELIO.blue, display: "flex", alignItems: "center", gap: 1 }}>
          <Box component="span" sx={{ width: 22, height: 3, borderRadius: 2, background: ELIO.green }} />{eyebrow}
        </Typography>
        <Typography component="h1" sx={{ fontFamily: ELIO.display, fontWeight: 700, fontSize: { xs: 34, md: 42 }, lineHeight: 1, textTransform: "uppercase", color: ELIO.ink, mt: 0.75 }}>{title}</Typography>
        {sub && <Typography sx={{ color: ELIO.muted, fontSize: 14.5, mt: 1, maxWidth: 640 }}>{sub}</Typography>}
      </Box>
      {actions && <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>{actions}</Box>}
    </Box>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <Box sx={{ textAlign: "center", py: 8, px: 2, borderRadius: "16px", border: `1px dashed ${ELIO.line}`, background: "#fff" }}>
      <InboxIcon sx={{ fontSize: 40, color: ELIO.muted, mb: 1 }} />
      <Typography sx={{ fontWeight: 600, color: ELIO.ink, fontSize: 16 }}>{title}</Typography>
      {text && <Typography sx={{ color: ELIO.muted, fontSize: 14, mt: 0.5 }}>{text}</Typography>}
      {action && <Box sx={{ mt: 2 }}>{action}</Box>}
    </Box>
  );
}
