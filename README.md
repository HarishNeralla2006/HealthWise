# HealthWise 🩺

### Your health. Your routine. One intelligent companion.

HealthWise is an intelligent personal health management platform designed to help people stay consistent with their medications, wellness routines, and daily health activities.

Instead of functioning as a simple reminder application, HealthWise connects **personal health information, medication schedules, wellness activities, adherence tracking, and clinician communication** into one unified experience.

---

## 🌿 What is HealthWise?

Managing health often involves more than remembering medication.

There are prescriptions to follow, activities to remember, routines to maintain, progress to track, and communication with healthcare professionals.

HealthWise brings these pieces together.

```text
                 HEALTHWISE
                     │
          ┌──────────┴──────────┐
          │                     │
       PATIENT              CLINICIAN
          │                     │
          ▼                     ▼
   Health Profile         Patient Overview
          │                     │
          ▼                     ▼
    Medications          Adherence Tracking
          │                     │
          ▼                     ▼
      Reminders           Patient Messages
          │                     │
          ▼                     │
  Wellness Activities ◄─────────┘
          │
          ▼
    Daily Adherence
          │
          ▼
      Health Progress
```

---

## ✨ Core Features

### 💊 Smart Medication Reminders

HealthWise converts medication information into actionable daily reminders.

Each medication can include:

* Medication name
* Dosage
* Frequency
* Scheduled reminder
* Completion tracking

The system turns prescription information into a structured daily routine.

---

### 🌱 Personalized Wellness Activities

HealthWise can generate simple wellness activities based on a user's health profile.

Examples include:

* Walking
* Hydration
* Breathing exercises
* Healthy daily routines
* Other general wellness activities

These activities are intentionally positioned as **wellness support rather than medical treatment**.

---

### 📊 Adherence Tracking

HealthWise tracks whether scheduled activities and medication reminders are completed.

Users can:

* Mark individual reminders complete
* Complete all reminders for a day
* View their adherence percentage
* Track adherence over time
* Review a rolling 7-day adherence history

The application automatically recalculates adherence as tasks are completed.

```text
Today's Routine

✓ Morning Medication
✓ Drink Water
✓ Walk
○ Evening Medication

Adherence
████████░░ 80%
```

---

### 📈 Health Progress

The dashboard provides a quick overview of the user's current health routine.

It includes:

* Health risk indicator
* Current adherence
* Reminder progress
* 7-day adherence history
* Clinician messages

The underlying data model explicitly tracks risk, adherence, reminders, adherence history, and clinician communication.

---

### 🤖 Health Assistant

HealthWise includes a conversational health assistant designed to answer general health questions and provide safe informational guidance.

The assistant is designed with an important boundary:

> HealthWise is not intended to replace a healthcare professional or provide diagnosis or treatment plans.

The application explicitly instructs the assistant to avoid medical diagnosis, medical advice, and treatment plans.

---

### 📋 Prescription-Based Onboarding

New patients can provide prescription information during onboarding.

The system extracts structured information such as:

```text
Medication
   ↓
Dosage
   ↓
Frequency
   ↓
Health Profile
   ↓
Daily Reminders
   ↓
Wellness Activities
```

The extracted prescription structure contains medication information, a health profile, and reasoning for the inferred profile.

---

### 👨‍⚕️ Clinician Portal

HealthWise provides a dedicated clinician experience.

Clinicians can:

* View registered patients
* Monitor patient adherence
* Review patient health information
* Send messages
* Track patient activity

This creates a simple connection between personal health management and clinician oversight.

---

### 💬 Clinician Messaging

Patients can receive messages from clinicians directly inside HealthWise.

Messages include:

* Message content
* Timestamp
* Read/unread state

Patients can mark messages as read, while clinicians can send new messages from the clinician portal.

---

### 🔐 Patient & Clinician Roles

HealthWise supports two user roles:

```text
                    User
                     │
             ┌───────┴───────┐
             ▼               ▼
          Patient         Clinician
             │               │
             ▼               ▼
        HealthWise       Clinician
        Dashboard          Portal
             │               │
        Reminders         Patients
        Adherence         Messages
        Assistant         Monitoring
```

The application's authentication and profile model explicitly distinguishes `patient` and `clinician` users.

---

## 🧠 How HealthWise Works

The core workflow is:

```text
                 User Registration
                        │
                        ▼
                    Onboarding
                        │
                        ▼
               Health / Prescription
                   Information
                        │
                        ▼
              Structured Health Data
                        │
             ┌──────────┴──────────┐
             ▼                     ▼
        Medications          Health Profile
             │                     │
             ▼                     ▼
       Daily Reminders      Wellness Activities
             │                     │
             └──────────┬──────────┘
                        ▼
                  Daily Routine
                        │
                        ▼
                 Task Completion
                        │
                        ▼
                 Adherence Score
                        │
                        ▼
                  Health Progress
```

---

## 🏗️ Architecture

```text
                         HEALTHWISE
                              │
             ┌────────────────┼────────────────┐
             │                │                │
             ▼                ▼                ▼
         Patient          Clinician        Assistant
         Experience       Experience       Experience
             │                │                │
             ▼                ▼                ▼
        Dashboard          Portal          Chatbot
        Reminders          Patients        Questions
        Adherence          Messages
        Profile
             │                │
             └────────────────┼────────────────┘
                              │
                              ▼
                       Application API
                              │
                              ▼
                         Data Layer
                              │
                              ▼
                      Local SQL Database
                              │
                              ▼
                         Local Storage
```

HealthWise uses an in-browser SQL database through SQL.js and persists the database locally using browser storage. The database includes users, patients, reminders, task logs, adherence history, clinician messages, and clinicians.

---

## 🛠️ Technology Stack

### Frontend

* React 19
* TypeScript
* Vite
* HTML
* CSS

### Data Layer

* SQL.js
* SQLite-style relational data
* Browser Local Storage

### Application Architecture

* React component architecture
* Service-based API layer
* Role-based application views
* Client-side persistence

### AI & Intelligent Features

* Health information assistant
* Prescription information extraction
* Wellness activity generation
* Context-aware health interactions

The current project configuration uses React 19, TypeScript, and Vite.

---

## 📁 Project Structure

```text
HealthWise/
│
├── components/
│   ├── common/
│   ├── icons/
│   ├── Auth.tsx
│   ├── Chatbot.tsx
│   ├── ClinicianPortal.tsx
│   ├── Onboarding.tsx
│   ├── OnboardingSuccess.tsx
│   ├── PatientDashboard.tsx
│   ├── PatientNav.tsx
│   └── RemindersPage.tsx
│
├── services/
│   ├── aiService.ts
│   ├── api.ts
│   ├── db.ts
│   └── mockData.ts
│
├── App.tsx
├── index.tsx
├── index.html
├── metadata.json
├── types.ts
├── vite.config.ts
├── tsconfig.json
└── package.json
```

The repository currently follows this component/service structure, with separate patient, clinician, authentication, reminder, chatbot, AI, API, and database modules.

---

## 🚀 Getting Started

### Clone the repository

```bash
git clone https://github.com/HarishNeralla2006/HealthWise.git
cd HealthWise
```

### Install dependencies

```bash
npm install
```

### Start development server

```bash
npm run dev
```

Then open the local Vite development URL shown in your terminal.

---

## 📜 Available Scripts

### Development

```bash
npm run dev
```

Starts the development server.

### Production Build

```bash
npm run build
```

Creates the production build.

### Preview

```bash
npm run preview
```

Runs the production build locally for preview.

These are the scripts currently defined in the repository.

---

## 🌐 Live Demo

**HealthWise:**
https://health-wise-one.vercel.app/

The current repository links to the deployed HealthWise application on Vercel.

---

## 🔄 User Journey

### Patient

```text
Sign Up
  ↓
Onboarding
  ↓
Enter Prescription / Health Information
  ↓
Health Profile
  ↓
Medication & Wellness Reminders
  ↓
Daily Completion
  ↓
Adherence Tracking
  ↓
Health Progress
  ↓
Clinician Communication
```

### Clinician

```text
Sign Up
  ↓
Clinician Portal
  ↓
View Patients
  ↓
Review Adherence
  ↓
Send Messages
  ↓
Support Patient Progress
```

---

## 🎯 Why HealthWise?

Traditional reminder applications answer one question:

> "When should I do this?"

HealthWise aims to answer a broader question:

> "How can I consistently manage my health routine?"

That distinction turns a basic reminder system into a more complete personal health management experience.

---

## 🔮 Future Roadmap

* [ ] Real medication notification system
* [ ] Push notifications
* [ ] Medication history
* [ ] Advanced adherence analytics
* [ ] Long-term health trends
* [ ] Doctor appointment management
* [ ] Secure cloud synchronization
* [ ] Mobile application
* [ ] Wearable integration
* [ ] Health data export
* [ ] Multi-language support
* [ ] Accessibility improvements
* [ ] Stronger authentication and security
* [ ] Production-grade backend
* [ ] Automated testing

---

## ⚠️ Disclaimer

HealthWise is a software project and should not be used as a replacement for professional medical care.

The health assistant is intended for general informational and wellness support. Users should consult qualified healthcare professionals for diagnosis, treatment decisions, medication changes, or urgent medical concerns.

---

## 👨‍💻 Author

### Harish Neralla

Computer Science & Engineering

GitHub:
https://github.com/HarishNeralla2006/

---

## ⭐ HealthWise

> **Better routines. Better awareness. Better health management.**
