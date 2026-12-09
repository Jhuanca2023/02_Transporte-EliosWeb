// Tipos de red social del sitio (web_footer.footer_redes). La web tiene el mismo mapa de íconos
// en header.blade.php, footer.blade.php y contact.blade.php.
import FacebookIcon  from "@mui/icons-material/Facebook";
import InstagramIcon from "@mui/icons-material/Instagram";
import MusicNoteIcon from "@mui/icons-material/MusicNote";
import YouTubeIcon   from "@mui/icons-material/YouTube";
import WhatsAppIcon  from "@mui/icons-material/WhatsApp";
import TwitterIcon   from "@mui/icons-material/Twitter";
import LinkedInIcon  from "@mui/icons-material/LinkedIn";
import LinkIcon      from "@mui/icons-material/Link";

export const TIPOS_RED = [
  { tipo: "instagram", label: "Instagram",   Icon: InstagramIcon, color: "linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)", ph: "https://instagram.com/rossety" },
  { tipo: "facebook",  label: "Facebook",    Icon: FacebookIcon,  color: "#1877f2", ph: "https://facebook.com/rossety" },
  { tipo: "tiktok",    label: "TikTok",      Icon: MusicNoteIcon, color: "#010101", ph: "https://tiktok.com/@rossety" },
  { tipo: "youtube",   label: "YouTube",     Icon: YouTubeIcon,   color: "#ff0000", ph: "https://youtube.com/@rossety" },
  { tipo: "whatsapp",  label: "WhatsApp",    Icon: WhatsAppIcon,  color: "#25d366", ph: "https://wa.me/51964381275" },
  { tipo: "twitter",   label: "X (Twitter)", Icon: TwitterIcon,   color: "#000000", ph: "https://x.com/rossety" },
  { tipo: "linkedin",  label: "LinkedIn",    Icon: LinkedInIcon,  color: "#0a66c2", ph: "https://linkedin.com/company/rossety" },
  { tipo: "link",      label: "Otro enlace", Icon: LinkIcon,      color: "#8C6B2E", ph: "https://..." },
];

export const infoRed = tipo => TIPOS_RED.find(t => t.tipo === tipo) || TIPOS_RED[TIPOS_RED.length - 1];
