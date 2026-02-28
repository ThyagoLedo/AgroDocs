import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import type { GeneratePdfRequest } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useGeneratePdf() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: GeneratePdfRequest) => {
      const res = await fetch(api.pdf.generate.path, {
        method: api.pdf.generate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        // Try to parse the error message if it's JSON
        let errorMessage = "Ocorreu um erro ao gerar o PDF.";
        try {
          const errorData = await res.json();
          if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch {
          // Fallback to status text
          errorMessage = res.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      // Expected response is a Blob
      const blob = await res.blob();
      return blob;
    },
    onSuccess: (blob) => {
      // Create an object URL for the blob
      const url = URL.createObjectURL(blob);
      
      // Open in a new tab which usually triggers the browser's PDF viewer
      const printWindow = window.open(url, "_blank");
      
      if (!printWindow) {
        toast({
          title: "Aviso de Pop-up",
          description: "O navegador bloqueou a abertura do PDF. Por favor, permita pop-ups para este site.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Sucesso!",
          description: "O PDF foi gerado e aberto em uma nova aba.",
        });
      }

      // Optional: Cleanup the URL object after a short delay
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    },
    onError: (error) => {
      toast({
        title: "Erro na geração",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
