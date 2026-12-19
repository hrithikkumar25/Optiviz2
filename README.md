# Optiviz – AI Career Coach 🚀

Optiviz is a full-stack AI Career Coach platform built with a **Spring Boot 3 (Java 17) REST backend** and a **Next.js + React frontend**. It helps students and professionals build ATS-ready resumes, generate tailored cover letters, explore live industry salary & skill insights, and practice with a proctored Face-to-Face AI Video Interviewer.

---

## ✨ Key Features

- 📄 **Official ATS Resume Builder** – Official (Harvard/FAANG), Modern, and Two-Column A4 CV formats with AI bullet enhancement, Deep ATS Score checker, and instant **PDF** & **Word (.doc)** export.
- ✉️ **AI Cover Letter Studio** – Tailored cover letters with 4 writing tones (`Professional`, `Enthusiastic`, `Executive`, `Concise`), inline editing, copy, and PDF download.
- 📊 **Industry Insights & Skill Match** – Salary range charts, market outlook, growth rates, and personalized **Skill Readiness Match %**.
- 🎥 **Face-to-Face AI Video Interview** – Live animated Male (`Alex`) & Female (`Maya`) AI interviewers, clean PDF/Word CV parsing via Apache PDFBox, voice-only Q&A, Live Coding Pad for coding rounds, and **Fullscreen Anti-Cheat Proctoring** (blocks tab switching & copy/paste).
- 📝 **Live Skill Mock Quiz** – Custom skill selection, difficulty levels, 5–20 questions, and performance trend analytics.
- 🔐 **Authentication** – Email/Password & Google Sign-In backed by Spring Boot + persistent session cookies.

---

## 🛠️ Tech Stack

**Frontend:**
- Next.js (App Router)
- React
- Tailwind CSS & ShadCN UI
- jsPDF (PDF & Word `.doc` Export)

**Backend:**
- Java 17
- Spring Boot 3.3.5 (Spring Web REST APIs)
- Spring Data JPA / Hibernate
- Apache PDFBox (CV PDF Parsing)

**Database:**
- H2 File Database (`./backend/data/optivizdb`, persistent, zero external setup)

**Authentication:**
- Spring Boot Auth API + Signed Session Cookies & Google OAuth 2.0

**AI Engine:**
- Google Gemini API (`gemini-2.5-flash`) with intelligent local AI fallback

---

## 📦 Steps to Clone and Run Locally

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/hrithikkumar25/Optiviz2.git
cd Optiviz2
```

### 2️⃣ Start the Spring Boot Backend (Port `8080`)
```bash
cd backend
mvn spring-boot:run
```
*(Or build the JAR with `mvn package -DskipTests` and run `java -jar target/optiviz-backend-1.0.0.jar`.)*

### 3️⃣ Start the Next.js Frontend (Port `3000`)
In a second terminal from the project root:
```bash
npm install --legacy-peer-deps
npm run build
npm run start
```

Open **http://localhost:3000** in Google Chrome or Microsoft Edge.

### Optional `.env` Variables
```env
SPRING_BOOT_URL=http://localhost:8080
GEMINI_API_KEY=your_gemini_api_key
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```
