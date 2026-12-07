import { landingCopy } from "../components/demolition/copy.ts";
export const locales = ["uk"] as const;
export const demolitionRequestLabel = "Заявка на демонтаж";
export type Locale = typeof locales[number];
export function isLocale(s: string): s is Locale { return locales.some(l => l === s); }
export const labels = {
  uk: {brand:"Клермон Груп",tag:"Демонтажні роботи",about:"Про компанію",services:"Послуги",equipment:"Техніка",contacts:"Контакти",cases:"Наші роботи",region:"По всій Україні",reach:"зі стрілою",unit:"м",illustration:"Ілюстрація техніки",imageAlt:"Гусеничний екскаватор із довгою демонтажною стрілою",lead:"Замовити консультацію",phone:"Номер телефону",extra:"Додати деталі",name:"Ім’я",desc:"Короткий опис об’єкта",ok:"Дякуємо. Заявку отримано, ми зателефонуємо вам.",invalid:"Перевірте номер телефону та довжину введених даних.",fail:"Не вдалося надіслати заявку. Спробуйте ще раз або зателефонуйте.",sending:"Надсилаємо…",map:"Відкрити карту",menu:"Меню",skip:"До вмісту",language:"Мова",aboutText:"Клермон Груп виконує демонтажні роботи спецтехнікою по Україні. Обговоримо ваш об’єкт, підберемо оснащення й узгодимо умови роботи оператора.",orient:"Орієнтир — центр Тернополя. Працюємо по Україні.",caseLocation:"Місце",photo:"Фото техніки"},

};
export const contentKeys = ["intro","about","extraBooms","attachments","mapCaption","heroAlt","group1","items1","group2","items2","group3","items3"] as const;
export type PageContent = Record<typeof contentKeys[number],string>;
export function defaultContent(l: Locale):PageContent {
  const c = landingCopy[l], t = labels[l];
  return {intro:c.rental,about:t.aboutText,extraBooms:c.availability,attachments:c.hammer,mapCaption:t.orient,heroAlt:t.imageAlt,
    group1:c.groups[0][0],items1:c.groups[0][1].join("\n"),group2:c.groups[1][0],items2:c.groups[1][1].join("\n"),group3:c.groups[2][0],items3:c.groups[2][1].join("\n")};
}
export const defaultSettings = {model:"Caterpillar 345 C",boom:"27",phone:"096 644 39 88",email:"clermont.group.ua@gmail.com",lat:"49.5535",lon:"25.5948",telegram:"",viber:"",whatsapp:"",hero:"/excavator.webp"};
export function phoneLink(s:string){ const d=s.replace(/\D/g,"");return "tel:+"+(/^0\d{9}$/.test(d)?"38"+d:d); }
export type Settings = typeof defaultSettings;
export type CaseText = {title:string;place:string;task:string;result:string};
export type ProjectCase = {id:number; published:number; revision:number; photos:string[]; texts:Record<Locale,CaseText>};
