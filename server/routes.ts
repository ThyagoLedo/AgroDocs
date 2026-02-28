import type { Express } from "express";
import type { Server } from "http";
import { PDFDocument, StandardFonts } from "pdf-lib";
import fs from "fs/promises";
import path from "path";
import { api } from "@shared/routes";
import { generatePdfSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post(api.pdf.generate.path, async (req, res) => {
    try {
      const data = generatePdfSchema.parse(req.body);
      
      // Parse data and time
      const dataParts = (data.data || '').split('/');
      const dd = dataParts[0] || '';
      const mm = dataParts[1] || '';
      const aaaa = dataParts[2] || '';
      
      const horaParts = (data.horas || '').split(':');
      const hrs = horaParts[0] || '';
      const minutos = horaParts[1] || '';
      
      const mergedPdf = await PDFDocument.create();
      const boldFont = await mergedPdf.embedFont(StandardFonts.HelveticaBold);
      const templatesDir = path.join(process.cwd(), 'server', 'templates');
      
      const fillAndAppend = async (filename: string, fillFn: (page: any, font: any) => void) => {
        const filePath = path.join(templatesDir, filename);
        const pdfBytes = await fs.readFile(filePath);
        const pdfDoc = await PDFDocument.load(pdfBytes);
        
        const pages = pdfDoc.getPages();
        const firstPage = pages[0];
        
        fillFn(firstPage, boldFont);
        
        const copiedPages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      };
      
      // 1. F_046
      await fillAndAppend('F_046.pdf', (page, font) => {
        const options = { size: 10, font }; // Retornado para 10 como solicitado
        page.drawText(dd, { x: 179.00, y: 432.32, ...options });
        page.drawText(mm, { x: 201.00, y: 433.32, ...options });
        page.drawText(aaaa, { x: 237.00, y: 432.32, ...options });
        page.drawText(hrs, { x: 290.00, y: 434.32, ...options });
        page.drawText(minutos, { x: 318.00, y: 433.32, ...options });
        page.drawText(data.nomeProdutor, { x: 71.00, y: 334.32, ...options });
        page.drawText(data.propriedade, { x: 71.00, y: 298.32, ...options });
        page.drawText(data.motorista, { x: 70.00, y: 263.32, ...options });
        page.drawText(data.placa, { x: 478.00, y: 262.32, ...options });
        page.drawText(data.uf, { x: 643.00, y: 262.32, ...options });
        page.drawText(data.lote, { x: 93.00, y: 65.32, ...options });
      });
      
      // 2. F_016
      await fillAndAppend('F_016.pdf', (page, font) => {
        const options = { size: 10, font };
        page.drawText(data.placa, { x: 67.00, y: 514.32, ...options });
        page.drawText(data.motorista, { x: 277.00, y: 515.32, ...options });
        page.drawText(data.nomeProdutor, { x: 593.00, y: 514.32, ...options });
      });
      
      if (data.type === 'casca') {
        // 3. Formulario_Secagem
        await fillAndAppend('Formulario_Secagem.pdf', (page, font) => {
          const options = { size: 10, font };
          page.drawText(data.nomeProdutor, { x: 120.00, y: 709.68, ...options });
          page.drawText(data.propriedade, { x: 136.00, y: 692.68, ...options });
          page.drawText(data.lote, { x: 258.00, y: 674.68, ...options });
        });
      } else if (data.type === 'semente') {
        // 3. Formulario_Semente
        await fillAndAppend('Formulario_Semente.pdf', (page, font) => {
          const options = { size: 10, font };
          page.drawText(data.nomeProdutor, { x: 118.00, y: 693.68, ...options });
          page.drawText(data.propriedade, { x: 131.00, y: 677.68, ...options });
          page.drawText(data.numeroCampo || '', { x: 121.00, y: 630.68, ...options });
          page.drawText(data.lote, { x: 230.00, y: 661.68, ...options });
          page.drawText(data.cultivar || '', { x: 469.00, y: 670.68, ...options });
          page.drawText(data.categoria || '', { x: 476.00, y: 631.68, ...options });
          page.drawText(data.formulario || '', { x: 485.00, y: 768.68, ...options });
        });
        
        // 4. Checklist_Sementes
        await fillAndAppend('Checklist_Sementes.pdf', (page, font) => {
          const options = { size: 10, font };
          page.drawText(data.lote, { x: 367.00, y: 690.68, ...options });
          page.drawText(data.nomeProdutor, { x: 104.00, y: 663.68, ...options });
        });
      }
      
      const pdfBytes = await mergedPdf.save();
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="documentos.pdf"');
      res.send(Buffer.from(pdfBytes));
      
    } catch (err) {
      console.error(err);
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Erro ao gerar PDF" });
    }
  });

  return httpServer;
}
