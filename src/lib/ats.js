import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import mammoth from "mammoth/mammoth.browser";
import { createWorker } from "tesseract.js";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const SKILL_CATALOG = [
  "javascript","typescript","react","next.js","vue","angular","node.js","python","java","c++","c#",".net","php","laravel","golang","sql","postgresql","mysql","mongodb","redis","rest api","graphql","html","css","tailwind","bootstrap","figma","ui/ux","ux research","git","github","docker","kubernetes","aws","azure","gcp","linux","power bi","tableau","excel","power query","power automate","sap","accounting","tax","pph","ppn","financial analysis","data analysis","machine learning","deep learning","tensorflow","pytorch","pandas","numpy","scikit-learn","communication","project management","leadership","problem solving","agile","scrum","testing","jest","playwright","seo","digital marketing","content strategy","salesforce","crm","recruitment","hris","payroll"
];

const normalize = (value = "") => value.toLowerCase().replace(/[\u2010-\u2015]/g, "-");
const unique = (items) => [...new Set(items.filter(Boolean))];

function extractSection(text, headings) {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((line) => headings.includes(line.trim().toLowerCase().replace(/[:\-]+$/, "")));
  if (start < 0) return "";
  const stop = /^(education|academic|skills|technical skills|certifications?|projects?|professional summary|profile|work experience|employment|languages?|references?)\s*[:\-]?$/i;
  const result = [];
  for (const line of lines.slice(start + 1)) {
    if (stop.test(line.trim())) break;
    result.push(line);
  }
  return result.join("\n").trim();
}

function inferEducation(text) {
  const value = normalize(text);
  if (/ph\.?d|doctor of philosophy/.test(value)) return "PhD";
  if (/master|magister|\bs2\b|m\.sc|mba/.test(value)) return "Master's";
  if (/bachelor|sarjana|\bs1\b|s\.kom|s\.t|s\.e/.test(value)) return "Bachelor's";
  if (/diploma|\bd3\b|\bd4\b/.test(value)) return "Diploma";
  if (/high school|senior high|sma|smk/.test(value)) return "High School";
  return "Not specified";
}

function inferExperienceYears(text) {
  const value = normalize(text);
  const explicit = value.match(/(\d+(?:[.,]\d+)?)\s*\+?\s*(?:years?|yrs?)\s+(?:of\s+)?experience/);
  if (explicit) return Number(explicit[1].replace(",", "."));
  const years = [...value.matchAll(/20\d{2}/g)].map((match) => Number(match[0])).filter(Boolean);
  if (years.length < 2) return 0;
  return Math.max(1, Math.min(20, new Date().getFullYear() - Math.min(...years)));
}

export function parseResumeText(rawText, fileName) {
  const text = rawText.replace(/\u0000/g, " ").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || "";
  const phone = text.match(/(?:\+?\d[\d\s().-]{7,}\d)/)?.[0]?.replace(/\s+/g, " ").trim() || "";
  const linkedin = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/[^\s)]+/i)?.[0] || "";
  const github = text.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[^\s)]+/i)?.[0] || "";
  const nameLine = lines.find((line) => line.length > 3 && line.length < 55 && !/resume|curriculum|vitae|profile|contact|objective/i.test(line) && !line.includes("@") && !/\d{4}/.test(line));
  const name = nameLine || fileName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
  const normalizedText = normalize(text);
  const skills = SKILL_CATALOG.filter((skill) => normalizedText.includes(skill));
  const experienceText = extractSection(text, ["work experience", "professional experience", "employment history", "experience"]);
  const educationText = extractSection(text, ["education", "academic background", "educational background"]);
  const projectsText = extractSection(text, ["projects", "selected projects", "project experience"]);
  const certificationsText = extractSection(text, ["certifications", "certificates", "licenses"]);
  const summary = extractSection(text, ["professional summary", "summary", "profile", "objective"]);
  const completeness = [name, email, phone, skills.length, educationText, experienceText].filter(Boolean).length / 6;
  return {
    name, email, phone, linkedin, github, summary: summary.slice(0, 500),
    education: inferEducation(educationText || text), educationText: educationText.slice(0, 1200),
    experienceText: experienceText.slice(0, 1800), projectsText: projectsText.slice(0, 1200),
    certificationsText: certificationsText.slice(0, 800), experienceYears: inferExperienceYears(text),
    skills: unique(skills), completeness: Math.round(completeness * 100), rawText: text.slice(0, 18000)
  };
}

async function readPdf(file, onProgress) {
  const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  let text = "";
  const canvases = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    text += content.items.map((item) => item.str || "").join(" ") + "\n";
    onProgress?.({ stage: "extract", progress: pageNumber / pdf.numPages, detail: "Reading page " + pageNumber + " of " + pdf.numPages });
    if (pageNumber <= 4) {
      const viewport = page.getViewport({ scale: 1.35 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      await page.render({ canvas, canvasContext: canvas.getContext("2d"), viewport }).promise;
      canvases.push(canvas);
    }
  }
  if (text.replace(/\s/g, "").length > 80) return text;
  if (!canvases.length) throw new Error("No readable text was found in this PDF.");
  const worker = await createWorker("eng+ind");
  let scannedText = "";
  try {
    for (let index = 0; index < canvases.length; index += 1) {
      const result = await worker.recognize(canvases[index]);
      scannedText += result.data.text + "\n";
      onProgress?.({ stage: "ocr", progress: (index + 1) / canvases.length, detail: "OCR page " + (index + 1) + " of " + canvases.length });
    }
  } finally {
    await worker.terminate();
  }
  return scannedText;
}

export async function readResumeFile(file, onProgress) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (!["pdf", "docx"].includes(extension)) throw new Error("Only PDF and DOCX files are supported.");
  if (file.size > 12 * 1024 * 1024) throw new Error("File exceeds the 12 MB limit.");
  let text = "";
  if (extension === "pdf") text = await readPdf(file, onProgress);
  if (extension === "docx") {
    onProgress?.({ stage: "extract", progress: 0.35, detail: "Reading Word document" });
    text = (await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })).value;
  }
  if (text.replace(/\s/g, "").length < 25) throw new Error("Not enough readable text was found. Check the document or try a clearer scan.");
  onProgress?.({ stage: "complete", progress: 1, detail: "Resume ready" });
  return parseResumeText(text, file.name);
}

export function scoreCandidate(candidate, job) {
  if (!job) return { total: 0, breakdown: [], matchedSkills: [], missingSkills: [] };
  const skills = (candidate.skills || []).map(normalize);
  const required = (job.requiredSkills || []).map(normalize);
  const preferred = (job.preferredSkills || []).map(normalize);
  const matchedRequired = required.filter((skill) => skills.includes(skill));
  const matchedPreferred = preferred.filter((skill) => skills.includes(skill));
  const matchedSkills = unique([...matchedRequired, ...matchedPreferred]);
  const missingSkills = required.filter((skill) => !skills.includes(skill));
  const skillScore = required.length ? (matchedRequired.length / required.length) * 80 + (preferred.length ? (matchedPreferred.length / preferred.length) * 20 : 20) : 100;
  const minimum = Number(job.minExperience || 0);
  const experienceScore = minimum ? Math.min(100, ((candidate.experienceYears || 0) / minimum) * 100) : 100;
  const rank = { "Not specified": 0, "High School": 1, Diploma: 2, "Bachelor's": 3, "Master's": 4, PhD: 5 };
  const candidateLevel = rank[candidate.education] || 0;
  const jobLevel = rank[job.educationLevel] || 0;
  const educationScore = jobLevel ? Math.min(100, (candidateLevel / jobLevel) * 100) : 100;
  const portfolioScore = candidate.github || candidate.linkedin || candidate.projectsText ? 100 : 40;
  const completenessScore = candidate.completeness || 0;
  const total = Math.round(skillScore * 0.4 + experienceScore * 0.3 + educationScore * 0.15 + portfolioScore * 0.1 + completenessScore * 0.05);
  return {
    total, matchedSkills, missingSkills,
    breakdown: [
      { label: "Skills match", score: Math.round(skillScore), weight: "40%" },
      { label: "Relevant experience", score: Math.round(experienceScore), weight: "30%" },
      { label: "Education", score: Math.round(educationScore), weight: "15%" },
      { label: "Project & portfolio", score: Math.round(portfolioScore), weight: "10%" },
      { label: "CV completeness", score: completenessScore, weight: "5%" }
    ]
  };
}
