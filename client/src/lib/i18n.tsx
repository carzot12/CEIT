import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Language = "en" | "de";

const translations = {
  en: {
    // Navigation
    dashboard: "Dashboard",
    myInternships: "My Internships",
    timeTracking: "Time Tracking",
    dailyLogbook: "Daily Logbook",
    todos: "Todos",
    vocabulary: "Vocabulary",
    settings: "Settings",
    signOut: "Sign Out",
    
    // Header
    noInternshipYet: "No internship created yet",
    countdown: "Countdown",
    daysRemaining: "days remaining",
    lastDay: "Last day of internship!",
    internshipEnded: "Internship ended",
    daysAgo: "days ago",
    
    // Projects
    newInternship: "New Internship",
    active: "Active",
    completed: "Completed",
    archived: "Archived",
    noActiveInternships: "No Active Internships",
    startByCreating: "Start by creating your first internship project.",
    noCompletedInternships: "No Completed Internships",
    completedWillAppear: "Completed internships will appear here.",
    noArchivedInternships: "No Archived Internships",
    archivedWillAppear: "Archived internships will appear here.",
    
    // Forms
    internshipTitle: "Internship Title",
    companyName: "Company Name",
    constructionSite: "Construction Site",
    companyAddress: "Company Address",
    phone: "Phone",
    email: "Email",
    cityLocation: "City / Location",
    startDate: "Start Date",
    endDate: "End Date",
    optional: "optional",
    cancel: "Cancel",
    save: "Save",
    create: "Create",
    edit: "Edit",
    delete: "Delete",
    
    // Time Tracking
    trackYourHours: "Track your working hours and breaks",
    addEntry: "Add Entry",
    date: "Date",
    start: "Start",
    end: "End",
    break: "Break",
    hours: "Hours",
    overtime: "Overtime",
    notes: "Notes",
    
    // Todos
    addTodo: "Add Todo",
    title: "Title",
    priority: "Priority",
    dueDate: "Due Date",
    low: "Low",
    medium: "Medium",
    high: "High",
    
    // Daily Log
    whatDidYouLearn: "What did you learn today?",
    challenges: "Challenges faced",
    problems: "Problems encountered",
    generalNotes: "General notes",
    
    // Vocabulary
    word: "Word",
    translation: "Translation",
    description: "Description",
    sourceLanguage: "Source Language",
    targetLanguage: "Target Language",
    
    // Alerts
    noActiveInternshipAlert: "No Active Internship",
    needActiveProject: "You need an active internship project to add and view entries.",
    goToProjects: "Go to Projects",
    
    // Common
    export: "Export",
    print: "Print",
    summary: "Summary",
    complete: "Complete",
    archive: "Archive",
    loading: "Loading...",
    
    // Onboarding
    welcomeToLogbook: "Welcome to the Internship Logbook",
    tellUsAboutYourself: "Please tell us a bit about yourself to get started.",
    firstName: "First Name",
    lastName: "Last Name",
    universitySchool: "University / School",
    studyProgram: "Study Program",
    addInternshipAfter: "You can add your internship details after registration.",
    getStarted: "Get Started",
    profileCompleted: "Profile completed!",
    welcomeMessage: "Welcome to the Internship Logbook.",
    errorSaveProfile: "Could not save your profile.",
    missingInfo: "Missing information",
    enterNames: "Please enter your first and last name.",
  },
  de: {
    // Navigation
    dashboard: "Übersicht",
    myInternships: "Meine Praktika",
    timeTracking: "Zeiterfassung",
    dailyLogbook: "Tageslogbuch",
    todos: "Aufgaben",
    vocabulary: "Vokabeln",
    settings: "Einstellungen",
    signOut: "Abmelden",
    
    // Header
    noInternshipYet: "Noch kein Praktikum angelegt",
    countdown: "Countdown",
    daysRemaining: "Tage verbleibend",
    lastDay: "Letzter Praktikumstag!",
    internshipEnded: "Praktikum beendet vor",
    daysAgo: "Tagen",
    
    // Projects
    newInternship: "Neues Praktikum",
    active: "Aktiv",
    completed: "Abgeschlossen",
    archived: "Archiviert",
    noActiveInternships: "Keine aktiven Praktika",
    startByCreating: "Erstellen Sie Ihr erstes Praktikumsprojekt.",
    noCompletedInternships: "Keine abgeschlossenen Praktika",
    completedWillAppear: "Abgeschlossene Praktika erscheinen hier.",
    noArchivedInternships: "Keine archivierten Praktika",
    archivedWillAppear: "Archivierte Praktika erscheinen hier.",
    
    // Forms
    internshipTitle: "Praktikumstitel",
    companyName: "Firmenname",
    constructionSite: "Baustelle",
    companyAddress: "Firmenadresse",
    phone: "Telefon",
    email: "E-Mail",
    cityLocation: "Stadt / Ort",
    startDate: "Startdatum",
    endDate: "Enddatum",
    optional: "optional",
    cancel: "Abbrechen",
    save: "Speichern",
    create: "Erstellen",
    edit: "Bearbeiten",
    delete: "Löschen",
    
    // Time Tracking
    trackYourHours: "Erfassen Sie Ihre Arbeitszeiten und Pausen",
    addEntry: "Eintrag hinzufügen",
    date: "Datum",
    start: "Beginn",
    end: "Ende",
    break: "Pause",
    hours: "Stunden",
    overtime: "Überstunden",
    notes: "Notizen",
    
    // Todos
    addTodo: "Aufgabe hinzufügen",
    title: "Titel",
    priority: "Priorität",
    dueDate: "Fälligkeitsdatum",
    low: "Niedrig",
    medium: "Mittel",
    high: "Hoch",
    
    // Daily Log
    whatDidYouLearn: "Was haben Sie heute gelernt?",
    challenges: "Herausforderungen",
    problems: "Aufgetretene Probleme",
    generalNotes: "Allgemeine Notizen",
    
    // Vocabulary
    word: "Wort",
    translation: "Übersetzung",
    description: "Beschreibung",
    sourceLanguage: "Ausgangssprache",
    targetLanguage: "Zielsprache",
    
    // Alerts
    noActiveInternshipAlert: "Kein aktives Praktikum",
    needActiveProject: "Sie benötigen ein aktives Praktikum, um Einträge hinzuzufügen und anzuzeigen.",
    goToProjects: "Zu den Projekten",
    
    // Common
    export: "Exportieren",
    print: "Drucken",
    summary: "Zusammenfassung",
    complete: "Abschließen",
    archive: "Archivieren",
    loading: "Laden...",
    
    // Onboarding
    welcomeToLogbook: "Willkommen beim Praktikums-Logbuch",
    tellUsAboutYourself: "Bitte erzählen Sie uns etwas über sich, um loszulegen.",
    firstName: "Vorname",
    lastName: "Nachname",
    universitySchool: "Universität / Schule",
    studyProgram: "Studiengang",
    addInternshipAfter: "Sie können Ihre Praktikumsdetails nach der Registrierung hinzufügen.",
    getStarted: "Los geht's",
    profileCompleted: "Profil abgeschlossen!",
    welcomeMessage: "Willkommen beim Praktikums-Logbuch.",
    errorSaveProfile: "Profil konnte nicht gespeichert werden.",
    missingInfo: "Fehlende Angaben",
    enterNames: "Bitte geben Sie Ihren Vor- und Nachnamen ein.",
  },
};

type TranslationKey = keyof typeof translations.en;

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextType | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("language");
      if (saved === "de" || saved === "en") return saved;
    }
    return "en";
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
  };

  const t = (key: TranslationKey): string => {
    return translations[language][key] || translations.en[key] || key;
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}
