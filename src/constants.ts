import { Subject } from "./types";

export const SUBJECTS: Subject[] = [
  { 
    id: "comp-sci", 
    name: "Computer Science", 
    category: "STEM",
    topics: ["Data Representation", "Computer Systems", "Networks", "Security", "Ethical/Legal/Environmental", "Algorithms", "Programming", "Databases"],
    papers: ["Paper 1: Principles of Computer Science", "Paper 2: Application of Computational Thinking"]
  },
  { 
    id: "maths", 
    name: "Mathematics", 
    category: "STEM",
    topics: ["Number", "Algebra", "Ratio/Proportion", "Geometry", "Probability", "Statistics", "Trigonometry", "Circle Theorems"],
    papers: ["Paper 1 (Non-Calculator)", "Paper 2 (Calculator)", "Paper 3 (Calculator)"]
  },
  { 
    id: "physics", 
    name: "Physics", 
    category: "STEM", 
    topics: ["Energy", "Electricity", "Particle Model", "Atomic Structure", "Forces", "Waves", "Magnetism", "Space Physics"],
    papers: ["Paper 1", "Paper 2"]
  },
  { 
    id: "chemistry", 
    name: "Chemistry", 
    category: "STEM",
    topics: ["Atomic Structure", "Bonding", "Quantitative Chemistry", "Chemical Changes", "Energy Changes", "Organic Chemistry"],
    papers: ["Paper 1", "Paper 2"]
  },
  { 
    id: "biology", 
    name: "Biology", 
    category: "STEM",
    topics: ["Cell Biology", "Organization", "Infection & Response", "Bioenergetics", "Homeostasis", "Inheritance", "Ecology"],
    papers: ["Paper 1", "Paper 2"]
  },
  { 
    id: "history", 
    name: "History", 
    category: "Humanities",
    topics: ["Medicine Through Time", "Elizabethan England", "Cold War", "Weimar & Nazi Germany", "American West"],
    papers: ["Paper 1: Thematic", "Paper 2: Period Studies", "Paper 3: Modern Depth Study"]
  },
  { 
    id: "business", 
    name: "Business Studies", 
    category: "Social Sciences", 
    topics: ["Business Activity", "Marketing", "People", "Operations", "Finance"] 
  },
];

export const CATEGORIES = ["STEM", "Humanities", "Social Sciences", "Languages", "Arts"];
