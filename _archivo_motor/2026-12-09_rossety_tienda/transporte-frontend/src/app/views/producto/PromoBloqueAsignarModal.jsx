import React, { useEffect, useMemo, useState } from "react";
import { Modal, Collapse, Radio, Empty, Tag, Typography, Space, Spin, Button } from "antd";
import { listarArbol } from "../../api/web_promo_bloque.api";

const { Text, Title } = Typography;
const CMS_MODAL_Z = 1700;

/**
 * Modal Ant Design: selecciona un submódulo (tarjeta) dentro de un bloque de ofertas.
 */
export default function PromoBloqueAsignarModal({
  open,
  onClose,
  onConfirm,
  selectedItemId = null,
  confirmLoading = false,
}) {
  const [loading, setLoading] = useState(false);
  const [bloques, setBloques] = useState([]);
  const [picked, setPicked] = useState(null);
  const [openKeys, setOpenKeys] = useState([]);

  useEffect(() => {
    if (!open) return;
    const selected = selectedItemId ? Number(selectedItemId) : null;
    setPicked(selected);
    setOpenKeys([]);
    setLoading(true);
    listarArbol()
      .then((rows) => {
        const list = Array.isArray(rows) ? rows : [];
        setBloques(list);
        // Solo abrir el bloque que ya tiene el submódulo asignado (si existe)
        if (selected) {
          const host = list.find((b) =>
            (b.items || []).some((it) => Number(it.id_promo_item) === selected)
          );
          setOpenKeys(host ? [String(host.id_promo_bloque)] : []);
        } else {
          setOpenKeys([]);
        }
      })
      .catch(() => {
        setBloques([]);
        setOpenKeys([]);
      })
      .finally(() => setLoading(false));
  }, [open, selectedItemId]);

  const pickedMeta = useMemo(() => {
    for (const b of bloques) {
      const it = (b.items || []).find((x) => Number(x.id_promo_item) === Number(picked));
      if (it) {
        return {
          id_promo_item: it.id_promo_item,
          id_promo_bloque: b.id_promo_bloque,
          item_nombre: it.nombre,
          bloque_titulo: b.subtitulo_seccion || b.titulo_seccion,
          home_section: it.home_section || "tienda",
        };
      }
    }
    return null;
  }, [bloques, picked]);

  const collapseItems = bloques.map((b) => ({
    key: String(b.id_promo_bloque),
    label: (
      <Space size={8} wrap>
        <Text strong>{b.subtitulo_seccion || b.titulo_seccion || `Bloque #${b.id_promo_bloque}`}</Text>
        <Tag color="default">{b.items_count || 0} grupo(s)</Tag>
      </Space>
    ),
    children: (b.items || []).length === 0 ? (
      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Esta promoción no tiene grupos" />
    ) : (
      <Radio.Group
        style={{ width: "100%", display: "flex", flexDirection: "column", gap: 8 }}
        value={picked}
        onChange={(e) => setPicked(e.target.value)}
      >
        {(b.items || []).map((it) => (
          <Radio
            key={it.id_promo_item}
            value={Number(it.id_promo_item)}
            style={{
              border: "1px solid #e2e8f0",
              borderRadius: 8,
              padding: "10px 12px",
              margin: 0,
              background: Number(picked) === Number(it.id_promo_item) ? "#fff5f5" : "#fff",
            }}
          >
            <Space orientation="vertical" size={0}>
              <Text strong style={{ fontSize: 13 }}>
                {it.nombre || "Sin nombre"}
              </Text>
              <Text type="secondary" style={{ fontSize: 11 }}>
                {"Destino: " + (it.home_section === "propia" ? "Inicio · " + it.nombre : ((b.home_sections || []).find(section => section.id === it.home_section)?.label || "Solo tienda")) + " · " + (it.productos_count || 0) + " producto(s)"}
              </Text>
            </Space>
          </Radio>
        ))}
      </Radio.Group>
    ),
  }));

  return (
    <Modal
      title="Asignar a promoción Rossety"
      open={open}
      onCancel={onClose}
      zIndex={CMS_MODAL_Z}
      width={640}
      destroyOnHidden
      footer={[
        <Button key="cancel" onClick={onClose}>
          Cancelar
        </Button>,
        <Button
          key="ok"
          type="primary"
          loading={confirmLoading}
          disabled={!pickedMeta}
          onClick={() => pickedMeta && onConfirm(pickedMeta)}
          style={
            pickedMeta
              ? { background: "#172144", borderColor: "#172144", color: "#fff" }
              : { background: "#e2e8f0", borderColor: "#e2e8f0", color: "#94a3b8" }
          }
        >
          Asignar promoción
        </Button>,
      ]}
    >
      <Title level={5} style={{ marginTop: 0, marginBottom: 4, fontSize: 14 }}>
        Promociones de detalles y regalos
      </Title>
      <Text type="secondary" style={{ display: "block", marginBottom: 14, fontSize: 12 }}>
        Elige una promoción. Su destino indica el carrusel donde aparecerá el producto en inicio. Solo tienda aplica la oferta en el catálogo. La categoría del producto se mantiene.
      </Text>

      {loading ? (
        <div style={{ textAlign: "center", padding: 40 }}>
          <Spin />
        </div>
      ) : bloques.length === 0 ? (
        <Empty description="No hay promociones activas. Crea una en el módulo Promociones." />
      ) : (
        <Collapse
          items={collapseItems}
          activeKey={openKeys}
          onChange={(keys) => setOpenKeys(Array.isArray(keys) ? keys : [keys].filter(Boolean))}
          accordion={false}
        />
      )}
    </Modal>
  );
}
