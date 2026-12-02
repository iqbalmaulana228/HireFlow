# HireFlow

HireFlow is a React recruitment workspace with browser-based ATS resume parsing, explainable job matching, candidate management, and a hiring pipeline.

## Included

- Recruitment overview, job openings, candidate database, pipeline, interview schedule, and reports.
- PDF and DOCX resume intake with structured candidate extraction.
- Scanned PDF OCR using Tesseract.js with English and Indonesian language packs.
- Weighted match score: skills (40%), experience (30%), education (15%), project and portfolio (10%), and CV completeness (5%).
- Candidate profile review with extracted text, detected skills, missing required skills, and editable recruitment stage.
- CSV export for candidate records.
- Responsive desktop and mobile layout.

## Development

- Node.js 22+
- npm

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Data and privacy boundary

This first release is a browser-based MVP. Candidate records and extracted resume text are stored in the current browser's local storage. Original uploaded files are processed in the browser and are not uploaded to a server. Records are not synchronized between users or devices. A production multi-user deployment should add authenticated API access, PostgreSQL persistence, private object storage, server-side authorization, audit logging, retention controls, and organization-approved AI processing before handling real candidate data.

ATS match scores are decision-support signals, not automated hiring decisions. Recruiters should verify extracted fields and review the original resume before changing a candidate's stage. Protected or sensitive personal attributes are not used for candidate scoring.

## Supported documents

- PDF (text extraction; OCR fallback for scanned PDFs, up to four pages in the OCR rendering path)
- DOCX

Maximum file size: 12 MB per file.
