import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Dropdown, Modal, Tag, Tooltip } from "antd";
import HistoryIcon from "@mui/icons-material/History";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import CloseIcon from "@mui/icons-material/Close";
import DeleteSweepOutlinedIcon from "@mui/icons-material/DeleteSweepOutlined";
import useAuth from "app/hooks/useAuth";
import useTabs from "app/contexts/TabsContext";
import {
  eliminarHistorialSessiones,
  listarHistorialSessiones,
  registrarHistorialSessiones,
} from "app/api/menuHistorialSessiones.api";
import {
  MENU_HISTORIAL_MAX,
  bumpHistorialLocal,
  isExcludedMenuPath,
  normalizeMenuPath,
  rankHistorial,
  readHistorialLocal,
  removeHistorialLocal,
  writeHistorialLocal,
} from "app/utils/menuHistorialSessiones";

const CLEAR_ALL_KEY = "__clear_all__";
import "./menuHistorialChips.scss";

/**
 * Botón "HISTORIAL" con desplegable de los menús más visitados por usuario.
 * Persiste en API (tabla menu_historial_sessiones) + cache localStorage
 * con prefijo menu_historial_sessiones_{idUsuario}.
 */
export default function MenuHistorialChips() {
  const { user, isAuthenticated } = useAuth();
  const { activeKey, tabs, openTab } = useTabs();
  const userId = user?.id;
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const lastRegistered = useRef({ path: "", at: 0 });

  const activeTitle = useMemo(() => {
    const t = tabs.find((x) => x.key === activeKey);
    return t?.title || "";
  }, [tabs, activeKey]);

  useEffect(() => {
    if (!isAuthenticated || !userId) {
      setItems([]);
      return;
    }
    setItems(rankHistorial(readHistorialLocal(userId)));
    let cancelled = false;
    listarHistorialSessiones(MENU_HISTORIAL_MAX)
      .then((rows) => {
        if (cancelled) return;
        const ranked = rankHistorial(rows, MENU_HISTORIAL_MAX);
        writeHistorialLocal(userId, ranked);
        setItems(ranked);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, userId]);

  useEffect(() => {
    if (!isAuthenticated || !userId || !activeKey) return;
    const path = normalizeMenuPath(activeKey);
    if (!path || isExcludedMenuPath(path)) return;

    const now = Date.now();
    // Evita spam al cambiar pestañas muy rápido (misma ruta en < 8s)
    if (
      lastRegistered.current.path === path &&
      now - lastRegistered.current.at < 8000
    ) {
      return;
    }
    lastRegistered.current = { path, at: now };

    const localTop = bumpHistorialLocal(userId, {
      path,
      titulo: activeTitle,
    });
    setItems(localTop);

    registrarHistorialSessiones({
      path,
      titulo: activeTitle || undefined,
    })
      .then((rows) => {
        if (!Array.isArray(rows)) return;
        const ranked = rankHistorial(rows, MENU_HISTORIAL_MAX);
        writeHistorialLocal(userId, ranked);
        setItems(ranked);
      })
      .catch(() => {});
  }, [activeKey, activeTitle, isAuthenticated, userId]);

  const onChipClick = useCallback(
    (item) => {
      if (!item?.path) return;
      openTab(item.path, item.titulo);
    },
    [openTab]
  );

  /** Borra una ruta (o todo si `path` es vacío): primero en pantalla y cache, luego en la API. */
  const eliminar = useCallback(
    (path) => {
      if (!userId) return;
      setItems(removeHistorialLocal(userId, path));
      eliminarHistorialSessiones(path)
        .then((rows) => {
          if (!Array.isArray(rows)) return;
          const ranked = rankHistorial(rows, MENU_HISTORIAL_MAX);
          writeHistorialLocal(userId, ranked);
          setItems(ranked);
        })
        .catch(() => {});
    },
    [userId]
  );

  const confirmarBorrarTodo = useCallback(() => {
    setOpen(false);
    Modal.confirm({
      title: "Borrar historial",
      content: "Se eliminarán todos los menús de tu historial. ¿Deseas continuar?",
      okText: "Sí, borrar",
      okButtonProps: { danger: true },
      cancelText: "Cancelar",
      onOk: () => eliminar(null),
    });
  }, [eliminar]);

  const visible = items.filter(
    (i) => normalizeMenuPath(i.path) !== normalizeMenuPath(activeKey)
  );

  const menu = useMemo(
    () => ({
      items: [
        ...visible.slice(0, MENU_HISTORIAL_MAX).map((item) => ({
          key: item.path,
          label: (
            <span className="menu-historial-chips__item">
              <span className="menu-historial-chips__item-title">
                {item.titulo || item.path}
              </span>
              <span className="menu-historial-chips__item-count">
                {item.visitas || 0}
              </span>
              <Tooltip title="Quitar del historial">
                <span
                  role="button"
                  aria-label={`Quitar ${item.titulo || item.path} del historial`}
                  className="menu-historial-chips__item-remove"
                  onClick={(e) => {
                    e.stopPropagation();
                    eliminar(item.path);
                  }}
                >
                  <CloseIcon />
                </span>
              </Tooltip>
            </span>
          ),
        })),
        { type: "divider" },
        {
          key: CLEAR_ALL_KEY,
          danger: true,
          label: (
            <span className="menu-historial-chips__clear">
              <DeleteSweepOutlinedIcon />
              Borrar todo el historial
            </span>
          ),
        },
      ],
      onClick: ({ key }) => {
        if (key === CLEAR_ALL_KEY) {
          confirmarBorrarTodo();
          return;
        }
        setOpen(false);
        onChipClick(visible.find((i) => i.path === key));
      },
    }),
    [visible, onChipClick, eliminar, confirmarBorrarTodo]
  );

  if (!isAuthenticated || visible.length === 0) return null;

  return (
    <div className="menu-historial-chips" aria-label="Menús frecuentes">
      <Dropdown
        menu={menu}
        open={open}
        onOpenChange={setOpen}
        trigger={["click"]}
        placement="bottomRight"
        overlayClassName="menu-historial-chips__dropdown"
      >
        <Tag className="menu-historial-chips__tag">
          <HistoryIcon className="menu-historial-chips__icon" />
          HISTORIAL
          <KeyboardArrowDownIcon className="menu-historial-chips__icon" />
        </Tag>
      </Dropdown>
    </div>
  );
}
