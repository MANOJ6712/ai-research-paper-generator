import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, Sparkles, ShieldCheck, ArrowRight, FileText } from "lucide-react";
import { motion } from "framer-motion";
import { PageTransition, StaggerGrid, StaggerItem, HoverCard, fadeInUp, staggerContainer, staggerItem } from "@/components/MotionWrappers";
import { FloatingDocument } from "@/components/FloatingDocument";

const steps = [
  { icon: "📁", label: "Upload ZIP" },
  { icon: "🔍", label: "Analyze Code" },
  { icon: "✍️", label: "Write Paper" },
  { icon: "🔄", label: "Reduce Plagiarism" },
  { icon: "📄", label: "Download Paper" },
];

const features = [
  {
    icon: Upload,
    title: "Upload Any Project",
    desc: "Upload your source code as a ZIP file. Supports Python, JavaScript, Java, C++, and 20+ languages.",
  },
  {
    icon: Sparkles,
    title: "AI-Powered Writing",
    desc: "Google Gemini analyzes your code and writes a complete IEEE/Springer format research paper automatically.",
  },
  {
    icon: ShieldCheck,
    title: "Low Detection Scores",
    desc: "Multi-pass rewriting keeps plagiarism below 15% and AI detection below 15% through humanization techniques.",
  },
];

const stats = [
  { value: "500+", label: "Papers Generated" },
  { value: "< 15%", label: "Plagiarism Score" },
  { value: "< 15%", label: "AI Detection" },
  { value: "7", label: "Paper Templates" },
];

const Landing = () => {
  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <motion.header
          className="border-b border-border"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="container mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-7 w-7 text-primary" />
              <span className="font-heading text-xl font-bold">AI Research Paper Generator</span>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="ghost" asChild>
                <Link to="/login">Sign In</Link>
              </Button>
              <Button asChild>
                <Link to="/register">Get Started Free</Link>
              </Button>
            </div>
          </div>
        </motion.header>

        {/* Hero */}
        <section className="py-16 md:py-24 px-6">
          <div className="container mx-auto max-w-6xl">
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <motion.div {...fadeInUp}>
                <h1 className="font-heading text-5xl md:text-7xl font-bold mb-6 leading-tight">
                  From Source Code to{" "}
                  <span className="gradient-text">Publication-Ready Paper</span>
                  {" "}in Minutes
                </h1>
                <p className="text-lg text-muted-foreground mb-8 max-w-2xl">
                  Upload your code repository, and our AI generates a complete research paper with
                  literature review, methodology, results, and references — formatted and ready to submit.
                </p>
                <div className="flex items-center gap-4">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button size="lg" asChild className="text-lg px-8 py-6">
                      <Link to="/register">Get Started Free <ArrowRight className="ml-2 h-5 w-5" /></Link>
                    </Button>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button size="lg" variant="outline" asChild className="text-lg px-8 py-6">
                      <Link to="/login">Sign In</Link>
                    </Button>
                  </motion.div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                <FloatingDocument />
              </motion.div>
            </div>

            {/* Pipeline */}
            <motion.div
              className="flex flex-wrap items-center justify-center gap-2 md:gap-4 mt-16"
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
              variants={staggerContainer}
            >
              {steps.map((step, i) => (
                <motion.div key={step.label} className="flex items-center gap-2 md:gap-4" variants={staggerItem}>
                  <HoverCard>
                    <div className="flex flex-col items-center gap-2 bg-card border border-border rounded-xl px-4 py-4 min-w-[120px]">
                      <span className="text-2xl">{step.icon}</span>
                      <span className="text-sm font-medium">{step.label}</span>
                    </div>
                  </HoverCard>
                  {i < steps.length - 1 && (
                    <motion.div
                      initial={{ opacity: 0, scaleX: 0 }}
                      animate={{ opacity: 1, scaleX: 1 }}
                      transition={{ delay: 0.3 + i * 0.1 }}
                    >
                      <ArrowRight className="h-5 w-5 text-muted-foreground hidden md:block" />
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20 px-6 border-t border-border">
          <div className="container mx-auto max-w-5xl">
            <motion.h2
              className="font-heading text-3xl font-bold text-center mb-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              How It Works
            </motion.h2>
            <StaggerGrid className="grid md:grid-cols-3 gap-6">
              {features.map((f) => (
                <StaggerItem key={f.title}>
                  <HoverCard>
                    <Card className="bg-card border-border h-full">
                      <CardContent className="pt-6">
                        <motion.div
                          whileHover={{ rotate: [0, -10, 10, 0] }}
                          transition={{ duration: 0.5 }}
                        >
                          <f.icon className="h-10 w-10 text-primary mb-4" />
                        </motion.div>
                        <h3 className="font-heading text-xl font-semibold mb-2">{f.title}</h3>
                        <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
                      </CardContent>
                    </Card>
                  </HoverCard>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </section>

        {/* Stats */}
        <section className="py-16 px-6 border-t border-border">
          <div className="container mx-auto max-w-4xl">
            <motion.div
              className="grid grid-cols-2 md:grid-cols-4 gap-6"
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
              variants={staggerContainer}
            >
              {stats.map((s) => (
                <motion.div key={s.label} className="text-center" variants={staggerItem}>
                  <motion.p
                    className="font-heading text-3xl font-bold text-primary"
                    whileHover={{ scale: 1.1 }}
                  >
                    {s.value}
                  </motion.p>
                  <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Footer */}
        <motion.footer
          className="border-t border-border py-8 px-6"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <div className="container mx-auto text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} AI Research Paper Generator. All rights reserved.
          </div>
        </motion.footer>
      </div>
    </PageTransition>
  );
};

export default Landing;
