import { appLogoUrl } from "app/utils/appLogoUrl";

/** Marca del sidebar: logo de Transportes Elio. */
export default function MatxLogo({ className }) {
  return (
    <img
      className={className}
      src={appLogoUrl()}
      alt="Transportes Elio"
      height={42}
      style={{ display: "block", width: "auto", maxWidth: 84, height: 42, objectFit: "contain" }}
    />
  );
}
