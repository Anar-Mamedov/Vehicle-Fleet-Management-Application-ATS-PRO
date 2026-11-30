import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Button, Checkbox, Modal, Spin, Table, Typography } from "antd";
import { HolderOutlined } from "@ant-design/icons";
import { DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Resizable } from "react-resizable";
import { t } from "i18next";
import "../../KademeTanimlari/ResizeStyle.css";

const { Text } = Typography;

// Sütunların boyutlarını ayarlamak için kullanılan component
const ResizableTitle = (props) => {
  const { onResize, width, ...restProps } = props;

  const handleStyle = {
    position: "absolute",
    bottom: 0,
    right: "-5px",
    width: "20%",
    height: "100%",
    zIndex: 2,
    cursor: "col-resize",
    padding: "0px",
    backgroundSize: "0px",
  };

  if (!width) {
    return <th {...restProps} />;
  }

  return (
    <Resizable
      width={width}
      height={0}
      handle={
        <span
          className="react-resizable-handle"
          aria-hidden="true"
          onClick={(e) => {
            e.stopPropagation();
          }}
          style={handleStyle}
        />
      }
      onResize={onResize}
      draggableOpts={{
        enableUserSelectHack: false,
      }}
    >
      <th {...restProps} />
    </Resizable>
  );
};

ResizableTitle.propTypes = {
  onResize: PropTypes.func,
  width: PropTypes.number,
};

// Sütunların sürüklenebilir olmasını sağlayan component
const DraggableRow = ({ id, text, style, ...restProps }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const styleWithTransform = {
    ...style,
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    backgroundColor: isDragging ? "#f0f0f0" : "",
    display: "flex",
    alignItems: "center",
    gap: 8,
  };

  return (
    <div ref={setNodeRef} style={styleWithTransform} {...restProps} {...attributes}>
      <div {...listeners} style={{ cursor: "grab", flexGrow: 1, display: "flex", alignItems: "center" }}>
        <HolderOutlined style={{ marginRight: 8 }} />
        {text}
      </div>
    </div>
  );
};

DraggableRow.propTypes = {
  id: PropTypes.string,
  text: PropTypes.node,
  style: PropTypes.object,
};

const tableComponents = {
  header: {
    cell: ResizableTitle,
  },
};

// Kontrol listelerinin tablosu: sütun sırası/görünürlüğü/genişliği modüle özel anahtarlarla localStorage'da saklanır.
// İşlem sütunu ayarlara dahil değildir, her zaman sağda sabit durur.
// Yükseklik çifti (kart + tablo gövdesi) sayfanın üst bloklarına göre verilir; aradaki 140px başlık, kaydırma çubuğu ve alt bant içindir.
const KontrolTablosu = ({ initialColumns, islemColumn, data, loading, footer, storageKeyPrefix, sutunModalAcik, onSutunModalKapat, yukseklik }) => {
  const orderKey = `columnOrder${storageKeyPrefix}`;
  const visibilityKey = `columnVisibility${storageKeyPrefix}`;
  const widthsKey = `columnWidths${storageKeyPrefix}`;

  // Tanımı kaldırılmış sütunlar kayıttan temizlenir, yeni sütunlar sona eklenir
  const [columns, setColumns] = useState(() => {
    const savedOrder = localStorage.getItem(orderKey);
    const savedVisibility = localStorage.getItem(visibilityKey);
    const savedWidths = localStorage.getItem(widthsKey);

    let order = savedOrder ? JSON.parse(savedOrder) : [];
    const visibility = savedVisibility ? JSON.parse(savedVisibility) : {};
    const widths = savedWidths ? JSON.parse(savedWidths) : {};

    order = order.filter((key) => initialColumns.some((col) => col.key === key));

    initialColumns.forEach((col) => {
      if (!order.includes(col.key)) {
        order.push(col.key);
      }
      if (visibility[col.key] === undefined) {
        visibility[col.key] = col.visible;
      }
      if (widths[col.key] === undefined) {
        widths[col.key] = col.width;
      }
    });

    return order.map((key) => ({ key, visible: visibility[key], width: widths[key] }));
  });

  useEffect(() => {
    localStorage.setItem(orderKey, JSON.stringify(columns.map((col) => col.key)));
    localStorage.setItem(visibilityKey, JSON.stringify(columns.reduce((acc, col) => ({ ...acc, [col.key]: col.visible }), {})));
    localStorage.setItem(widthsKey, JSON.stringify(columns.reduce((acc, col) => ({ ...acc, [col.key]: col.width }), {})));
  }, [columns, orderKey, visibilityKey, widthsKey]);

  const handleResize =
    (key) =>
    (_, { size }) => {
      setColumns((prev) => prev.map((col) => (col.key === key ? { ...col, width: size.width } : col)));
    };

  // render fonksiyonları her render'da güncel kalsın diye sütun tanımı initialColumns'tan alınır
  const mergedColumns = columns.map((col) => ({
    ...initialColumns.find((initialCol) => initialCol.key === col.key),
    visible: col.visible,
    width: col.width,
    onHeaderCell: (column) => ({
      width: column.width,
      onResize: handleResize(column.key),
    }),
  }));

  const filteredColumns = [...mergedColumns.filter((col) => col.visible), islemColumn];

  // Toplam sütun genişliği; tablo bu genişlikten sonra yatay kayar
  const tableScrollX = filteredColumns.reduce((total, col) => total + (col.width || 0), 0);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = columns.findIndex((column) => column.key === active.id);
    const newIndex = columns.findIndex((column) => column.key === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      setColumns((prev) => arrayMove(prev, oldIndex, newIndex));
    }
  };

  const toggleVisibility = (key, checked) => {
    setColumns((prev) => prev.map((col) => (col.key === key ? { ...col, visible: checked } : col)));
  };

  const resetColumns = () => {
    localStorage.removeItem(orderKey);
    localStorage.removeItem(visibilityKey);
    localStorage.removeItem(widthsKey);
    window.location.reload();
  };

  const getColumnTitle = (key) => initialColumns.find((col) => col.key === key)?.title;

  return (
    <>
      <Modal title={t("sutunlariYonet")} centered width={800} open={sutunModalAcik} onOk={onSutunModalKapat} onCancel={onSutunModalKapat}>
        <Text style={{ marginBottom: "15px" }}>{t("sutunlarYonetAciklama")}</Text>
        <div style={{ display: "flex", width: "100%", justifyContent: "center", marginTop: "10px" }}>
          <Button onClick={resetColumns} style={{ marginBottom: "15px" }}>
            {t("sutunlariSifirla")}
          </Button>
        </div>

        <div className="flex justify-between">
          <div style={{ width: "46%", border: "1px solid #8080806e", borderRadius: "8px", padding: "10px" }}>
            <div style={{ marginBottom: "20px", borderBottom: "1px solid #80808051", padding: "8px 8px 12px 8px" }}>
              <Text style={{ fontWeight: 600 }}>{t("sutunlariGosterGizle")}</Text>
            </div>
            <div style={{ height: "400px", overflow: "auto" }}>
              {initialColumns.map((col) => (
                <div style={{ display: "flex", gap: "10px" }} key={col.key}>
                  <Checkbox checked={columns.find((column) => column.key === col.key)?.visible || false} onChange={(e) => toggleVisibility(col.key, e.target.checked)} />
                  {col.title}
                </div>
              ))}
            </div>
          </div>

          <DndContext onDragEnd={handleDragEnd} sensors={sensors}>
            <div style={{ width: "46%", border: "1px solid #8080806e", borderRadius: "8px", padding: "10px" }}>
              <div style={{ marginBottom: "20px", borderBottom: "1px solid #80808051", padding: "8px 8px 12px 8px" }}>
                <Text style={{ fontWeight: 600 }}>{t("sutunlarinSiralamasiniAyarla")}</Text>
              </div>
              <div style={{ height: "400px", overflow: "auto" }}>
                <SortableContext items={columns.filter((col) => col.visible).map((col) => col.key)} strategy={verticalListSortingStrategy}>
                  {columns
                    .filter((col) => col.visible)
                    .map((col) => (
                      <DraggableRow key={col.key} id={col.key} text={getColumnTitle(col.key)} />
                    ))}
                </SortableContext>
              </div>
            </div>
          </DndContext>
        </div>
      </Modal>

      <div
        style={{
          backgroundColor: "white",
          padding: "10px",
          height: yukseklik.kart,
          borderRadius: "8px",
        }}
      >
        <Spin spinning={loading}>
          <Table components={tableComponents} columns={filteredColumns} dataSource={data} pagination={false} footer={footer} scroll={{ y: yukseklik.govde, x: tableScrollX }} />
        </Spin>
      </div>
    </>
  );
};

KontrolTablosu.propTypes = {
  initialColumns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      title: PropTypes.node,
      width: PropTypes.number,
      visible: PropTypes.bool,
    })
  ).isRequired,
  islemColumn: PropTypes.object.isRequired,
  data: PropTypes.array.isRequired,
  loading: PropTypes.bool,
  footer: PropTypes.func.isRequired,
  storageKeyPrefix: PropTypes.string.isRequired,
  sutunModalAcik: PropTypes.bool.isRequired,
  onSutunModalKapat: PropTypes.func.isRequired,
  yukseklik: PropTypes.shape({
    kart: PropTypes.string.isRequired,
    govde: PropTypes.string.isRequired,
  }).isRequired,
};

export default KontrolTablosu;
