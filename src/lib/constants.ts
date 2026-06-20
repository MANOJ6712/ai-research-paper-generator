export const TEMPLATES = ["IEEE", "Springer", "Elsevier", "ACM", "Generic Academic"];
export const CITATION_STYLES = ["IEEE", "APA", "MLA", "Harvard", "Chicago"];
export const FONTS = ["Times New Roman", "Arial", "Garamond", "Georgia", "Calibri"];

export const PAPER_SECTIONS = [
  { key: "abstract", heading: "Abstract", numberedHeading: "Abstract" },
  { key: "introduction", heading: "Introduction", numberedHeading: "1. Introduction" },
  { key: "literature_review", heading: "Literature Review", numberedHeading: "2. Literature Review" },
  { key: "methodology", heading: "Methodology", numberedHeading: "3. Methodology" },
  { key: "implementation", heading: "Implementation", numberedHeading: "4. Implementation" },
  { key: "results", heading: "Results and Discussion", numberedHeading: "5. Results and Discussion" },
  { key: "conclusion", heading: "Conclusion", numberedHeading: "6. Conclusion" },
  { key: "future_work", heading: "Future Work", numberedHeading: "7. Future Work" },
  { key: "references_list", heading: "References", numberedHeading: "References" },
] as const;

export type PaperSectionKey = (typeof PAPER_SECTIONS)[number]["key"];
