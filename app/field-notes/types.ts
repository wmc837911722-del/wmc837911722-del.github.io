export type Story = {
  role: string;
  lead: string;
  chapters: {
    title: string;
    paragraphs: string[];
    table?: {
      caption: string;
      columns: [string, string, string];
      rows: [string, string, string][];
    };
  }[];
  checks: [question: string, answer: string][];
  lesson: string;
  evidence: string;
};
