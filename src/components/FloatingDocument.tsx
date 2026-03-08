import { motion } from "framer-motion";

export const FloatingDocument = () => {
  return (
    <div className="relative w-full h-[400px] md:h-[500px] flex items-center justify-center" style={{ perspective: "1200px" }}>
      {/* Glow orbs */}
      <motion.div
        className="absolute w-32 h-32 rounded-full bg-primary/20 blur-3xl"
        style={{ top: "10%", right: "15%" }}
        animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute w-24 h-24 rounded-full bg-secondary/20 blur-3xl"
        style={{ bottom: "15%", left: "10%" }}
        animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      />

      {/* Shadow document behind */}
      <motion.div
        className="absolute w-[220px] h-[300px] md:w-[260px] md:h-[350px] rounded-lg bg-muted/30 border border-border/30"
        style={{ transformStyle: "preserve-3d" }}
        animate={{
          rotateY: [2, -2, 2],
          rotateX: [-1, 1, -1],
          x: [6, 8, 6],
          y: [6, 8, 6],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Main document */}
      <motion.div
        className="relative w-[220px] h-[300px] md:w-[260px] md:h-[350px] rounded-lg bg-white shadow-2xl shadow-primary/10 overflow-hidden"
        style={{ transformStyle: "preserve-3d" }}
        animate={{
          rotateY: [-3, 3, -3],
          rotateX: [2, -2, 2],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* Paper content simulation */}
        <div className="p-5 md:p-6 space-y-3">
          {/* Title line */}
          <motion.div
            className="h-3 w-3/5 mx-auto rounded-full"
            style={{ backgroundColor: "hsl(var(--primary))" }}
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 3, repeat: Infinity }}
          />

          {/* Subtitle */}
          <div className="h-1.5 w-2/5 mx-auto rounded-full bg-gray-300" />

          <div className="h-px w-full bg-gray-200 my-2" />

          {/* Text lines */}
          {[0.9, 0.95, 0.85, 0.92, 0.88, 0.75, 0.93, 0.6, 0.95, 0.82, 0.9, 0.7].map((w, i) => (
            <motion.div
              key={i}
              className="h-1.5 rounded-full bg-gray-200"
              style={{ width: `${w * 100}%` }}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.08, duration: 0.4 }}
            />
          ))}
        </div>

        {/* Shine effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-transparent pointer-events-none"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>

      {/* Floating badges */}
      <motion.div
        className="absolute top-[15%] right-[5%] md:right-[10%] px-3 py-1.5 rounded-full bg-card border border-border text-xs font-medium text-success shadow-lg"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        ✓ Plagiarism: 12%
      </motion.div>

      <motion.div
        className="absolute bottom-[20%] left-[2%] md:left-[8%] px-3 py-1.5 rounded-full bg-card border border-border text-xs font-medium text-secondary shadow-lg"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
      >
        🧠 AI Score: 11%
      </motion.div>

      <motion.div
        className="absolute bottom-[8%] right-[8%] md:right-[15%] px-3 py-1.5 rounded-full bg-card border border-border text-xs font-medium text-primary shadow-lg"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      >
        📄 IEEE Format
      </motion.div>
    </div>
  );
};
