import React, { useEffect, useState, useRef } from "react";
import { useIntl, injectIntl } from "react-intl";
import { NavLink, useNavigate, Navigate } from "react-router-dom";
import { Formik } from "formik";
import * as Yup from "yup";

import {
  Card,
  Box,
  Checkbox,
  TextField,
  Typography,
  InputAdornment,
  IconButton,
  Avatar,
  Chip,
  Alert,
  Button,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import styled from "@mui/material/styles/styled";
import useTheme from "@mui/material/styles/useTheme";
import LoadingButton from "@mui/lab/LoadingButton";
import MenuItem from "@mui/material/MenuItem";
import { appLogoUrl } from "app/utils/appLogoUrl";

// Icons
import EmailOutlinedIcon       from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon        from "@mui/icons-material/LockOutlined";
import VisibilityIcon          from "@mui/icons-material/Visibility";
import VisibilityOffIcon       from "@mui/icons-material/VisibilityOff";
import LoginIcon               from "@mui/icons-material/Login";
import MicrosoftIcon           from "@mui/icons-material/Microsoft";
import CircularProgress        from "@mui/material/CircularProgress";
import GoogleIcon              from "@mui/icons-material/Google";
import * as authProveedorApi   from "../../../api/authProveedor.api";
import * as authUsuarioConfigApi from "../../../api/authUsuarioConfig.api";
import PersonOutlineIcon       from "@mui/icons-material/PersonOutline";
import BadgeOutlinedIcon       from "@mui/icons-material/BadgeOutlined";
import SecurityIcon            from "@mui/icons-material/Security";
import RocketLaunchIcon        from "@mui/icons-material/RocketLaunch";
import TrendingUpIcon          from "@mui/icons-material/TrendingUp";
import DevicesIcon             from "@mui/icons-material/Devices";
import VerifiedIcon            from "@mui/icons-material/Verified";
import HttpsOutlinedIcon       from "@mui/icons-material/HttpsOutlined";

import useAuth from "app/hooks/useAuth";
import { Paragraph } from "app/components/Typography";
import QuickResumeLogin from "./QuickResumeLogin";
import { getStoredRefreshToken } from "app/utils/authStorage";
import { clearLastSessionUser, getLastSessionUser } from "app/utils/authLastSession";
import { clear2faChallenge } from "app/utils/authChallengeStorage";

import { obtener_lista as obtener_perfiles } from "../../../api/perfiles.api";
import { obtener_lista as obtener_roles }    from "../../../api/roles.api";
import { WithLoandingPanel }                 from "../../../utils/withLoandingPanel";
import { handleInfoMessages, toastInfo }     from "../../../components/notify-messages";

/* Tokens de la plantilla Transportes Elio (template/assets/css/variables.css) */
const ELIO = {
  blue: "#0062a0", blue600: "#005489", blue700: "#004573", blue400: "#2f86c0",
  green: "#4fae1f", greenOnBlue: "#7ccf3a",
  ink: "#0d2c47", text: "#2b4054", muted: "#5d7183", soft: "#f6f7f8", line: "rgba(13,44,71,0.12)",
  display: '"Barlow Condensed", "Arial Narrow", sans-serif',
  body: '"Barlow", "Segoe UI", system-ui, sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, monospace',
  ease: "cubic-bezier(0.23, 1, 0.32, 1)",
};

const StyledRoot = styled("div")(() => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "100vh",
  background: ELIO.soft,
  fontFamily: ELIO.body,
  position: "relative",
  overflow: "hidden",
  "& .MuiInputBase-root, & .MuiButton-root, & .MuiFormLabel-root": { fontFamily: ELIO.body },
}));

/* Fondo de la plantilla: gris muy suave con una banda azul superior */
const LoginBackground = () => (
  <Box aria-hidden sx={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none" }}>
    <Box sx={{ position: "absolute", left: 0, right: 0, top: 0, height: "42%", background: ELIO.blue }} />
  </Box>
);

/* Main card */
const StyledCard = styled(Card)(() => ({
  maxWidth: 1000,
  width: "100%",
  margin: "1.5rem",
  display: "flex",
  borderRadius: "24px",
  overflow: "hidden",
  boxShadow: "0 34px 80px -30px rgba(13,44,71,0.38)",
  position: "relative",
  zIndex: 1,
  "@keyframes cardIn": {
    from: { opacity: 0, transform: "translateY(24px) scale(0.98)" },
    to:   { opacity: 1, transform: "translateY(0) scale(1)" },
  },
  animation: `cardIn 0.7s ${ELIO.ease} both`,
  "@media (prefers-reduced-motion: reduce)": { animation: "none" },
}));

/* ── LEFT — brand panel ────────────────────────────────────────── */
const BrandPanel = styled(Box)(() => ({
  backgroundColor: ELIO.blue,
  backgroundImage: `linear-gradient(165deg, rgba(0,98,160,0.92) 0%, rgba(0,84,137,0.86) 55%, rgba(0,69,115,0.94) 100%), url(${import.meta.env.BASE_URL}assets/images/elio/cisternas-volvo-elio-sm.webp)`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  justifyContent: "space-between",
  padding: "2.75rem 2.5rem",
  position: "relative",
  overflow: "hidden",
  flex: 1,
  width: "100%",
  height: "100%",
  minHeight: 540,
}));

/* Logo blanco directamente sobre el azul */
const LogoRing = styled(Box)(() => ({
  display: "flex",
  alignItems: "center",
  marginBottom: "2.2rem",
  position: "relative",
  zIndex: 1,
  "& img": { width: 190, maxWidth: "100%", height: "auto", objectFit: "contain" },
}));

/* Galón verde de la plantilla */
const OrangeBar = styled(Box)(() => ({
  height: 3,
  width: "48px",
  background: ELIO.greenOnBlue,
  borderRadius: "2px",
  margin: "1rem 0 1.4rem",
  "@keyframes barIn": {
    from: { transform: "scaleX(0)" },
    to:   { transform: "scaleX(1)" },
  },
  transformOrigin: "left",
  animation: `barIn 0.7s ${ELIO.ease} 0.3s both`,
}));

/* Ítem de la lista: icono en cápsula clara sobre azul */
const FeatureItem = ({ icon: Icon, text, delay }) => (
  <Box sx={{
    display: "flex", alignItems: "center", gap: 1.5,
    mb: 1.2, position: "relative", zIndex: 1,
    "@keyframes fadeRight": {
      from: { opacity: 0, transform: "translateX(-12px)" },
      to:   { opacity: 1, transform: "translateX(0)" },
    },
    animation: `fadeRight 0.6s ${ELIO.ease} both`,
    animationDelay: delay,
  }}>
    <Box sx={{
      width: 34, height: 34, borderRadius: "10px",
      bgcolor: "rgba(255,255,255,0.12)",
      border: "1px solid rgba(255,255,255,0.22)",
      display: "flex", alignItems: "center", justifyContent: "center",
      flexShrink: 0,
    }}>
      <Icon sx={{ color: ELIO.greenOnBlue, fontSize: 17 }} />
    </Box>
    <Typography sx={{ color: "#ffffff", fontSize: "0.95rem", fontWeight: 500 }}>
      {text}
    </Typography>
  </Box>
);

/* ── RIGHT — form panel ────────────────────────────────────────── */
const FormPanel = styled(Box)(() => ({
  flex: 1,
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  padding: "3rem 2.8rem",
  backgroundColor: "#ffffff",
  position: "relative",
}));

/* Orange focus TextField */
const NeoField = styled(TextField)(() => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    backgroundColor: "#f6f7f8",
    transition: "all 0.25s ease",
    "&:hover": { backgroundColor: "#eceef0" },
    "&.Mui-focused": {
      backgroundColor: "#fff",
      boxShadow: "0 0 0 3px rgba(0,98,160,0.18)",
    },
    "& fieldset":              { borderColor: "#d8dde2", borderWidth: "1.5px" },
    "&:hover fieldset":        { borderColor: "#0062a0" },
    "&.Mui-focused fieldset":  { borderColor: "#0062a0" },
  },
  "& .MuiInputLabel-root": {
    color: "#5d7183",
    "&.Mui-focused": { color: "#0062a0" },
  },
}));

/* Botón principal de la plantilla: azul sólido, presión sutil */
const OrangeButton = styled(LoadingButton)(() => ({
  borderRadius: "999px",
  padding: "13px 26px",
  fontFamily: ELIO.body,
  fontSize: "1rem",
  fontWeight: 600,
  textTransform: "none",
  background: ELIO.blue,
  boxShadow: "0 18px 40px -16px rgba(0,98,160,0.5)",
  transition: `background-color 200ms ease, box-shadow 200ms ease, transform 140ms ${ELIO.ease}`,
  "&:hover": { background: ELIO.blue600, boxShadow: "0 18px 40px -14px rgba(0,98,160,0.6)" },
  "&:active": { transform: "scale(0.97)" },
  "&.Mui-disabled": { background: "#d8dde2", boxShadow: "none" },
}));

/* Method selector card */
const MethodCard = styled(Box)(({ selected }) => ({
  padding: "12px 16px",
  borderRadius: "12px",
  border: `2px solid ${selected ? "#0062a0" : "#d8dde2"}`,
  backgroundColor: selected ? "rgba(0,98,160,0.06)" : "#f6f7f8",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: "12px",
  transition: "all 0.2s ease",
  marginBottom: "10px",
  "&:hover": {
    borderColor: "#0062a0",
    backgroundColor: "rgba(0,98,160,0.04)",
  },
}));

/* Slide-in wrapper for form elements */
const SlideIn = styled(Box)(({ delay = "0s" }) => ({
  "@keyframes fadeUp": {
    from: { opacity: 0, transform: "translateY(18px)" },
    to:   { opacity: 1, transform: "translateY(0)" },
  },
  animation: "fadeUp 0.5s ease both",
  animationDelay: delay,
}));

/* ─────────────────────────────────────────────────────────────────
   VALIDATION & INITIAL VALUES
───────────────────────────────────────────────────────────────── */
const initialValues = { email: "", password: "", remember: true };

const validationSchema = Yup.object().shape({
  password: Yup.string().min(6, "Mínimo 6 caracteres").required("Requerida"),
});

/** Desarrollo: ocultar campo correo y/o forzar solo botón Google (ver .env). */
const LOGIN_OCULTAR_EMAIL =
  import.meta.env.VITE_LOGIN_OCULTAR_EMAIL === "true" ||
  import.meta.env.VITE_LOGIN_OCULTAR_EMAIL === "1";
const LOGIN_SOLO_GOOGLE =
  import.meta.env.VITE_LOGIN_SOLO_GOOGLE === "true" ||
  import.meta.env.VITE_LOGIN_SOLO_GOOGLE === "1";
const LOGIN_EMAIL_FIJO = (import.meta.env.VITE_LOGIN_EMAIL_FIJO || "").trim().toLowerCase();

/** Marca que el usuario pidió cambiar de cuenta (no forzar 2FA de sesión anterior). */
const AUTH_ALTERNATE_ACCOUNT_KEY = "authAlternateAccount";

/* ─────────────────────────────────────────────────────────────────
   COMPONENT
───────────────────────────────────────────────────────────────── */
const JwtLogin = (props) => {
  const { setLoading } = props;
  const intl           = useIntl();
  const theme          = useTheme();
  const navigate       = useNavigate();

  const [listarDatosPerfiles, setListarDatosPerfiles] = useState([]);
  const [listarDatosRoles,    setListarDatosRoles]    = useState([]);
  const [idPerfils,   setIdPerfils]   = useState(0);
  const [idEmail,     setEmail]       = useState(0);
  const [idPassword,  setPassword]    = useState(0);
  const [countInfo,   setCountInfo]   = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [metodosAuth, setMetodosAuth] = useState([]);
  const [metodosGlobales, setMetodosGlobales] = useState([]);
  const [loginMode,   setLoginMode]   = useState("local");
  const [oauthLoading, setOauthLoading] = useState(null);
  const [loginEmail, setLoginEmail] = useState(LOGIN_EMAIL_FIJO || "");
  const [emailParaMetodos, setEmailParaMetodos] = useState("");
  const [requiere2faUsuario, setRequiere2faUsuario] = useState(false);
  const [cargandoMetodosEmail, setCargandoMetodosEmail] = useState(false);
  const [formToShow,  setFormToShow]  = useState("login");
  const [alternateAccountMode, setAlternateAccountMode] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const isProcessing = useRef(false);

  const { login, user, perfil, logout, validar_perfil, resumeSession, switchAccount, isAuthenticated, isInitialized: authInitialized } = useAuth();
  const [autoResuming, setAutoResuming] = useState(false);

  useEffect(() => {
    setLoading(false);
  }, [setLoading]);

  useEffect(() => {
    authProveedorApi.metodosLogin()
      .then((list) => {
        const arr = Array.isArray(list) ? list : [];
        setMetodosGlobales(arr);
        setMetodosAuth(arr);
        const pred = arr.find((m) => m.is_predeterminado);
        if (pred?.codigo) setLoginMode(pred.codigo);
      })
      .catch((e) => {
        if (e?.userMessage && LOGIN_SOLO_GOOGLE) {
          console.warn('[login]', e.userMessage);
        }
        const fallback = LOGIN_SOLO_GOOGLE
          ? [{ codigo: "google", nombre: "Google", is_habilitado: true, is_predeterminado: true }]
          : [{ codigo: "local", nombre: "Local", is_habilitado: true, is_predeterminado: true }];
        setMetodosGlobales(fallback);
        setMetodosAuth(fallback);
        if (LOGIN_SOLO_GOOGLE) setLoginMode("google");
      });
  }, []);

  const aplicarMetodosUsuario = (result) => {
    const metodos = Array.isArray(result?.metodos) ? result.metodos : [];
    setMetodosAuth(metodos.length ? metodos : metodosGlobales);
    setRequiere2faUsuario(!!result?.requiere_2fa);

    if (LOGIN_SOLO_GOOGLE) {
      if (metodos.some((m) => m.codigo === "google" && m.is_habilitado)) {
        setLoginMode("google");
      }
      return;
    }

    const predCodigo = result?.config?.metodo_predeterminado;
    const pred = predCodigo
      ? metodos.find((m) => m.codigo === predCodigo)
      : metodos.find((m) => m.is_predeterminado) || metodos[0];
    if (pred?.codigo) setLoginMode(pred.codigo);
    else if (metodos.length === 1) setLoginMode(metodos[0].codigo);
  };

  const cargarMetodosPorEmail = async (email, force = false) => {
    const trimmed = (email || "").trim().toLowerCase();
    if (!trimmed || (!force && trimmed === emailParaMetodos)) {
      return null;
    }
    setEmailParaMetodos(trimmed);
    setCargandoMetodosEmail(true);
    try {
      const result = await authUsuarioConfigApi.metodosPorEmail(trimmed);
      aplicarMetodosUsuario(result);
      return result;
    } catch {
      setMetodosAuth(metodosGlobales);
      setRequiere2faUsuario(false);
      return null;
    } finally {
      setCargandoMetodosEmail(false);
    }
  };

  useEffect(() => {
    if (sessionStorage.getItem(AUTH_ALTERNATE_ACCOUNT_KEY) === "1") {
      setAlternateAccountMode(true);
      return;
    }
    if (LOGIN_OCULTAR_EMAIL && LOGIN_EMAIL_FIJO) {
      cargarMetodosPorEmail(LOGIN_EMAIL_FIJO);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al montar con email fijo .env
  }, []);

  /** Si hay sesión guardada, entrar sin abrir Google (como Gmail). */
  useEffect(() => {
    if (!authInitialized || !getStoredRefreshToken() || isAuthenticated || user) return;
    if (sessionStorage.getItem(AUTH_ALTERNATE_ACCOUNT_KEY) === "1") return;

    let cancelled = false;
    const safetyTimer = setTimeout(() => {
      if (!cancelled) setAutoResuming(false);
    }, 15000);

    (async () => {
      setAutoResuming(true);
      try {
        await resumeSession();
        if (!cancelled) setIsInitialized(true);
      } catch {
        /* sin refresh válido: el usuario pulsa Continuar */
      } finally {
        if (!cancelled) setAutoResuming(false);
        clearTimeout(safetyTimer);
      }
    })();

    return () => {
      cancelled = true;
      clearTimeout(safetyTimer);
    };
  }, [resumeSession, isAuthenticated, authInitialized, user]);

  const handleOAuthLogin = async (proveedor, { skipMetodoCheck = false, alternateAccount = false } = {}) => {
    if (!skipMetodoCheck && !metodoHabilitado(proveedor)) {
      const emailHint = (LOGIN_EMAIL_FIJO || loginEmail || emailParaMetodos || "").trim();
      toastInfo(
        emailHint
          ? `La cuenta ${emailHint} no tiene permitido iniciar sesión con ${proveedor}. Actívelo en Usuarios → Configuración de acceso → Guardar.`
          : `Este método no está habilitado. Ingrese su correo primero o configúrelo en el panel de usuarios.`
      );
      return;
    }
    if (alternateAccount) {
      clear2faChallenge();
      sessionStorage.removeItem(AUTH_ALTERNATE_ACCOUNT_KEY);
    }
    setOauthLoading(proveedor);
    try {
      // Otra cuenta: sin login_hint para que Google muestre el selector de cuentas
      const hint = alternateAccount
        ? null
        : (
            LOGIN_EMAIL_FIJO ||
            loginEmail ||
            emailParaMetodos ||
            getLastSessionUser()?.email ||
            ""
          ).trim() || null;
      const { authorization_url } = await authProveedorApi.oauthRedirect(proveedor, hint);
      if (authorization_url) {
        window.location.assign(authorization_url);
        return;
      }
      toastInfo("No se recibió URL de Google. Revise la configuración OAuth del sistema.");
    } catch (e) {
      toastInfo(e?.userMessage || e?.response?.data?.message || "No se pudo iniciar sesión.");
    } finally {
      setOauthLoading(null);
    }
  };

  const metodoHabilitado = (codigo) => !!metodosAuth.find((x) => x.codigo === codigo)?.is_habilitado;

  /** Modo solo Google: siempre mostrar botón (correo .env opcional; no depender de metodos-login). */
  const showSoloGoogleButton = LOGIN_SOLO_GOOGLE;

  useEffect(() => {
    if (!isInitialized && user) { setIsInitialized(true); handleUserChange(); }
  }, [user]);

  useEffect(() => {
    if (isInitialized) handleUserChange();
  }, [user, perfil]);

  const enPaginaSignin = () => /\/session\/signin/.test(window.location.pathname || "");

  const handleUserChange = async () => {
    if (isProcessing.current) return;
    if (!user) {
      setFormToShow("login");
      setLoading(false);
      return;
    }
    const sinPerfilValido =
      perfil === false ||
      typeof user?.count === "undefined" ||
      !user.count ||
      user.count === 0;

    if (sinPerfilValido) {
      if (enPaginaSignin()) {
        toastInfo(intl.formatMessage({ id: "SEGURIDAD.USUARIOS.FALTA.PERFIL_ASIGNADO" }));
        setFormToShow("login");
        setLoading(false);
        return;
      }
      toastInfo(intl.formatMessage({ id: "SEGURIDAD.USUARIOS.FALTA.PERFIL_ASIGNADO" }));
      isProcessing.current = true;
      await logout();
      isProcessing.current = false;
      return;
    }
    if (user.count > 1) {
      isProcessing.current = true;
      try { await listarPerfiles(); setFormToShow("profile"); } finally { isProcessing.current = false; setLoading(false); }
      return;
    }
    if (user.count === 1) {
      setLoading(false);
      navigate("/dashboard/default");
    }
  };

  const handleQuickResume = async () => {
    if (!getStoredRefreshToken()) return false;
    isProcessing.current = true;
    try {
      setLoading(true);
      await resumeSession();
      setIsInitialized(true);
      return true;
    } catch (e) {
      toastInfo(e?.response?.data?.message || "Su sesión expiró. Inicie sesión de nuevo con Google.");
      return false;
    } finally {
      setLoading(false);
      isProcessing.current = false;
    }
  };

  /** Clic en tarjeta de cuenta: reanudar sesión o abrir Google/contraseña. */
  const handleContinueAs = async (lastUser) => {
    if (isProcessing.current) return;
    isProcessing.current = true;
    const email = (lastUser?.email || LOGIN_EMAIL_FIJO || loginEmail || "").trim().toLowerCase();
    if (!email) {
      toastInfo("No hay correo asociado a esta cuenta.");
      isProcessing.current = false;
      return;
    }

    try {
      setLoading(true);
      if (getStoredRefreshToken()) {
        const ok = await handleQuickResume();
        if (ok) return;
      }

      setLoginEmail(email);
      const result = await cargarMetodosPorEmail(email, true);
      const metodos = Array.isArray(result?.metodos) ? result.metodos : metodosAuth;
      const googleOk = metodos.some((m) => m.codigo === "google" && m.is_habilitado);
      const localOk = metodos.some((m) => m.codigo === "local" && m.is_habilitado);
      const msOk = metodos.some((m) => m.codigo === "microsoft" && m.is_habilitado);

      const preferGoogle =
        LOGIN_SOLO_GOOGLE || lastUser?.login_method === "google" || (!localOk && googleOk);

      if (preferGoogle && googleOk) {
        toastInfo("Su sesión expiró. Reconectando con Google…");
        await handleOAuthLogin("google", { skipMetodoCheck: true });
        return;
      }
      if (lastUser?.login_method === "microsoft" && msOk && !LOGIN_SOLO_GOOGLE) {
        toastInfo(`Conectando con Microsoft (${email})…`);
        await handleOAuthLogin("microsoft", { skipMetodoCheck: true });
        return;
      }
      if (localOk && !LOGIN_SOLO_GOOGLE) {
        setLoginMode("local");
        toastInfo("Ingrese su contraseña para continuar.");
        return;
      }
      if (googleOk) {
        toastInfo(`Conectando con Google (${email})…`);
        await handleOAuthLogin("google", { skipMetodoCheck: true });
        return;
      }

      toastInfo(
        `La cuenta ${email} no tiene métodos de acceso habilitados. Configure Google en Usuarios → Configuración de acceso.`
      );
    } finally {
      setLoading(false);
      isProcessing.current = false;
    }
  };

  const handleSwitchAccount = () => {
    clear2faChallenge();
    switchAccount();
    clearLastSessionUser();
    sessionStorage.setItem(AUTH_ALTERNATE_ACCOUNT_KEY, "1");
    setAlternateAccountMode(true);
    setEmailParaMetodos("");
    setLoginEmail("");
    setRequiere2faUsuario(false);
    setMetodosAuth(metodosGlobales);
    navigate("/session/signin", { replace: true });
    toastInfo("Seleccione otra cuenta de Google para continuar.");
  };

  const handleFormSubmit = async (values) => {
    isProcessing.current = true;
    try {
      const email = (loginEmail || values.email || "").trim();
      if (!email) {
        toastInfo("Ingrese su correo electrónico.");
        return;
      }
      setLoading(true); setEmail(email); setPassword(values.password);
      const result = await login(email, values.password, values.remember);
      if (result?.requires2faSetup) {
        navigate("/session/two-factor-setup", { replace: true });
        return;
      }
      if (result?.requires2fa) {
        navigate("/session/two-factor", { replace: true });
        return;
      }
      setIsInitialized(true);
    } catch (e) {
      setFormToShow("login");
    } finally {
      setLoading(false); isProcessing.current = false;
    }
  };

  async function listarPerfiles() {
    setLoading(true);
    try { const list = await obtener_perfiles({ id_usuario: user.id }); setListarDatosPerfiles(list); }
    finally { setLoading(false); }
  }

  async function listarRoles(id_perfil) {
    setLoading(true);
    try { const list = await obtener_roles({ id_perfil }); setListarDatosRoles(list); }
    finally { setLoading(false); }
  }

  const onChangePerfil = (e) => { setIdPerfils(e.target.value); listarRoles(e.target.value); };

  const onChangeRoles = async (e) => {
    isProcessing.current = true;
    try {
      setLoading(true); await validar_perfil(idPerfils, e.target.value); navigate("/dashboard/default");
    } catch (e) { /* noop */ } finally { setLoading(false); isProcessing.current = false; }
  };

  /* ── JSX ── */
  if (isAuthenticated && user?.count === 1) {
    return <Navigate to="/dashboard/default" replace />;
  }

  return (
    <StyledRoot>
      <LoginBackground />
      <StyledCard>
        <Grid container sx={{ minHeight: "100%", width: "100%" }}>

          {/* ── LEFT brand panel (visible solo en login) ── */}
          {formToShow === "login" && (
            <Grid size={{ md: 5, xs: 12 }} sx={{ display: { xs: "none", md: "flex" } }}>
              <BrandPanel>
                {/* Logo */}
                <LogoRing sx={{ position: "relative", zIndex: 1 }}>
                  {/* Fondo oscuro: versión blanca del logo oficial */}
                  <img src={`${import.meta.env.BASE_URL}assets/logos/elio-logo-oficial-blanco.png`} alt="Transportes Elio" />
                </LogoRing>

                {/* Brand name */}
                <Typography variant="h5" fontWeight={700}
                  sx={{
                    color: "#ffffff", fontFamily: ELIO.display, fontSize: "2.1rem", letterSpacing: "0.01em", lineHeight: 1.05, textTransform: "uppercase",
                    position: "relative", zIndex: 1,
                    "@keyframes fadeDown": {
                      from: { opacity: 0, transform: "translateY(-12px)" },
                      to:   { opacity: 1, transform: "translateY(0)" },
                    },
                    animation: "fadeDown 0.6s ease 0.2s both",
                  }}>
                  Transportes Elio
                </Typography>

                <Typography sx={{
                  color: "rgba(255,255,255,0.78)", fontFamily: ELIO.mono, fontSize: "0.72rem", fontWeight: 500,
                  letterSpacing: "0.14em", textTransform: "uppercase", mt: 0.8, mb: 0,
                  position: "relative", zIndex: 1,
                }}>
                  Panel Administrativo
                </Typography>

                <OrangeBar />

                {/* Features */}
                <Box sx={{ mt: 0.5, width: "100%" }}>
                  <FeatureItem icon={DevicesIcon}      text="Contenido del sitio web" delay="0.5s" />
                  <FeatureItem icon={TrendingUpIcon}   text="Mensajes y solicitudes" delay="0.65s" />
                  <FeatureItem icon={RocketLaunchIcon} text="Usuarios y permisos"    delay="0.80s" />
                </Box>

                {/* Version chip */}
                <Chip
                  label={`V. ${String(import.meta.env.VITE_APP_VERSION ?? "1.0").replace(/^v\.?\s*/i, "")}`}
                  size="small"
                  sx={{
                    mt: 3, bgcolor: "rgba(255,255,255,0.12)", color: "#ffffff",
                    fontFamily: ELIO.mono, fontWeight: 500, fontSize: "0.65rem",
                    border: "1px solid rgba(255,255,255,0.28)",
                    position: "relative", zIndex: 1,
                  }}
                />
              </BrandPanel>
            </Grid>
          )}

          {/* ── RIGHT form panel ── */}
          <Grid
            size={formToShow === "profile" ? { md: 12, xs: 12 } : { md: 7, xs: 12 }}
            sx={formToShow === "profile" ? { display: "flex", justifyContent: "center", alignItems: "center" } : undefined}
          >
            <FormPanel>

              {/* Mobile logo */}
              {formToShow === "login" && (
                <Box sx={{ display: { xs: "flex", md: "none" }, justifyContent: "center", mb: 3 }}>
                  <img src={appLogoUrl()} alt="Transportes Elio" style={{ width: 150, height: "auto" }} />
                </Box>
              )}

              {/* ── LOGIN FORM ── */}
              {formToShow === "login" && (
                <>
                  {/* Header */}
                  <SlideIn delay="0s" sx={{ mb: 0.5 }}>
                    <Typography variant="h4" fontWeight={700} sx={{ color: ELIO.ink, fontFamily: ELIO.display, fontSize: "2.4rem", lineHeight: 1, textTransform: "uppercase" }}>
                      Iniciar Sesión
                    </Typography>
                    {/* Orange underline */}
                    <Box sx={{
                      mt: 0.7, mb: 0.4,
                      height: "3px", width: "52px", borderRadius: "4px",
                      background: ELIO.green,
                      "@keyframes lineIn": { from: { width: 0 }, to: { width: "52px" } },
                      animation: "lineIn 0.6s cubic-bezier(0.16,1,0.3,1) 0.2s both",
                    }} />
                    <Typography variant="body2" sx={{ color: "#5d7183", mt: 0.5 }}>
                      {alternateAccountMode
                        ? "Elija otra cuenta de Google para ingresar al panel"
                        : LOGIN_OCULTAR_EMAIL
                          ? LOGIN_SOLO_GOOGLE
                            ? "Inicie sesión con su cuenta Google"
                            : "Métodos de acceso configurados para su cuenta"
                          : "Ingrese su correo para ver los métodos habilitados para su cuenta"}
                    </Typography>
                  </SlideIn>

                  <SlideIn delay="0.04s">
                    {autoResuming && (
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                        <CircularProgress size={20} sx={{ color: "#0062a0" }} />
                        <Typography variant="body2" color="text.secondary">
                          Restaurando su sesión…
                        </Typography>
                      </Box>
                    )}
                    {!alternateAccountMode && (
                      <QuickResumeLogin
                        onContinue={handleContinueAs}
                        onSwitchAccount={handleSwitchAccount}
                        loading={oauthLoading === "google"}
                      />
                    )}
                  </SlideIn>

                  {!LOGIN_OCULTAR_EMAIL && (
                    <SlideIn delay="0.08s" sx={{ mt: 2 }}>
                      <NeoField
                        fullWidth
                        size="medium"
                        type="email"
                        label="Correo electrónico"
                        variant="outlined"
                        value={loginEmail}
                        onChange={(e) => {
                          setLoginEmail(e.target.value);
                          if (!e.target.value.trim()) {
                            setEmailParaMetodos("");
                            setMetodosAuth(metodosGlobales);
                            setRequiere2faUsuario(false);
                          }
                        }}
                        onBlur={(e) => cargarMetodosPorEmail(e.target.value)}
                        sx={{ mb: 1 }}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <EmailOutlinedIcon sx={{ color: "#98a6b3", fontSize: 20 }} />
                            </InputAdornment>
                          ),
                        }}
                      />
                    </SlideIn>
                  )}

                  {requiere2faUsuario && !(LOGIN_SOLO_GOOGLE && LOGIN_OCULTAR_EMAIL) && (
                    <SlideIn delay="0.08s">
                      <Alert severity="info" sx={{ mt: 1, mb: 0.5 }}>
                        Su cuenta requiere verificación en dos pasos (código QR) al iniciar sesión.
                      </Alert>
                    </SlideIn>
                  )}

                  {!LOGIN_OCULTAR_EMAIL && !emailParaMetodos && (
                    <Typography variant="caption" sx={{ color: "#98a6b3", display: "block", mb: 1 }}>
                      Escriba su correo y salga del campo para ver sus métodos de acceso.
                    </Typography>
                  )}

                  {emailParaMetodos && metodosAuth.length === 0 && !cargandoMetodosEmail && (
                    <Alert severity="warning" sx={{ mt: 1, mb: 1 }}>
                      No hay métodos de acceso disponibles para este usuario. Revise la configuración del usuario
                      y que el método esté habilitado en Configuración → Acceso Google (sistema).
                    </Alert>
                  )}

                  {/* Solo Google: una sola opción (tarjeta Continuar arriba); sin contraseña ni selector extra */}
                  {!LOGIN_SOLO_GOOGLE && (
                  <SlideIn
                    delay="0.1s"
                    sx={{
                      mt: 1.5,
                      mb: 0.5,
                      display: LOGIN_OCULTAR_EMAIL || emailParaMetodos ? "block" : "none",
                    }}
                  >
                    {cargandoMetodosEmail && (
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                        <CircularProgress size={16} />
                        <Typography variant="caption" color="text.secondary">Cargando métodos…</Typography>
                      </Box>
                    )}
                    {metodoHabilitado("local") && !LOGIN_SOLO_GOOGLE && (
                      <MethodCard selected={loginMode === "local"} onClick={() => setLoginMode("local")}>
                        <Box sx={{
                          width: 36, height: 36, borderRadius: "10px",
                          bgcolor: loginMode === "local" ? "rgba(0,98,160,0.12)" : "#eceef0",
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          <LockOutlinedIcon sx={{ color: loginMode === "local" ? "#0062a0" : "#5d7183", fontSize: 18 }} />
                        </Box>
                        <Box>
                          <Typography variant="subtitle2" fontWeight={700}
                            sx={{ color: loginMode === "local" ? "#0062a0" : "#0d2c47", lineHeight: 1.2 }}>
                            Autenticación local
                          </Typography>
                          <Typography variant="caption" sx={{ color: "#98a6b3" }}>
                            Correo y contraseña (JWT)
                          </Typography>
                        </Box>
                      </MethodCard>
                    )}
                    {metodoHabilitado("microsoft") && !LOGIN_SOLO_GOOGLE && (
                      <MethodCard selected={loginMode === "microsoft"} onClick={() => handleOAuthLogin("microsoft")}
                        sx={{ opacity: oauthLoading === "microsoft" ? 0.7 : 1, cursor: oauthLoading ? "wait" : "pointer" }}>
                        <MicrosoftIcon sx={{ color: "#0078d4", fontSize: 22 }} />
                        <Box flex={1}>
                          <Typography variant="subtitle2" fontWeight={700}>Microsoft</Typography>
                          <Typography variant="caption" sx={{ color: "#98a6b3" }}>Cuenta corporativa</Typography>
                        </Box>
                        {oauthLoading === "microsoft" && <CircularProgress size={18} />}
                      </MethodCard>
                    )}
                    {metodoHabilitado("google") && (
                      <MethodCard selected={loginMode === "google"} onClick={() => handleOAuthLogin("google")}
                        sx={{ opacity: oauthLoading === "google" ? 0.7 : 1, cursor: oauthLoading ? "wait" : "pointer" }}>
                        <GoogleIcon sx={{ color: "#ea4335", fontSize: 22 }} />
                        <Box flex={1}>
                          <Typography variant="subtitle2" fontWeight={700}>Google</Typography>
                          <Typography variant="caption" sx={{ color: "#98a6b3" }}>Cuenta Google (OAuth 2.0)</Typography>
                        </Box>
                        {oauthLoading === "google" && <CircularProgress size={18} />}
                      </MethodCard>
                    )}
                  </SlideIn>
                  )}

                  {showSoloGoogleButton && (
                    <SlideIn delay="0.12s" sx={{ mt: 1 }}>
                      {!metodoHabilitado("google") && !cargandoMetodosEmail && (
                        <Alert severity="warning" sx={{ mb: 1.5, borderRadius: 2 }}>
                          Google no aparece habilitado en el servidor. Puede intentar igual; si falla,
                          active Google en Configuración → Acceso Google.
                        </Alert>
                      )}
                      <OrangeButton
                        fullWidth
                        variant="contained"
                        startIcon={<GoogleIcon />}
                        loading={oauthLoading === "google"}
                        onClick={() =>
                          handleOAuthLogin("google", {
                            skipMetodoCheck: true,
                            alternateAccount: alternateAccountMode,
                          })
                        }
                      >
                        {alternateAccountMode ? "Elegir cuenta de Google" : "Continuar con Google"}
                      </OrangeButton>
                      {!alternateAccountMode ? (
                        <Button
                          fullWidth
                          variant="text"
                          sx={{
                            mt: 1.5,
                            textTransform: "none",
                            color: "#5d7183",
                            fontWeight: 600,
                            "&:hover": { color: "#0062a0", bgcolor: "rgba(0,98,160,0.06)" },
                          }}
                          onClick={handleSwitchAccount}
                        >
                          Acceder con otra cuenta
                        </Button>
                      ) : (
                        <Button
                          fullWidth
                          variant="text"
                          sx={{
                            mt: 1.5,
                            textTransform: "none",
                            color: "#5d7183",
                            fontWeight: 600,
                          }}
                          onClick={() => {
                            sessionStorage.removeItem(AUTH_ALTERNATE_ACCOUNT_KEY);
                            setAlternateAccountMode(false);
                            setRequiere2faUsuario(false);
                          }}
                        >
                          Volver
                        </Button>
                      )}
                    </SlideIn>
                  )}

                  {/* Local form (oculto en modo solo Google) */}
                  {!LOGIN_SOLO_GOOGLE && loginMode === "local" && metodoHabilitado("local") && (
                    <Formik onSubmit={handleFormSubmit} initialValues={initialValues} validationSchema={validationSchema}>
                      {({ values, errors, touched, isSubmitting, handleChange, handleBlur, handleSubmit }) => (
                        <form onSubmit={handleSubmit}>
                          <SlideIn delay="0.18s">
                            <NeoField
                              fullWidth size="medium" name="password"
                              type={showPassword ? "text" : "password"}
                              label="Contraseña" variant="outlined"
                              onBlur={handleBlur} value={values.password} onChange={handleChange}
                              helperText={touched.password && errors.password}
                              error={Boolean(errors.password && touched.password)}
                              sx={{ mb: 1.5 }}
                              InputProps={{
                                startAdornment: (
                                  <InputAdornment position="start">
                                    <LockOutlinedIcon sx={{ color: "#98a6b3", fontSize: 20 }} />
                                  </InputAdornment>
                                ),
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                                      {showPassword
                                        ? <VisibilityOffIcon sx={{ color: "#98a6b3", fontSize: 20 }} />
                                        : <VisibilityIcon    sx={{ color: "#98a6b3", fontSize: 20 }} />}
                                    </IconButton>
                                  </InputAdornment>
                                ),
                              }}
                            />
                          </SlideIn>

                          <SlideIn delay="0.30s">
                            <Box sx={{ display: "flex", alignItems: "center", mb: 2.5 }}>
                              <Checkbox
                                size="small" name="remember" onChange={handleChange} checked={values.remember}
                                sx={{ padding: 0, mr: 1, color: "#c3ccd5", "&.Mui-checked": { color: "#0062a0" } }}
                              />
                              <Typography variant="body2" sx={{ color: "#5d7183" }}>Recordarme</Typography>
                            </Box>
                          </SlideIn>

                          <SlideIn delay="0.36s">
                            <OrangeButton
                              fullWidth type="submit" variant="contained"
                              loading={isSubmitting} startIcon={<LoginIcon />}
                            >
                              Ingresar
                            </OrangeButton>
                          </SlideIn>
                        </form>
                      )}
                    </Formik>
                  )}

                  {/* SSL badge */}
                  <SlideIn delay="0.44s">
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.8, mt: 2.5 }}>
                      <HttpsOutlinedIcon sx={{ fontSize: 14, color: "#98a6b3" }} />
                      <Typography variant="caption" sx={{ color: "#98a6b3", fontWeight: 600 }}>
                        Conexión protegida con cifrado SSL
                      </Typography>
                    </Box>
                  </SlideIn>
                </>
              )}

              {/* ── PROFILE SELECTOR ── */}
              {formToShow === "profile" && (
                <Box sx={{ maxWidth: 420, mx: "auto", width: "100%" }}>
                  <SlideIn delay="0s">
                    <Typography variant="h4" fontWeight={700} sx={{ color: ELIO.ink, fontFamily: ELIO.display, fontSize: "2.2rem", lineHeight: 1, textTransform: "uppercase", mb: 0.5 }}>
                      Seleccionar Perfil
                    </Typography>
                    <Box sx={{
                      height: 3, width: 52, borderRadius: 4, mb: 1,
                      background: ELIO.green,
                    }} />
                    <Typography variant="body2" sx={{ color: "#5d7183", mb: 2.5 }}>
                      Elige el perfil y rol para ingresar
                    </Typography>
                  </SlideIn>

                  <SlideIn delay="0.1s">
                    <Box sx={{
                      p: 2, borderRadius: "16px",
                      background: "linear-gradient(135deg, #f6f7f8, #fff)",
                      border: "1.5px solid #d8dde2", mb: 2.5,
                    }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2.5 }}>
                        <Avatar sx={{ bgcolor: "#0d2c47", width: 48, height: 48 }}>
                          <PersonOutlineIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle1" fontWeight={700}>{user?.name || "Usuario"}</Typography>
                          <Typography variant="body2" sx={{ color: "#5d7183" }}>Múltiples perfiles disponibles</Typography>
                        </Box>
                      </Box>

                      <Formik initialValues={initialValues} validationSchema={validationSchema}>
                        {() => (
                          <form>
                            <NeoField
                              fullWidth size="medium" name="perfil" variant="outlined"
                              onChange={onChangePerfil} select label="Seleccionar Perfil"
                              value={idPerfils} sx={{ mb: 2.5 }}
                              InputProps={{
                                startAdornment: (
                                  <InputAdornment position="start">
                                    <BadgeOutlinedIcon sx={{ color: "#98a6b3", fontSize: 20 }} />
                                  </InputAdornment>
                                ),
                              }}
                            >
                              {listarDatosPerfiles.map((opt) => (
                                <MenuItem key={opt.id_perfil} value={opt.id_perfil}>{opt.nombre}</MenuItem>
                              ))}
                            </NeoField>

                            <NeoField
                              fullWidth size="medium" name="roles" variant="outlined"
                              onChange={onChangeRoles} select label="Seleccionar Rol"
                              InputProps={{
                                startAdornment: (
                                  <InputAdornment position="start">
                                    <SecurityIcon sx={{ color: "#98a6b3", fontSize: 20 }} />
                                  </InputAdornment>
                                ),
                              }}
                            >
                              {listarDatosRoles.map((opt) => (
                                <MenuItem key={opt.id_roles} value={opt.id_roles}>{opt.nombre}</MenuItem>
                              ))}
                            </NeoField>
                          </form>
                        )}
                      </Formik>
                    </Box>
                  </SlideIn>

                  <SlideIn delay="0.2s">
                    <Box sx={{ textAlign: "center" }}>
                      <Typography variant="caption" sx={{ color: "#98a6b3" }}>
                        Selecciona un rol para continuar automáticamente
                      </Typography>
                      <Box sx={{ mt: 0.5 }}>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: "#0062a0" }}>
                          Versión {import.meta.env.VITE_APP_VERSION ?? "—"}
                        </Typography>
                      </Box>
                    </Box>
                  </SlideIn>
                </Box>
              )}

            </FormPanel>
          </Grid>
        </Grid>
      </StyledCard>
    </StyledRoot>
  );
};

export default injectIntl(WithLoandingPanel(JwtLogin, { initialLoading: false }));
