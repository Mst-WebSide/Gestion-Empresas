import Anthropic from "@anthropic-ai/sdk";

const EXTRACCION_TOOL = {
  name: "registrar_datos_factura",
  description:
    "Registra los datos estructurados extraídos de una factura o boleta chilena.",
  input_schema: {
    type: "object" as const,
    properties: {
      proveedor_cliente: {
        type: "string",
        description: "Nombre del proveedor (si es factura de compra) o cliente (si es de venta)",
      },
      rut: { type: "string", description: "RUT del proveedor/cliente, formato XX.XXX.XXX-X" },
      folio: { type: "string", description: "Número de folio o de factura" },
      fecha: { type: "string", description: "Fecha de emisión en formato YYYY-MM-DD" },
      monto_neto: { type: "number", description: "Monto neto (antes de IVA), sin puntos ni símbolos" },
      monto_iva: { type: "number", description: "Monto del IVA" },
      monto_total: { type: "number", description: "Monto total de la factura" },
      tipo_sugerido: {
        type: "string",
        enum: ["compra", "venta"],
        description: "Si el documento parece una compra recibida o una venta emitida",
      },
    },
    required: ["monto_total"],
  },
};

export async function extraerDatosFactura(params: {
  base64: string;
  mediaType: string;
}) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Falta configurar ANTHROPIC_API_KEY para la extracción automática de facturas."
    );
  }

  const anthropic = new Anthropic({ apiKey });

  const isPdf = params.mediaType === "application/pdf";

  // Tipado laxo a propósito: la forma exacta de los bloques de contenido
  // (documento/imagen) puede variar entre versiones del SDK de Anthropic.
  const content: any[] = [
    {
      type: isPdf ? "document" : "image",
      source: {
        type: "base64",
        media_type: params.mediaType,
        data: params.base64,
      },
    },
    {
      type: "text",
      text: "Esta es una factura o boleta de una empresa chilena de alimentos. Extraé los datos y llamá a la herramienta registrar_datos_factura con la información que puedas leer. Si un campo no aparece, omitilo.",
    },
  ];

  // NOTA: revisá en https://docs.claude.com/en/docs/about-claude/models cuál es
  // el nombre de modelo vigente y actualizalo acá si hace falta.
  const message: any = await anthropic.messages.create(
    {
      model: "claude-sonnet-4-5",
      max_tokens: 1024,
      tools: [EXTRACCION_TOOL] as any,
      tool_choice: { type: "tool", name: "registrar_datos_factura" } as any,
      messages: [{ role: "user", content }],
    } as any,
    // Header de beta para lectura de PDF; si tu versión del SDK ya lo soporta
    // de forma estable, este header adicional no genera ningún problema.
    { headers: { "anthropic-beta": "pdfs-2024-09-25" } }
  );

  const toolUse = (message.content as any[]).find((b) => b.type === "tool_use");
  if (!toolUse) {
    throw new Error("La IA no devolvió datos estructurados.");
  }

  return toolUse.input as {
    proveedor_cliente?: string;
    rut?: string;
    folio?: string;
    fecha?: string;
    monto_neto?: number;
    monto_iva?: number;
    monto_total?: number;
    tipo_sugerido?: "compra" | "venta";
  };
}
