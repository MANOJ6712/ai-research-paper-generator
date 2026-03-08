import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AppSidebar } from "@/components/AppSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { motion } from "framer-motion";
import { PageTransition, staggerContainer, staggerItem } from "@/components/MotionWrappers";

const TEMPLATES = ["IEEE", "Springer", "Elsevier", "ACM", "Generic Academic"];
const CITATION_STYLES = ["IEEE", "APA", "MLA", "Harvard", "Chicago"];
const FONTS = ["Times New Roman", "Arial", "Garamond", "Georgia", "Calibri"];

const Settings = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*").eq("id", user!.id).single();
      return data;
    },
    enabled: !!user,
  });

  const [apiKey, setApiKey] = useState("");
  const [testStatus, setTestStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [fullName, setFullName] = useState("");
  const [defaultTemplate, setDefaultTemplate] = useState("IEEE");
  const [defaultCitation, setDefaultCitation] = useState("IEEE");
  const [defaultFont, setDefaultFont] = useState("Times New Roman");
  const [defaultFontSize, setDefaultFontSize] = useState(12);

  useEffect(() => {
    if (profile) {
      setApiKey(profile.gemini_api_key || "");
      setFullName(profile.full_name || "");
      setDefaultTemplate(profile.default_template || "IEEE");
      setDefaultCitation(profile.default_citation_style || "IEEE");
      setDefaultFont(profile.default_font || "Times New Roman");
      setDefaultFontSize(profile.default_font_size || 12);
    }
  }, [profile]);

  const saveProfile = useMutation({
    mutationFn: async (updates: Record<string, any>) => {
      const { error } = await supabase.from("profiles").update(updates).eq("id", user!.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast({ title: "Settings saved!" });
    },
    onError: (err: any) => {
      toast({ title: "Failed to save", description: err.message, variant: "destructive" });
    },
  });

  const testApiKey = async () => {
    setTestStatus("loading");
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: "Say hello" }] }] }),
        }
      );
      setTestStatus(res.ok ? "success" : "error");
    } catch {
      setTestStatus("error");
    }
  };

  const handleDeleteAccount = async () => {
    await supabase.from("papers").delete().eq("user_id", user!.id);
    await supabase.from("feedback").delete().eq("user_id", user!.id);
    await supabase.from("profiles").delete().eq("id", user!.id);
    await signOut();
  };

  if (isLoading) {
    return (
      <AppSidebar>
        <div className="p-8 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      </AppSidebar>
    );
  }

  return (
    <AppSidebar>
      <PageTransition className="p-6 lg:p-8 space-y-6 max-w-2xl">
        <motion.h1
          className="font-heading text-3xl font-bold"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          Settings
        </motion.h1>

        <motion.div
          className="space-y-6"
          initial="initial"
          animate="animate"
          variants={staggerContainer}
        >
          {/* API Key */}
          <motion.div variants={staggerItem}>
            <Card className="bg-card border-border">
              <CardHeader><CardTitle className="text-lg">Google Gemini API Key</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <Input
                  type="password"
                  value={apiKey}
                  onChange={(e) => { setApiKey(e.target.value); setTestStatus("idle"); }}
                  placeholder="AIza..."
                />
                <p className="text-xs text-muted-foreground">
                  Get your free API key at{" "}
                  <a href="https://aistudio.google.com" target="_blank" rel="noreferrer" className="text-primary hover:underline">
                    aistudio.google.com
                  </a>
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={testApiKey} disabled={!apiKey || testStatus === "loading"}>
                    {testStatus === "loading" ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                    Test Connection
                  </Button>
                  {testStatus === "success" && <span className="flex items-center gap-1 text-sm text-success"><CheckCircle className="h-4 w-4" /> Connected</span>}
                  {testStatus === "error" && <span className="flex items-center gap-1 text-sm text-destructive"><XCircle className="h-4 w-4" /> Failed</span>}
                </div>
                <Button onClick={() => saveProfile.mutate({ gemini_api_key: apiKey })} disabled={saveProfile.isPending}>
                  Save API Key
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Defaults */}
          <motion.div variants={staggerItem}>
            <Card className="bg-card border-border">
              <CardHeader><CardTitle className="text-lg">Default Paper Settings</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Template</label>
                  <Select value={defaultTemplate} onValueChange={setDefaultTemplate}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{TEMPLATES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Citation Style</label>
                  <Select value={defaultCitation} onValueChange={setDefaultCitation}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{CITATION_STYLES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Font</label>
                  <Select value={defaultFont} onValueChange={setDefaultFont}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{FONTS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Font Size</label>
                  <div className="flex gap-2">
                    {[10, 11, 12].map((s) => (
                      <Button key={s} variant={defaultFontSize === s ? "default" : "outline"} size="sm" onClick={() => setDefaultFontSize(s)}>
                        {s}pt
                      </Button>
                    ))}
                  </div>
                </div>
                <Button onClick={() => saveProfile.mutate({
                  default_template: defaultTemplate,
                  default_citation_style: defaultCitation,
                  default_font: defaultFont,
                  default_font_size: defaultFontSize,
                })} disabled={saveProfile.isPending}>
                  Save Defaults
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Account */}
          <motion.div variants={staggerItem}>
            <Card className="bg-card border-border">
              <CardHeader><CardTitle className="text-lg">Account</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Display Name</label>
                  <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Email</label>
                  <Input value={user?.email || ""} disabled />
                </div>
                <Button onClick={() => saveProfile.mutate({ full_name: fullName })} disabled={saveProfile.isPending}>
                  Update Profile
                </Button>
                <div className="border-t border-border pt-4 mt-4">
                  <p className="text-sm text-destructive font-medium mb-2">Danger Zone</p>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="destructive">Delete Account</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Are you sure?</DialogTitle>
                        <DialogDescription>
                          This will permanently delete all your papers, feedback, and account data. This action cannot be undone.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button variant="destructive" onClick={handleDeleteAccount}>Yes, delete my account</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </PageTransition>
    </AppSidebar>
  );
};

export default Settings;
