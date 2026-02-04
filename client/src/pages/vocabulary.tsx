import { useState } from "react";
import { Layout } from "@/components/layout";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Languages, Download, Printer, AlertTriangle } from "lucide-react";
import { Link } from "wouter";
import type { Vocabulary, UserProject } from "@shared/schema";

const languages = [
  { code: "de", name: "Deutsch" },
  { code: "en", name: "English" },
  { code: "es", name: "Español" },
  { code: "fr", name: "Français" },
  { code: "it", name: "Italiano" },
  { code: "pt", name: "Português" },
  { code: "tr", name: "Türkçe" },
  { code: "pl", name: "Polski" },
  { code: "ru", name: "Русский" },
  { code: "zh", name: "中文" },
];

export default function VocabularyPage() {
  const { data: vocabulary, isLoading } = useQuery<Vocabulary[]>({
    queryKey: ["/api/vocabulary"],
  });
  const { data: activeProject } = useQuery<UserProject | null>({
    queryKey: ["/api/projects/active"],
  });
  const { toast } = useToast();
  const hasActiveProject = !!activeProject;

  const [word, setWord] = useState("");
  const [translation, setTranslation] = useState("");
  const [description, setDescription] = useState("");
  const [sourceLanguage, setSourceLanguage] = useState("de");
  const [targetLanguage, setTargetLanguage] = useState("en");

  const createVocab = useMutation({
    mutationFn: async (data: { word: string; translation: string; sourceLanguage: string; targetLanguage: string; description: string }) => {
      const res = await apiRequest("POST", "/api/vocabulary", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vocabulary"] });
    },
  });

  const deleteVocab = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/vocabulary/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vocabulary"] });
    },
  });

  const handleAdd = async () => {
    if (!word.trim()) {
      toast({ title: "Please enter a word", variant: "destructive" });
      return;
    }
    try {
      await createVocab.mutateAsync({
        word: word.trim(),
        translation: translation.trim(),
        sourceLanguage,
        targetLanguage,
        description: description.trim(),
      });
      setWord("");
      setTranslation("");
      setDescription("");
      toast({ title: "Vocabulary added successfully" });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add vocabulary",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteVocab.mutateAsync(id);
      toast({ title: "Vocabulary deleted" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete vocabulary",
        variant: "destructive",
      });
    }
  };

  const handleExport = () => {
    if (!vocabulary || vocabulary.length === 0) {
      toast({ title: "No vocabulary to export", variant: "destructive" });
      return;
    }

    const csv = [
      ["Word", "Translation", "Source Language", "Target Language", "Description"].join(";"),
      ...vocabulary.map((v) =>
        [v.word, v.translation || "", v.sourceLanguage, v.targetLanguage, v.description || ""].join(";")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "vocabulary_list.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: "Export successful" });
  };

  const handlePrint = () => {
    if (!vocabulary || vocabulary.length === 0) {
      toast({ title: "No vocabulary to print", variant: "destructive" });
      return;
    }

    const printContent = `
      <html>
        <head>
          <title>Vocabulary List</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #333; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            th { background-color: #f5f5f5; font-weight: bold; }
            tr:nth-child(even) { background-color: #fafafa; }
          </style>
        </head>
        <body>
          <h1>Vocabulary List</h1>
          <table>
            <thead>
              <tr>
                <th>Word</th>
                <th>Translation</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              ${vocabulary.map((v) => `
                <tr>
                  <td>${v.word}</td>
                  <td>${v.translation || "-"}</td>
                  <td>${v.description || "-"}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </body>
      </html>
    `;

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const getLanguageName = (code: string) => {
    return languages.find((l) => l.code === code)?.name || code;
  };

  return (
    <Layout>
      <div className="space-y-8 max-w-4xl mx-auto">
        {!hasActiveProject && (
          <Alert variant="destructive" data-testid="alert-no-project">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>No Active Internship</AlertTitle>
            <AlertDescription>
              You need an active internship project to add and view vocabulary.{" "}
              <Link href="/projects" className="underline font-medium">
                Go to Projects
              </Link>{" "}
              to create or activate one.
            </AlertDescription>
          </Alert>
        )}
        
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold" data-testid="text-page-title">
              Vocabulary <span className="text-gradient">Register</span>
            </h1>
            <p className="text-muted-foreground mt-1">Collect technical terms and translations</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={!vocabulary?.length}
              data-testid="button-export"
            >
              <Download className="mr-2 w-4 h-4" />
              Export
            </Button>
            <Button
              variant="outline"
              onClick={handlePrint}
              disabled={!vocabulary?.length}
              data-testid="button-print"
            >
              <Printer className="mr-2 w-4 h-4" />
              Print
            </Button>
          </div>
        </div>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-xl font-bold">Add New Vocabulary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <label className="text-sm font-medium mb-1.5 block">Languages</label>
                  <div className="flex items-center gap-2">
                    <Select value={sourceLanguage} onValueChange={setSourceLanguage}>
                      <SelectTrigger className="w-full" data-testid="select-source-lang">
                        <SelectValue placeholder="From" />
                      </SelectTrigger>
                      <SelectContent>
                        {languages.map((lang) => (
                          <SelectItem key={lang.code} value={lang.code} data-testid={`select-source-lang-${lang.code}`}>
                            {lang.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Languages className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                      <SelectTrigger className="w-full" data-testid="select-target-lang">
                        <SelectValue placeholder="To" />
                      </SelectTrigger>
                      <SelectContent>
                        {languages.map((lang) => (
                          <SelectItem key={lang.code} value={lang.code} data-testid={`select-target-lang-${lang.code}`}>
                            {lang.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <label className="text-sm font-medium mb-1.5 block">Word</label>
                  <Input
                    placeholder="e.g. Formwork"
                    value={word}
                    onChange={(e) => setWord(e.target.value)}
                    data-testid="input-word"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-sm font-medium mb-1.5 block">Translation</label>
                  <Input
                    placeholder="e.g. Schalung"
                    value={translation}
                    onChange={(e) => setTranslation(e.target.value)}
                    data-testid="input-translation"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-1.5 block">Description (optional)</label>
                <Textarea
                  placeholder="Additional explanation or context..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  data-testid="input-description"
                />
              </div>

              <Button
                onClick={handleAdd}
                disabled={createVocab.isPending}
                className="gradient-primary border-0 w-full md:w-auto"
                data-testid="button-add-vocab"
              >
                <Plus className="mr-2 w-4 h-4" />
                {createVocab.isPending ? "Adding..." : "Add"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center">
              <Languages className="w-3 h-3 text-white" />
            </div>
            <CardTitle className="text-xl font-bold">
              Vocabulary ({vocabulary?.length || 0})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : vocabulary && vocabulary.length > 0 ? (
              <div className="space-y-3" data-testid="list-vocabulary">
                {vocabulary.map((vocab) => (
                  <div
                    key={vocab.id}
                    className="flex items-start gap-4 p-4 border rounded-lg bg-white hover-elevate"
                    data-testid={`vocab-item-${vocab.id}`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-lg" data-testid={`text-word-${vocab.id}`}>
                          {vocab.word}
                        </span>
                        <span className="text-muted-foreground">→</span>
                        <span className="text-lg" data-testid={`text-translation-${vocab.id}`}>
                          {vocab.translation || "-"}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground mb-1">
                        {getLanguageName(vocab.sourceLanguage)} → {getLanguageName(vocab.targetLanguage)}
                      </div>
                      {vocab.description && (
                        <p className="text-sm text-muted-foreground" data-testid={`text-description-${vocab.id}`}>
                          {vocab.description}
                        </p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(vocab.id)}
                      className="text-red-600 flex-shrink-0"
                      data-testid={`button-delete-vocab-${vocab.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Languages className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>No vocabulary yet. Add some above!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
