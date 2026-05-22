import { relations } from "drizzle-orm";
import {
  boolean,
  date,
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/* ──────────────── Enums ──────────────── */

export const monedaEnum = pgEnum("moneda", ["CLP", "USD", "UF"]);
export const tipoClienteEnum = pgEnum("tipo_cliente", ["empresa", "persona"]);
export const tipoDocumentoEnum = pgEnum("tipo_documento", ["factura", "boleta"]);
export const estadoDocumentoEnum = pgEnum("estado_documento", [
  "borrador",
  "emitida",
  "pagada",
  "vencida",
  "anulada",
]);
export const estadoCotizacionEnum = pgEnum("estado_cotizacion", [
  "borrador",
  "enviada",
  "aceptada",
  "rechazada",
  "caducada",
  "convertida",
]);
export const tipoFolioEnum = pgEnum("tipo_folio", [
  "factura_afecta",
  "factura_exenta",
  "boleta",
  "cotizacion",
]);

/* ──────────────── Auth ──────────────── */

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ──────────────── Empresa (singleton id=1) ──────────────── */

export const companySettings = pgTable("company_settings", {
  id: integer("id").primaryKey().default(1),
  rut: text("rut").notNull(),
  razonSocial: text("razon_social").notNull(),
  nombreFantasia: text("nombre_fantasia"),
  giro: text("giro").notNull(),
  direccion: text("direccion").notNull(),
  comuna: text("comuna").notNull(),
  ciudad: text("ciudad").notNull(),
  telefono: text("telefono"),
  email: text("email").notNull(),
  sitioWeb: text("sitio_web"),
  logoUrl: text("logo_url"),
  brandColor: text("brand_color").default("#185fa5").notNull(),
  footerNota: text("footer_nota"),
  datosBancarios: text("datos_bancarios"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ──────────────── Clientes ──────────────── */

export const clients = pgTable(
  "clients",
  {
    id: serial("id").primaryKey(),
    tipo: tipoClienteEnum("tipo").default("empresa").notNull(),
    rut: text("rut").notNull(),
    razonSocial: text("razon_social").notNull(),
    giro: text("giro"),
    direccion: text("direccion"),
    comuna: text("comuna"),
    ciudad: text("ciudad"),
    contactoNombre: text("contacto_nombre"),
    contactoEmail: text("contacto_email"),
    contactoTelefono: text("contacto_telefono"),
    notas: text("notas"),
    archivado: boolean("archivado").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    rutIdx: uniqueIndex("clients_rut_idx").on(t.rut),
  }),
);

/* ──────────────── Servicios / catálogo ──────────────── */

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  nombre: text("nombre").notNull(),
  descripcion: text("descripcion"),
  precioDefault: numeric("precio_default", { precision: 14, scale: 2 }).notNull(),
  monedaDefault: monedaEnum("moneda_default").default("CLP").notNull(),
  afectoIva: boolean("afecto_iva").default(true).notNull(),
  activo: boolean("activo").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/* ──────────────── Correlativos por tipo ──────────────── */

export const folioCounters = pgTable("folio_counters", {
  tipo: tipoFolioEnum("tipo").primaryKey(),
  ultimoNumero: integer("ultimo_numero").default(0).notNull(),
});

/* ──────────────── Cotizaciones ──────────────── */

export const quotes = pgTable("quotes", {
  id: serial("id").primaryKey(),
  folio: integer("folio").notNull(),
  clientId: integer("client_id")
    .notNull()
    .references(() => clients.id, { onDelete: "restrict" }),
  fecha: date("fecha").notNull(),
  validezDias: integer("validez_dias").default(15).notNull(),
  estado: estadoCotizacionEnum("estado").default("borrador").notNull(),
  moneda: monedaEnum("moneda").default("CLP").notNull(),
  tipoCambioClp: numeric("tipo_cambio_clp", { precision: 14, scale: 4 })
    .default("1")
    .notNull(),
  subtotal: numeric("subtotal", { precision: 14, scale: 2 }).notNull(),
  iva: numeric("iva", { precision: 14, scale: 2 }).notNull(),
  total: numeric("total", { precision: 14, scale: 2 }).notNull(),
  notas: text("notas"),
  documentId: integer("document_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const quoteItems = pgTable("quote_items", {
  id: serial("id").primaryKey(),
  quoteId: integer("quote_id")
    .notNull()
    .references(() => quotes.id, { onDelete: "cascade" }),
  orden: integer("orden").notNull(),
  descripcion: text("descripcion").notNull(),
  cantidad: numeric("cantidad", { precision: 14, scale: 2 }).default("1").notNull(),
  precioUnit: numeric("precio_unit", { precision: 14, scale: 2 }).notNull(),
  afectoIva: boolean("afecto_iva").default(true).notNull(),
  subtotal: numeric("subtotal", { precision: 14, scale: 2 }).notNull(),
});

/* ──────────────── Documentos (boletas + facturas) ──────────────── */

export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  folio: integer("folio").notNull(),
  tipo: tipoDocumentoEnum("tipo").notNull(),
  afecto: boolean("afecto").default(true).notNull(),
  clientId: integer("client_id")
    .notNull()
    .references(() => clients.id, { onDelete: "restrict" }),
  quoteId: integer("quote_id").references(() => quotes.id, { onDelete: "set null" }),
  fechaEmision: date("fecha_emision").notNull(),
  fechaVencimiento: date("fecha_vencimiento"),
  fechaPago: date("fecha_pago"),
  metodoPago: text("metodo_pago"),
  moneda: monedaEnum("moneda").default("CLP").notNull(),
  tipoCambioClp: numeric("tipo_cambio_clp", { precision: 14, scale: 4 })
    .default("1")
    .notNull(),
  subtotal: numeric("subtotal", { precision: 14, scale: 2 }).notNull(),
  iva: numeric("iva", { precision: 14, scale: 2 }).notNull(),
  total: numeric("total", { precision: 14, scale: 2 }).notNull(),
  estado: estadoDocumentoEnum("estado").default("emitida").notNull(),
  notas: text("notas"),
  // SII — fase 2 (todo nullable, sin uso hoy)
  siiTrackId: text("sii_track_id"),
  siiXmlUrl: text("sii_xml_url"),
  siiPdfCedibleUrl: text("sii_pdf_cedible_url"),
  siiEstado: text("sii_estado"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const documentItems = pgTable("document_items", {
  id: serial("id").primaryKey(),
  documentId: integer("document_id")
    .notNull()
    .references(() => documents.id, { onDelete: "cascade" }),
  orden: integer("orden").notNull(),
  descripcion: text("descripcion").notNull(),
  cantidad: numeric("cantidad", { precision: 14, scale: 2 }).default("1").notNull(),
  precioUnit: numeric("precio_unit", { precision: 14, scale: 2 }).notNull(),
  afectoIva: boolean("afecto_iva").default(true).notNull(),
  subtotal: numeric("subtotal", { precision: 14, scale: 2 }).notNull(),
});

/* ──────────────── Relations ──────────────── */

export const clientsRelations = relations(clients, ({ many }) => ({
  documents: many(documents),
  quotes: many(quotes),
}));

export const quotesRelations = relations(quotes, ({ one, many }) => ({
  client: one(clients, { fields: [quotes.clientId], references: [clients.id] }),
  items: many(quoteItems),
  document: one(documents, { fields: [quotes.documentId], references: [documents.id] }),
}));

export const quoteItemsRelations = relations(quoteItems, ({ one }) => ({
  quote: one(quotes, { fields: [quoteItems.quoteId], references: [quotes.id] }),
}));

export const documentsRelations = relations(documents, ({ one, many }) => ({
  client: one(clients, { fields: [documents.clientId], references: [clients.id] }),
  quote: one(quotes, { fields: [documents.quoteId], references: [quotes.id] }),
  items: many(documentItems),
}));

export const documentItemsRelations = relations(documentItems, ({ one }) => ({
  document: one(documents, { fields: [documentItems.documentId], references: [documents.id] }),
}));

/* ──────────────── Tipos inferidos ──────────────── */

export type Client = typeof clients.$inferSelect;
export type NewClient = typeof clients.$inferInsert;
export type Service = typeof services.$inferSelect;
export type NewService = typeof services.$inferInsert;
export type Document = typeof documents.$inferSelect;
export type NewDocument = typeof documents.$inferInsert;
export type DocumentItem = typeof documentItems.$inferSelect;
export type Quote = typeof quotes.$inferSelect;
export type QuoteItem = typeof quoteItems.$inferSelect;
export type CompanySettings = typeof companySettings.$inferSelect;
export type Moneda = (typeof monedaEnum.enumValues)[number];
export type TipoDocumento = (typeof tipoDocumentoEnum.enumValues)[number];
export type EstadoDocumento = (typeof estadoDocumentoEnum.enumValues)[number];
export type EstadoCotizacion = (typeof estadoCotizacionEnum.enumValues)[number];
