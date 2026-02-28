import { z } from "zod";

export const generatePdfSchema = z.object({
  type: z.enum(["casca", "semente"]),
  data: z.string().min(1, "A data é obrigatória"), // expected DD/MM/YYYY
  horas: z.string().min(1, "A hora é obrigatória"), // expected HH:MM
  nomeProdutor: z.string().min(1, "Nome do produtor é obrigatório"),
  propriedade: z.string().min(1, "Propriedade é obrigatória"),
  motorista: z.string().min(1, "Motorista é obrigatório"),
  placa: z.string().min(1, "Placa é obrigatória"),
  uf: z.string().min(1, "UF é obrigatório"),
  lote: z.string().min(1, "Lote é obrigatório"),
  // Only for Semente
  numeroCampo: z.string().optional(),
  cultivar: z.string().optional(),
  categoria: z.string().optional(),
  formulario: z.string().optional(),
});

export type GeneratePdfRequest = z.infer<typeof generatePdfSchema>;
