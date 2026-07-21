// Tipos principales de la base de datos. Se pueden regenerar automáticamente
// con `supabase gen types typescript` una vez conectado el proyecto real;
// mientras tanto se mantienen a mano en sincronía con supabase/migrations.

export type Company = {
  id: string;
  nombre: string;
  rubro: string | null;
  rut: string | null;
  created_at: string;
};

export type CompanyMember = {
  id: string;
  company_id: string;
  user_id: string;
  role: "admin" | "empleado";
};

export type Insumo = {
  id: string;
  company_id: string;
  nombre: string;
  categoria:
    | "materia_prima"
    | "envase"
    | "bolsa"
    | "insumo_trabajo"
    | "transporte"
    | "otro";
  proveedor: string | null;
  unidad_medida: string;
  precio_actual: number;
  activo: boolean;
  updated_at: string;
};

export type HistorialPrecioInsumo = {
  id: string;
  insumo_id: string;
  precio: number;
  fecha: string;
};

export type Producto = {
  id: string;
  company_id: string;
  nombre: string;
  unidad_venta: string;
  descripcion: string | null;
  activo: boolean;
  precio_venta_mayor: number | null;
  precio_venta_detalle: number | null;
};

export type Produccion = {
  id: string;
  company_id: string;
  producto_id: string;
  cantidad: number;
  costo_unitario: number;
  fecha: string;
  notas: string | null;
};

export type Venta = {
  id: string;
  company_id: string;
  producto_id: string;
  tipo_venta: "mayor" | "detalle";
  cantidad: number;
  precio_unitario: number;
  costo_unitario: number;
  cliente: string | null;
  fecha: string;
  movimiento_id: string | null;
};

export type ProductoStock = {
  producto_id: string;
  company_id: string;
  producto_nombre: string;
  unidad_venta: string;
  total_producido: number;
  total_vendido: number;
  stock_actual: number;
};

export type CapitalEmpresa = {
  company_id: string;
  capital_liquido: number;
  capital_invertido: number;
};

export type RecetaProducto = {
  id: string;
  producto_id: string;
  company_id: string;
  insumo_id: string | null;
  tipo_item:
    | "materia_prima"
    | "envase"
    | "bolsa"
    | "mano_obra"
    | "envio"
    | "otro";
  descripcion: string | null;
  cantidad: number;
  costo_unitario_manual: number | null;
  orden: number;
};

export type ProductoCosto = {
  producto_id: string;
  company_id: string;
  producto_nombre: string;
  unidad_venta: string;
  costo_total: number;
  detalle: {
    id: string;
    tipo_item: string;
    descripcion: string;
    cantidad: number;
    precio_unitario: number;
    subtotal: number;
  }[];
};

export type Factura = {
  id: string;
  company_id: string;
  tipo: "compra" | "venta";
  archivo_url: string | null;
  proveedor_cliente: string | null;
  rut: string | null;
  folio: string | null;
  fecha: string | null;
  monto_neto: number | null;
  monto_iva: number | null;
  monto_total: number | null;
  estado_extraccion:
    | "pendiente"
    | "procesando"
    | "extraido"
    | "confirmado"
    | "error";
  datos_extraidos: Record<string, unknown> | null;
  notas: string | null;
  created_at: string;
};

export type Movimiento = {
  id: string;
  company_id: string;
  tipo: "ingreso" | "egreso";
  categoria: string;
  monto: number;
  monto_iva: number;
  fecha: string;
  descripcion: string | null;
  factura_id: string | null;
};

export type Prestamo = {
  id: string;
  company_id: string;
  entidad: string;
  monto_total: number;
  fecha: string;
  notas: string | null;
  activo: boolean;
};

export type PrestamoPago = {
  id: string;
  prestamo_id: string;
  company_id: string;
  monto: number;
  fecha: string;
  notas: string | null;
};

export type PrestamoResumen = {
  id: string;
  company_id: string;
  entidad: string;
  monto_total: number;
  fecha: string;
  notas: string | null;
  activo: boolean;
  total_pagado: number;
  deuda_restante: number;
  cantidad_pagos: number;
  primer_pago: string | null;
  ultimo_pago: string | null;
};

export type GastoFijo = {
  id: string;
  company_id: string;
  nombre: string;
  categoria: string;
  monto_estimado: number;
  frecuencia: "mensual" | "bimestral" | "trimestral" | "anual" | "unico";
  dia_vencimiento: number | null;
  activo: boolean;
};

export type GastoFijoPago = {
  id: string;
  gasto_fijo_id: string;
  company_id: string;
  periodo: string;
  monto: number;
  fecha_pago: string | null;
};

// Placeholder genérico requerido por el tipado de @supabase/ssr.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Database = any;
