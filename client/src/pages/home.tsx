import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { generatePdfSchema, type GeneratePdfRequest } from "@shared/schema";
import { useGeneratePdf } from "@/hooks/use-pdf";
import { ThemeToggle } from "@/components/theme-toggle";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FileText, Loader2, Leaf, Box, Calendar, Clock, MapPin, Truck, Hash } from "lucide-react";
import { cn } from "@/lib/utils";

// Helper function to format input as DD/MM/YYYY
const formatDate = (value: string) => {
  const v = value.replace(/\D/g, '').slice(0, 8);
  if (v.length >= 5) {
    return `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4)}`;
  } else if (v.length >= 3) {
    return `${v.slice(0, 2)}/${v.slice(2)}`;
  }
  return v;
};

// Helper function to format input as HH:MM
const formatTime = (value: string) => {
  const v = value.replace(/\D/g, '').slice(0, 4);
  if (v.length >= 3) {
    return `${v.slice(0, 2)}:${v.slice(2)}`;
  }
  return v;
};

const BRAZILIAN_STATES = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", 
  "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", 
  "RS", "RO", "RR", "SC", "SP", "SE", "TO"
];

export default function Home() {
  const { mutate: generatePdf, isPending } = useGeneratePdf();

  const form = useForm<GeneratePdfRequest>({
    resolver: zodResolver(generatePdfSchema),
    defaultValues: {
      type: "casca",
      data: "",
      horas: "",
      nomeProdutor: "",
      propriedade: "",
      motorista: "",
      placa: "",
      uf: "",
      lote: "",
      numeroCampo: "",
      cultivar: "",
      categoria: "",
      formulario: "",
    },
  });

  const formType = form.watch("type");

  const onSubmit = (data: GeneratePdfRequest) => {
    generatePdf(data, {
      onSuccess: () => {
        form.reset({
          ...form.getValues(),
          nomeProdutor: "",
          propriedade: "",
          motorista: "",
          placa: "",
          lote: "",
          numeroCampo: "",
          cultivar: "",
          categoria: "",
          formulario: "",
        });
      }
    });
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col">
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="w-full border-b border-border/50 bg-background/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary">
            <FileText className="h-6 w-6" />
            <h1 className="text-xl font-bold tracking-tight text-foreground" style={{ fontFamily: 'var(--font-display)' }}>
              Agro<span className="text-primary">Docs</span>
            </h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 z-0">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-3">
            Gerador de Formulários
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto text-lg">
            Preencha os dados abaixo para gerar o PDF formatado automaticamente para impressão.
          </p>
        </div>

        <div className="glass-panel rounded-3xl p-6 sm:p-10">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              {/* Type Selection */}
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel className="text-base">Tipo de Produção</FormLabel>
                    <FormControl>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label 
                          className={cn(
                            "relative flex flex-col items-center gap-3 p-6 cursor-pointer rounded-2xl border-2 transition-all duration-200",
                            "hover:shadow-md hover:-translate-y-0.5",
                            field.value === "casca" 
                              ? "border-primary bg-primary/5 text-primary shadow-sm ring-1 ring-primary/20" 
                              : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:bg-accent/50"
                          )}
                        >
                          <input 
                            type="radio" 
                            className="sr-only" 
                            {...field} 
                            value="casca" 
                            checked={field.value === "casca"}
                          />
                          <Box className={cn("w-8 h-8", field.value === "casca" ? "text-primary" : "text-muted-foreground")} />
                          <div className="text-center">
                            <div className="font-bold text-lg text-foreground">Grão</div>
                            <div className="text-sm mt-1">Formulário de Secagem</div>
                          </div>
                        </label>

                        <label 
                          className={cn(
                            "relative flex flex-col items-center gap-3 p-6 cursor-pointer rounded-2xl border-2 transition-all duration-200",
                            "hover:shadow-md hover:-translate-y-0.5",
                            field.value === "semente" 
                              ? "border-primary bg-primary/5 text-primary shadow-sm ring-1 ring-primary/20" 
                              : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:bg-accent/50"
                          )}
                        >
                          <input 
                            type="radio" 
                            className="sr-only" 
                            {...field} 
                            value="semente" 
                            checked={field.value === "semente"}
                          />
                          <Leaf className={cn("w-8 h-8", field.value === "semente" ? "text-primary" : "text-muted-foreground")} />
                          <div className="text-center">
                            <div className="font-bold text-lg text-foreground">Semente</div>
                            <div className="text-sm mt-1">Checklist de Produção</div>
                          </div>
                        </label>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="w-full h-px bg-border/60" />

              {/* Base Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="data"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input 
                            type="date"
                            className="pl-10 h-12 rounded-xl bg-background/50" 
                            {...field} 
                            onChange={(e) => {
                              const date = e.target.value; // YYYY-MM-DD
                              if (!date) return field.onChange("");
                              const [y, m, d] = date.split('-');
                              field.onChange(`${d}/${m}/${y}`);
                            }}
                            value={field.value ? field.value.split('/').reverse().join('-') : ""}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="horas"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Hora</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Clock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input 
                            type="time"
                            className="pl-10 h-12 rounded-xl bg-background/50" 
                            {...field} 
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="nomeProdutor"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Nome do Produtor</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: João da Silva" className="h-12 rounded-xl bg-background/50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="propriedade"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Propriedade</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input placeholder="Nome da fazenda ou local" className="pl-10 h-12 rounded-xl bg-background/50" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="motorista"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Motorista</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Truck className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input placeholder="Nome do motorista" className="pl-10 h-12 rounded-xl bg-background/50" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="placa"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Placa</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="AAA-0000" 
                            className="h-12 rounded-xl bg-background/50 uppercase" 
                            {...field} 
                            onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="uf"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>UF</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-12 rounded-xl bg-background/50">
                              <SelectValue placeholder="Estado" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {BRAZILIAN_STATES.map((state) => (
                              <SelectItem key={state} value={state}>
                                {state}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="lote"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Lote</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Hash className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input placeholder="Identificação do lote" className="pl-10 h-12 rounded-xl bg-background/50" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Conditional Semente Fields */}
              {formType === "semente" && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="w-full h-px bg-border/60" />
                  <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                    <Leaf className="w-5 h-5 text-primary" />
                    Dados Específicos para Semente
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="numeroCampo"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Número do Campo</FormLabel>
                          <FormControl>
                            <Input placeholder="Ex: 001" className="h-12 rounded-xl bg-background/50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="cultivar"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cultivar</FormLabel>
                          <FormControl>
                            <Input placeholder="Identificação da cultivar" className="h-12 rounded-xl bg-background/50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="categoria"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Categoria</FormLabel>
                          <FormControl>
                            <Input placeholder="Ex: C1, C2, S1" className="h-12 rounded-xl bg-background/50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="formulario"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nº do Formulário</FormLabel>
                          <FormControl>
                            <Input placeholder="Número de referência" className="h-12 rounded-xl bg-background/50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              )}

              <div className="pt-4">
                <Button 
                  type="submit" 
                  className="w-full h-14 text-lg rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:-translate-y-1"
                  disabled={isPending}
                >
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Gerando PDF...
                    </>
                  ) : (
                    <>
                      <FileText className="mr-2 h-5 w-5" />
                      Gerar Documento PDF
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </main>
    </div>
  );
}
