import { useCallback, useEffect, useMemo, useState } from "react";
import { Modal, Table, Input, Tag, Space, Typography, Select, Radio, message } from "antd";
import { listarPaginado } from "../../../api/producto.api";
import { listar as listarCategorias } from "../../../api/producto_categoria.api";
import { listarArbol } from "../../../api/web_promo_bloque.api";
import { authJWTConfig } from "app/authJWTConfig";

const { Text } = Typography;
const CMS_MODAL_Z = 1700;

const imgThumb = (path) => {
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("//")) return path;
  const base = `${(authJWTConfig.domain || "").replace(/\/$/, "")}/`;
  return base + path.replace(/^\//, "");
};

function parseFiltroCategoria(value) {
  if (!value) return {};
  if (value === "cat:none") return { id_producto_categoria: "none" };
  if (value.startsWith("cat:")) {
    return { id_producto_categoria: value.slice(4) };
  }
  if (value.startsWith("promo-item:")) {
    return { id_promo_item: value.slice(11) };
  }
  if (value.startsWith("promo-bloque:")) {
    return { id_promo_bloque: value.slice(13) };
  }
  return {};
}

/**
 * Modal Ant Design: tabla paginada + búsqueda + filtro de categorías + multiselección.
 */
export default function PromoProductosPickerModal({
  open,
  onClose,
  onConfirm,
  selectedIds = [],
  selectedProducts = [],
  confirmLoading = false,
  portadaProductId = null,
  requirePortada = false,
  showPortada = true,
}) {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [perPage] = useState(10);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState(undefined);
  const [categoriaOptions, setCategoriaOptions] = useState([]);
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [selectedMap, setSelectedMap] = useState({});
  const [portadaId, setPortadaId] = useState(null);

  useEffect(() => {
    if (!open) return;
    const ids = (selectedIds || []).map((id) => Number(id)).filter(Boolean);
    setSelectedKeys(ids);
    const map = {};
    (selectedProducts || []).forEach((p) => {
      if (p?.id_producto) map[p.id_producto] = p;
    });
    setSelectedMap(map);
    const initialPortada = Number(portadaProductId) || null;
    setPortadaId(initialPortada && ids.includes(initialPortada) ? initialPortada : null);
    setPage(1);
    setSearch("");
    setSearchInput("");
    setCategoriaFiltro(undefined);
  }, [open, selectedIds, selectedProducts, portadaProductId]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    (async () => {
      try {
        const [cats, arbol] = await Promise.all([
          listarCategorias().catch(() => []),
          listarArbol().catch(() => []),
        ]);
        if (cancelled) return;

        const catalogoOpts = (Array.isArray(cats) ? cats : [])
          .filter((c) => c?.Activo !== "N")
          .map((c) => ({
            value: `cat:${c.id_producto_categoria}`,
            label: c.nombre || `Categoría #${c.id_producto_categoria}`,
          }));

        const bloqueOpts = [];
        (Array.isArray(arbol) ? arbol : []).forEach((bloque) => {
          const bloqueNombre = bloque.subtitulo_seccion || bloque.titulo_seccion || `Bloque #${bloque.id_promo_bloque}`;
          bloqueOpts.push({
            value: `promo-bloque:${bloque.id_promo_bloque}`,
            label: bloqueNombre,
          });
          (bloque.items || []).forEach((item) => {
            bloqueOpts.push({
              value: `promo-item:${item.id_promo_item}`,
              label: `${bloqueNombre} › ${item.nombre || "Submódulo"}`,
            });
          });
        });

        const groups = [
          {
            label: "Catálogo",
            options: [
              { value: "cat:none", label: "Sin categoría" },
              ...catalogoOpts,
            ],
          },
        ];
        if (bloqueOpts.length > 0) {
          groups.push({ label: "Bloques / submódulos", options: bloqueOpts });
        }
        setCategoriaOptions(groups);
      } catch {
        if (!cancelled) setCategoriaOptions([]);
      }
    })();

    return () => { cancelled = true; };
  }, [open]);

  const cargar = useCallback(async (p = 1, q = search, filtroCat = categoriaFiltro) => {
    setLoading(true);
    try {
      const res = await listarPaginado({
        page: p,
        per_page: perPage,
        nombre: q || undefined,
        Activo: "S",
        ...parseFiltroCategoria(filtroCat),
      });
      setRows(res?.data ?? []);
      setTotal(res?.total ?? 0);
      setPage(res?.page ?? p);
    } catch {
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [perPage, search, categoriaFiltro]);

  useEffect(() => {
    if (open) cargar(1, search, categoriaFiltro);
  }, [open, search, categoriaFiltro, cargar]);

  const mergeSelection = (keys, currentRows) => {
    setSelectedKeys(keys);
    setSelectedMap((prev) => {
      const next = { ...prev };
      currentRows.forEach((row) => {
        const id = row.id_producto;
        if (keys.includes(id)) next[id] = row;
        else delete next[id];
      });
      return next;
    });
    setPortadaId((prev) => (prev && keys.includes(prev) ? prev : null));
  };

  const rowSelection = useMemo(() => ({
    selectedRowKeys: selectedKeys,
    preserveSelectedRowKeys: true,
    onChange: (keys, currentRows) => mergeSelection(keys, currentRows),
    onSelect: (record, selected) => {
      const id = record.id_producto;
      setSelectedKeys((prev) => {
        const set = new Set(prev);
        if (selected) set.add(id);
        else set.delete(id);
        return [...set];
      });
      setSelectedMap((prev) => {
        const next = { ...prev };
        if (selected) next[id] = record;
        else delete next[id];
        return next;
      });
    },
    onSelectAll: (selected, _selectedRows, changeRows) => {
      setSelectedKeys((prev) => {
        const set = new Set(prev);
        changeRows.forEach((r) => {
          if (selected) set.add(r.id_producto);
          else set.delete(r.id_producto);
        });
        return [...set];
      });
      setSelectedMap((prev) => {
        const next = { ...prev };
        changeRows.forEach((r) => {
          if (selected) next[r.id_producto] = r;
          else delete next[r.id_producto];
        });
        return next;
      });
    },
  }), [selectedKeys]);

  const columns = [
    {
      title: "Portada",
      key: "portada",
      width: 88,
      align: "center",
      render: (_, row) => {
        const id = Number(row.id_producto);
        const isSelected = selectedKeys.includes(id);
        return (
          <Radio
            checked={portadaId === id}
            disabled={!isSelected}
            onClick={(e) => {
              e.stopPropagation();
              if (!isSelected) return;
              // Clic en el ya marcado → desmarcar y volver a portada por defecto
              setPortadaId((prev) => (prev === id ? null : id));
            }}
            onChange={() => {}}
            title={isSelected
              ? (portadaId === id ? "Clic para quitar Portada (vuelve imagen por defecto)" : "Usar imagen de este producto en la tarjeta")
              : "Marca el producto primero"}
          />
        );
      },
    },
    {
      title: "ID",
      dataIndex: "id_producto",
      width: 64,
      render: (v) => <Text type="secondary">#{v}</Text>,
    },
    {
      title: "Producto",
      dataIndex: "nombre",
      ellipsis: true,
      render: (nombre, row) => (
        <Space size={8}>
          {row.url_imagen ? (
            <img
              src={imgThumb(row.url_imagen)}
              alt=""
              style={{ width: 36, height: 36, objectFit: "cover", borderRadius: 4, background: "#f1f5f9" }}
            />
          ) : null}
          <span>{nombre}</span>
        </Space>
      ),
    },
    {
      title: "Categoría / bloque",
      key: "jerarquias",
      width: 240,
      render: (_, row) => {
        const jerarquias = [];
        const categoria = [row.nombre_categoria, row.nombre_subcategoria]
          .filter(Boolean)
          .join(" › ");
        if (categoria) {
          jerarquias.push({ key: "catalogo", tipo: "Catálogo", texto: categoria });
        }
        (row.promo_asignaciones || []).forEach((asignacion, index) => {
          const texto = [asignacion.bloque, asignacion.submodulo]
            .filter(Boolean)
            .join(" › ");
          if (texto) {
            jerarquias.push({
              key: `promo-${asignacion.id_promo_bloque}-${asignacion.id_promo_item || index}`,
              tipo: "Bloque",
              texto,
            });
          }
        });

        if (jerarquias.length === 0) return "—";

        return (
          <Space direction="vertical" size={2} style={{ width: "100%" }}>
            {jerarquias.map((item) => (
              <div
                key={item.key}
                title={`${item.tipo}: ${item.texto}`}
                style={{
                  fontSize: 11,
                  lineHeight: 1.35,
                  whiteSpace: "normal",
                  wordBreak: "break-word",
                }}
              >
                <Text type="secondary" style={{ fontSize: 10 }}>{item.tipo}: </Text>
                <Text style={{ fontSize: 11 }}>{item.texto}</Text>
              </div>
            ))}
          </Space>
        );
      },
    },
    {
      title: "% Desc.",
      dataIndex: "descuento_porcentaje",
      width: 80,
      align: "center",
      render: (v) => {
        const n = Number(v);
        if (!Number.isFinite(n) || n <= 0) return <Text type="secondary">—</Text>;
        return <Tag color="red">{String(n).replace(/\.0+$/, "")}%</Tag>;
      },
    },
    {
      title: "Precio",
      dataIndex: "precio",
      width: 90,
      align: "right",
      render: (v) => `S/ ${Number(v || 0).toFixed(2)}`,
    },
    {
      title: "Stock",
      dataIndex: "stock",
      width: 70,
      align: "center",
      render: (v) => v ?? "—",
    },
  ];

  const handleOk = () => {
    if (requirePortada && selectedKeys.length > 0 && !portadaId) {
      message.warning("Selecciona qué producto se mostrará en la portada (columna Portada).");
      return;
    }
    const products = selectedKeys
      .map((id) => selectedMap[id])
      .filter(Boolean);

    onConfirm?.(selectedKeys, products, portadaId);
  };

  return (
    <Modal
      title="Seleccionar productos del catálogo"
      open={open}
      onCancel={onClose}
      onOk={handleOk}
      okText={`Confirmar (${selectedKeys.length})`}
      cancelText="Cancelar"
      width={960}
      confirmLoading={confirmLoading}
      destroyOnHidden
      zIndex={CMS_MODAL_Z}
      styles={{ body: { paddingTop: 12 } }}
    >
      <Input.Search
        allowClear
        placeholder="Buscar por nombre, descripción o código…"
        value={searchInput}
        onChange={(e) => setSearchInput(e.target.value)}
        onSearch={(v) => setSearch(v.trim())}
        enterButton="Buscar"
        style={{ marginBottom: 12 }}
      />

      {showPortada && requirePortada && (
        <Text type="secondary" style={{ display: "block", fontSize: 12, marginBottom: 10 }}>
          Marca un producto en la columna <strong>Portada</strong> para usar su imagen (y precio si corresponde).
        </Text>
      )}
      {showPortada && !requirePortada && (
        <Text type="secondary" style={{ display: "block", fontSize: 12, marginBottom: 10 }}>
          Opcional: marca <strong>Portada</strong> en un producto para usar su imagen en la tarjeta. Clic de nuevo en el mismo radio para quitarla y volver a la imagen por defecto.
        </Text>
      )}

      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "flex-start",
          marginBottom: 10,
          flexWrap: "wrap",
        }}
      >
        <Space wrap size={[4, 4]} style={{ flex: 1, minHeight: 24, minWidth: 200 }}>
          {selectedKeys.length === 0 ? (
            <Text type="secondary" style={{ fontSize: 12 }}>Ningún producto seleccionado</Text>
          ) : (
            selectedKeys.map((id) => (
              <Tag
                key={id}
                closable
                onClose={(e) => {
                  e.preventDefault();
                  mergeSelection(selectedKeys.filter((k) => k !== id), []);
                  setSelectedMap((prev) => {
                    const next = { ...prev };
                    delete next[id];
                    return next;
                  });
                }}
              >
                #{id} {selectedMap[id]?.nombre ? `· ${selectedMap[id].nombre}` : ""}
              </Tag>
            ))
          )}
        </Space>

        <Select
          allowClear
          showSearch
          placeholder="Filtrar por categoría…"
          value={categoriaFiltro}
          onChange={(v) => setCategoriaFiltro(v || undefined)}
          options={categoriaOptions}
          optionFilterProp="label"
          style={{ width: 280, minWidth: 220 }}
          popupMatchSelectWidth={320}
        />
      </div>

      <Table
        size="small"
        rowKey="id_producto"
        loading={loading}
        columns={showPortada ? columns : columns.filter(column => column.key !== "portada")}
        dataSource={rows}
        rowSelection={rowSelection}
        pagination={{
          current: page,
          pageSize: perPage,
          total,
          showSizeChanger: false,
          showTotal: (t) => `${t} productos`,
          onChange: (p) => cargar(p, search, categoriaFiltro),
        }}
        scroll={{ y: 360 }}
      />
    </Modal>
  );
}
