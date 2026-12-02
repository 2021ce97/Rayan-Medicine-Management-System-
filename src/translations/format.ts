import type { Language, SaleTransaction } from '../types';
import { translations } from './index';

export const localeFor = (language: Language) => ({ en: 'en-AF', da: 'fa-AF', ps: 'ps-AF' })[language];

const paymentKeys = { Cash: 'posMethodCash', Bank: 'posMethodBank', Sarafi: 'posMethodSarafi', Credit: 'posMethodCredit' } as const;
export const paymentLabel = (method: SaleTransaction['paymentMethod'], language: Language) => translations[language][paymentKeys[method]] ?? method;
export const customerLabel = (name: string, language: Language) => name === 'Walk-in Patient' ? translations[language].walkInLabel : name;

const standardLabels: Record<string, [string, string]> = {
  "General Medicine": ["ادویهٔ عمومی", "عمومي درمل"],
  "Standard Brand": ["برند عمومی", "عمومي برانډ"],
  "Direct Procurement": ["خرید مستقیم", "مستقیم پېر"],
  "Kabul Central Pharmacy Market": ["بازار مرکزی ادویهٔ کابل", "د کابل د درملو مرکزي بازار"],
  "Box": ["بکس","بکس"],
  "Strip": ["ورق","پټه"],
  "Tablet": ["تابلیت","ګولۍ"],
  "Bottle": ["بوتل","بوتل"],
  "Syrup": ["شربت","شربت"],
  "Vial": ["ویال","ویال"],
  "Ampoule": ["امپول","امپول"],
  "Tube": ["تیوب","ټیوب"],
  "Pack": ["بسته","بسته"],
  "Sachet": ["پاکت","پاکټ"],
  "Capsule": ["کپسول","کپسول"],
  "Inhaler": ["اسپری تنفسی","تنفسي سپرې"],
  "Drops": ["قطره","څاڅکي"],
  "Utilities & Fuel": ["خدمات و مواد سوخت","خدمتونه او سون توکي"],
  "Shop Rent": ["کرایهٔ دکان","د دوکان کرایه"],
  "Staff Salary & Wages": ["معاش و مزد کارمندان","د کارکوونکو معاش او مزد"],
  "Tea & Refreshments": ["چای و خوراکی","چای او خوراک"],
  "Packaging & Bags": ["بسته‌بندی و خریطه","بسته‌بندي او کڅوړې"],
  "Maintenance & Repair": ["نگهداری و ترمیم","ساتنه او ترمیم"],
  "Medical Supplies & Sanitation": ["لوازم طبی و نظافت","طبي توکي او پاکوالی"],
  "Transport & Courier": ["حمل‌ونقل و رساندن","لېږد او رسونه"],
  "Taxes & Municipal Fees": ["مالیات و محصول شاروالی","مالیات او د ښاروالۍ فیس"],
  "Miscellaneous": ["متفرقه","بېلابېل"],
};

export function catalogLabel(label: string, language: Language) {
  return language === "en" ? label : (Object.hasOwn(standardLabels, label) ? standardLabels[label][language === "da" ? 0 : 1] : label);
}

export function displayDate(value: string, language: Language) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(localeFor(language), value.length === 10 ? { timeZone: "UTC" } : undefined);
}
