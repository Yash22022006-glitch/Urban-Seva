
import { UtilityBill, Language } from './types';

export const TRANSLATIONS: Record<Language, any> = {
  en: {
    welcome: "Welcome to UrbanSeva",
    tagline: "Your AI-Powered Civic Assistant",
    electricity: "Electricity",
    gas: "Gas Hub",
    water: "Water",
    complaints: "Complaints",
    budget: "Budget Planner",
    aiAssistant: "AI Support",
    login: "Verify & Enter",
    mobileNumber: "Mobile Number",
    viewBill: "View Bill",
    payNow: "Secure Payment",
    recentBills: "Service Bills",
    lodgeComplaint: "Lodge Complaint",
    trackComplaint: "Track Status",
    currentBill: "Current Bill",
    lastMonth: "Last Month",
    history: "Payment History",
    paymentKey: "Activate Payment Gateway (API Key)",
    keyDesc: "Select a paid Google Cloud project to enable pro AI features and secure payments.",
    gasBooking: "Gas Cylinder Booking",
    bookNow: "Book Cylinder",
    selectAgency: "Select Gas Agency"
  },
  hi: {
    welcome: "UrbanSeva में आपका स्वागत है",
    tagline: "आपका एआई-संचालित नागरिक सहायक",
    electricity: "बिजली",
    gas: "गैस हब",
    water: "पानी",
    complaints: "शिकायतें",
    budget: "बजट योजना",
    aiAssistant: "एआई सहायता",
    login: "सत्यापित करें",
    mobileNumber: "मोबाइल नंबर",
    viewBill: "बिल देखें",
    payNow: "सुरक्षित भुगतान",
    recentBills: "सेवा बिल",
    lodgeComplaint: "शिकायत दर्ज करें",
    trackComplaint: "स्थिति ट्रैक करें",
    currentBill: "वर्तमान बिल",
    lastMonth: "पिछले महीने",
    history: "भुगतान इतिहास",
    paymentKey: "पेमेंट गेटवे सक्रिय करें (API Key)",
    keyDesc: "प्रो एआई सुविधाओं और सुरक्षित भुगतान को सक्षम करने के लिए एक भुगतान गूगल क्लाउड प्रोजेक्ट चुनें।",
    gasBooking: "गैस सिलेंडर बुकिंग",
    bookNow: "सिलेंडर बुक करें",
    selectAgency: "गैस एजेंसी चुनें"
  },
  ta: {
    welcome: "UrbanSeva-க்கு வரவேற்கிறோம்",
    tagline: "உங்கள் AI-இயங்கும் குடிமை உதவியாளர்",
    electricity: "மின்சாரம்",
    gas: "எரிவாயு மையம்",
    water: "தண்ணீர்",
    complaints: "புகார்கள்",
    budget: "பட்ஜெட் திட்டமிடுபவர்",
    aiAssistant: "AI ஆதரவு",
    login: "உள்நுழை",
    mobileNumber: "கைபேசி எண்",
    viewBill: "பில் பார்க்க",
    payNow: "பாதுகாப்பான கட்டணம்",
    recentBills: "சேவை பில்கள்",
    lodgeComplaint: "புகார் அளிக்கவும்",
    trackComplaint: "நிலையைக் கண்காணிக்கவும்",
    currentBill: "தற்போதைய பில்",
    lastMonth: "கடந்த மாதம்",
    history: "கட்டண வரலாறு",
    paymentKey: "கட்டண நுழைவாயிலைச் செயல்படுத்தவும்",
    keyDesc: "ப்ரோ AI அம்சங்கள் மற்றும் பாதுகாப்பான கட்டணங்களை இயக்க கட்டண Google கிளவுட் திட்டத்தைத் தேர்ந்தெடுக்கவும்.",
    gasBooking: "கேஸ் சிலிண்டர் முன்பதிவு",
    bookNow: "இப்போதே முன்பதிவு செய்யுங்கள்",
    selectAgency: "ஏஜென்சியைத் தேர்ந்தெடுக்கவும்"
  }
};

export const MOCK_BILLS: UtilityBill[] = [
  { id: '1', type: 'Electricity', amount: 1240, dueDate: '2024-05-15', status: 'Unpaid', month: 'April 2024', consumption: 150 },
  { id: '2', type: 'Gas', amount: 850, dueDate: '2024-05-10', status: 'Paid', month: 'April 2024', consumption: 12 },
  { id: '3', type: 'Water', amount: 320, dueDate: '2024-05-20', status: 'Unpaid', month: 'April 2024', consumption: 25 },
  { id: '4', type: 'Electricity', amount: 1100, dueDate: '2024-04-15', status: 'Paid', month: 'March 2024', consumption: 135 },
  { id: '5', type: 'Electricity', amount: 1450, dueDate: '2024-03-15', status: 'Paid', month: 'February 2024', consumption: 165 },
];

export const COMPLAINT_CATEGORIES = [
  'Garbage Collection',
  'Road Damage',
  'Water Leakage',
  'Street Light Issues',
  'Sanitation Problems',
  'Other'
];

export const GAS_AGENCIES = [
  'Indane Gas',
  'HP Gas',
  'Bharat Gas'
];
