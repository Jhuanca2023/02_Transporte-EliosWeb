import { useOutlet } from "react-router-dom";
import { useCmsContentPush } from "app/contexts/CmsContentPushContext";
import "./tabbedOutlet.scss";

/**
 * Renderiza la ruta activa. La navegación del admin vive en el menú lateral.
 */
export default function TabbedOutlet() {
  const outlet = useOutlet();
  const { contentOffset } = useCmsContentPush();

  return (
    <div
      className="tabbed-outlet-root"
      style={{
        marginLeft: contentOffset,
        transition: "margin-left 300ms cubic-bezier(0.4, 0, 0.2, 1)",
      }}
    >
      <div className="tabbed-outlet-panel">{outlet}</div>
    </div>
  );
}
