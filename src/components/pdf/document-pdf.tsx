/* eslint-disable jsx-a11y/alt-text */
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Svg,
  Line,
  Circle,
  Rect,
} from "@react-pdf/renderer";

import { formatDate, formatFolio, formatMoney } from "@/lib/format";
import type {
  CompanySettings,
  Client,
  Document as DocRow,
  DocumentItem,
} from "@/lib/db/schema";

type Props = {
  company: CompanySettings;
  client: Client;
  doc: DocRow;
  items: DocumentItem[];
};

const COLORS = {
  black: "#0d0d0d",
  white: "#ffffff",
  gray: "#666",
  grayLight: "#bbb",
  azul: "#185fa5",
};

const styles = StyleSheet.create({
  page: { paddingTop: 0, paddingBottom: 36, paddingHorizontal: 0, fontFamily: "Helvetica", fontSize: 9, color: COLORS.black },
  headerBar: { backgroundColor: COLORS.black, color: COLORS.white, paddingVertical: 22, paddingHorizontal: 32, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  accentBar: { width: 4, backgroundColor: COLORS.azul, position: "absolute", top: 0, bottom: 0, left: 0 },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  brandName: { fontSize: 14, fontWeight: 700, color: COLORS.white },
  brandTag: { fontSize: 7, color: COLORS.grayLight, letterSpacing: 2, textTransform: "uppercase", marginTop: 2 },
  docInfoBox: { borderColor: COLORS.azul, borderWidth: 1, paddingVertical: 8, paddingHorizontal: 14, alignItems: "center" },
  docType: { fontSize: 8, color: COLORS.azul, letterSpacing: 2, textTransform: "uppercase", marginBottom: 4 },
  docFolio: { fontSize: 14, color: COLORS.white, fontWeight: 700 },
  docRut: { fontSize: 7, color: COLORS.grayLight, marginTop: 4 },
  body: { padding: 32 },
  twoCols: { flexDirection: "row", gap: 16, marginBottom: 18 },
  partyBox: { flex: 1, borderColor: "#e5e5e5", borderWidth: 1, padding: 12 },
  partyLabel: { fontSize: 7, color: COLORS.azul, letterSpacing: 2, textTransform: "uppercase", marginBottom: 6 },
  partyName: { fontSize: 10, fontWeight: 700, color: COLORS.black, marginBottom: 3 },
  partyLine: { fontSize: 8, color: COLORS.gray, marginBottom: 2 },
  metaRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 14, padding: 10, backgroundColor: "#f6f6f4" },
  metaItem: { },
  metaLabel: { fontSize: 7, color: COLORS.gray, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 2 },
  metaValue: { fontSize: 9, color: COLORS.black, fontWeight: 700 },
  tableHead: { flexDirection: "row", backgroundColor: COLORS.black, color: COLORS.white, paddingVertical: 7, paddingHorizontal: 10 },
  thDesc: { flex: 1, fontSize: 8, color: COLORS.white, letterSpacing: 1, textTransform: "uppercase" },
  thNum: { width: 50, fontSize: 8, color: COLORS.white, textAlign: "right", letterSpacing: 1, textTransform: "uppercase" },
  thMid: { width: 70, fontSize: 8, color: COLORS.white, textAlign: "right", letterSpacing: 1, textTransform: "uppercase" },
  thRight: { width: 85, fontSize: 8, color: COLORS.white, textAlign: "right", letterSpacing: 1, textTransform: "uppercase" },
  row: { flexDirection: "row", paddingVertical: 7, paddingHorizontal: 10, borderBottomWidth: 0.5, borderBottomColor: "#e5e5e5" },
  rowDesc: { flex: 1, fontSize: 9 },
  rowNum: { width: 50, fontSize: 9, textAlign: "right" },
  rowMid: { width: 70, fontSize: 9, textAlign: "right" },
  rowRight: { width: 85, fontSize: 9, textAlign: "right", fontWeight: 700 },
  totalsWrap: { flexDirection: "row", justifyContent: "flex-end", marginTop: 14 },
  totals: { width: 240 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4, fontSize: 9 },
  totalLabel: { color: COLORS.gray },
  totalValue: { color: COLORS.black, fontWeight: 700 },
  totalGrand: { flexDirection: "row", justifyContent: "space-between", marginTop: 4, paddingTop: 8, borderTopWidth: 1, borderTopColor: COLORS.black },
  totalGrandLabel: { fontSize: 10, color: COLORS.black, fontWeight: 700 },
  totalGrandValue: { fontSize: 12, color: COLORS.azul, fontWeight: 700 },
  footer: { marginTop: 28, paddingTop: 14, borderTopWidth: 1, borderTopColor: "#e5e5e5" },
  footerLabel: { fontSize: 7, color: COLORS.azul, letterSpacing: 2, textTransform: "uppercase", marginBottom: 5 },
  footerText: { fontSize: 8, color: COLORS.gray, lineHeight: 1.5 },
  disclaimer: { marginTop: 24, fontSize: 7, color: COLORS.grayLight, textAlign: "center", fontStyle: "italic" },
});

function Mark() {
  return (
    <Svg width={26} height={26} viewBox="0 0 44 42">
      <Line x1="15.3" y1="15.3" x2="8.8" y2="8.8" stroke={COLORS.azul} strokeWidth={2.6} />
      <Line x1="26.8" y1="15.5" x2="35.1" y2="7.7" stroke={COLORS.azul} strokeWidth={2.6} />
      <Line x1="27" y1="26.3" x2="35" y2="33.4" stroke={COLORS.azul} strokeWidth={2.6} />
      <Circle cx="21" cy="21" r="8" fill={COLORS.white} />
      <Circle cx="6" cy="6" r="4" fill="none" stroke={COLORS.white} strokeWidth={2.4} />
      <Circle cx="38" cy="5" r="4" fill="none" stroke={COLORS.white} strokeWidth={2.4} />
      <Circle cx="38" cy="36" r="4" fill="none" stroke={COLORS.white} strokeWidth={2.4} />
      <Rect x={-1} y={-1} width={0} height={0} />
    </Svg>
  );
}

export function DocumentPdf({ company, client, doc, items }: Props) {
  const tipoLabel =
    doc.tipo === "factura"
      ? doc.afecto
        ? "Factura electrónica"
        : "Factura exenta"
      : "Boleta";

  return (
    <Document
      title={`${tipoLabel} ${formatFolio(doc.folio)} - ${client.razonSocial}`}
      author={company.razonSocial}
    >
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View>
          <View style={styles.accentBar} />
          <View style={styles.headerBar}>
            <View style={styles.brand}>
              <Mark />
              <View>
                <Text style={styles.brandName}>{company.razonSocial}</Text>
                <Text style={styles.brandTag}>Software Studio</Text>
              </View>
            </View>
            <View style={styles.docInfoBox}>
              <Text style={styles.docType}>{tipoLabel}</Text>
              <Text style={styles.docFolio}>{formatFolio(doc.folio)}</Text>
              <Text style={styles.docRut}>RUT EMISOR · {company.rut}</Text>
            </View>
          </View>
        </View>

        {/* Body */}
        <View style={styles.body}>
          {/* Meta */}
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Fecha emisión</Text>
              <Text style={styles.metaValue}>{formatDate(doc.fechaEmision)}</Text>
            </View>
            {doc.fechaVencimiento && (
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Vencimiento</Text>
                <Text style={styles.metaValue}>{formatDate(doc.fechaVencimiento)}</Text>
              </View>
            )}
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Moneda</Text>
              <Text style={styles.metaValue}>{doc.moneda}</Text>
            </View>
            {doc.moneda !== "CLP" && (
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Tipo cambio</Text>
                <Text style={styles.metaValue}>
                  {Number(doc.tipoCambioClp).toLocaleString("es-CL")} CLP
                </Text>
              </View>
            )}
          </View>

          {/* Emisor / Receptor */}
          <View style={styles.twoCols}>
            <View style={styles.partyBox}>
              <Text style={styles.partyLabel}>Emisor</Text>
              <Text style={styles.partyName}>{company.razonSocial}</Text>
              <Text style={styles.partyLine}>RUT {company.rut}</Text>
              <Text style={styles.partyLine}>{company.giro}</Text>
              <Text style={styles.partyLine}>
                {company.direccion}, {company.comuna}
              </Text>
              {company.telefono && <Text style={styles.partyLine}>Tel: {company.telefono}</Text>}
              <Text style={styles.partyLine}>{company.email}</Text>
            </View>
            <View style={styles.partyBox}>
              <Text style={styles.partyLabel}>Receptor</Text>
              <Text style={styles.partyName}>{client.razonSocial}</Text>
              <Text style={styles.partyLine}>RUT {client.rut}</Text>
              {client.giro && <Text style={styles.partyLine}>{client.giro}</Text>}
              {client.direccion && (
                <Text style={styles.partyLine}>
                  {client.direccion}
                  {client.comuna ? `, ${client.comuna}` : ""}
                </Text>
              )}
              {client.contactoEmail && <Text style={styles.partyLine}>{client.contactoEmail}</Text>}
            </View>
          </View>

          {/* Items */}
          <View>
            <View style={styles.tableHead}>
              <Text style={styles.thDesc}>Descripción</Text>
              <Text style={styles.thNum}>Cant.</Text>
              <Text style={styles.thMid}>Precio</Text>
              <Text style={styles.thRight}>Subtotal</Text>
            </View>
            {items.map((it) => (
              <View key={it.id} style={styles.row}>
                <Text style={styles.rowDesc}>{it.descripcion}</Text>
                <Text style={styles.rowNum}>
                  {Number(it.cantidad).toLocaleString("es-CL")}
                </Text>
                <Text style={styles.rowMid}>{formatMoney(it.precioUnit, doc.moneda)}</Text>
                <Text style={styles.rowRight}>{formatMoney(it.subtotal, doc.moneda)}</Text>
              </View>
            ))}
          </View>

          {/* Totals */}
          <View style={styles.totalsWrap}>
            <View style={styles.totals}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Subtotal</Text>
                <Text style={styles.totalValue}>{formatMoney(doc.subtotal, doc.moneda)}</Text>
              </View>
              {Number(doc.iva) > 0 && (
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>IVA (19%)</Text>
                  <Text style={styles.totalValue}>{formatMoney(doc.iva, doc.moneda)}</Text>
                </View>
              )}
              <View style={styles.totalGrand}>
                <Text style={styles.totalGrandLabel}>Total</Text>
                <Text style={styles.totalGrandValue}>{formatMoney(doc.total, doc.moneda)}</Text>
              </View>
            </View>
          </View>

          {/* Footer */}
          {(company.datosBancarios || company.footerNota || doc.notas) && (
            <View style={styles.footer}>
              {doc.notas && (
                <View style={{ marginBottom: 10 }}>
                  <Text style={styles.footerLabel}>Notas</Text>
                  <Text style={styles.footerText}>{doc.notas}</Text>
                </View>
              )}
              {company.datosBancarios && (
                <View style={{ marginBottom: 10 }}>
                  <Text style={styles.footerLabel}>Datos para pago</Text>
                  <Text style={styles.footerText}>{company.datosBancarios}</Text>
                </View>
              )}
              {company.footerNota && (
                <View>
                  <Text style={styles.footerText}>{company.footerNota}</Text>
                </View>
              )}
            </View>
          )}

          <Text style={styles.disclaimer}>
            Documento generado por Q84 Facturas — vista interna, no válido como DTE oficial SII.
          </Text>
        </View>
      </Page>
    </Document>
  );
}
