import type { Express } from "express";
import { type Server } from "http";
import multer from "multer";
import mammoth from "mammoth";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/upload", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const file = req.file;
      const mimeType = file.mimetype;
      let extractedText = "";
      let isImage = false;
      let imageBase64 = "";

      if (mimeType === "application/pdf") {
        const pdfParseModule = await import("pdf-parse");
        const pdfParse = (pdfParseModule as any).default || pdfParseModule;
        const data = await pdfParse(file.buffer);
        extractedText = data.text;
      } else if (mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
        const result = await mammoth.extractRawText({ buffer: file.buffer });
        extractedText = result.value;
      } else if (mimeType.startsWith("image/")) {
        isImage = true;
        imageBase64 = file.buffer.toString("base64");
      } else if (mimeType === "text/plain") {
        extractedText = file.buffer.toString("utf-8");
      } else {
        return res.status(400).json({ error: "Unsupported file type" });
      }

      res.json({
        name: file.originalname,
        type: mimeType,
        extractedText,
        isImage,
        imageBase64: isImage ? imageBase64 : undefined,
      });
    } catch (error: any) {
      console.error("File upload error:", error);
      res.status(500).json({ error: error?.message || "Failed to process file" });
    }
  });

  return httpServer;
}
