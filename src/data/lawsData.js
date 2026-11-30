import {
  DISTRICT_LABELS,
  LAW_SLIDES_BY_LANG,
  CITIZEN_SECTIONS_BY_LANG,
  COMMON_LAWS_BY_LANG,
  TOP_QUESTIONS_BY_LANG,
  SOS_HELPLINES_BY_LANG,
  ODISHA_CONTACTS_BY_LANG,
  INITIAL_TRIAGE_CASES_BY_LANG,
} from './lawsDataLocalized.js';
import {
  BNS_2023_ALL_LAWS,
  BNS_2023_CHAPTERS,
  BNS_PDF_URL,
} from './bns2023AllLaws.js';

export { BNS_2023_ALL_LAWS, BNS_2023_CHAPTERS, BNS_PDF_URL };

export const ODISHA_DISTRICTS = [
  'Khordha (Bhubaneswar)',
  'Cuttack',
  'Puri',
  'Sambalpur',
  'Ganjam (Berhampur)',
  'Balasore',
  'Sundargarh (Rourkela)',
  'Mayurbhanj (Baripada)',
  'Koraput',
];

export function getDistrictLabel(district, language = 'en') {
  if (language === 'hi' || language === 'or') {
    return DISTRICT_LABELS[language]?.[district] || district;
  }
  return district;
}

export function getLocalizedLawsData(language = 'en') {
  const bnsCategoryLabel =
    language === 'hi'
      ? 'बीएनएस 2023 (धारा 1–356)'
      : language === 'or'
      ? 'ବିଏନଏସ୍ 2023 (ଧାରା 1–356)'
      : 'BNS 2023 (Sec. 1–356)';

  const localizedBnsLaws = BNS_2023_ALL_LAWS.map((law) => ({
    ...law,
    category: bnsCategoryLabel,
  }));

  if (language === 'hi' || language === 'or') {
    const coreLaws = COMMON_LAWS_BY_LANG[language] || CORE_COMMON_LAWS;
    return {
      slides: LAW_SLIDES_BY_LANG[language] || LAW_SLIDES,
      sections: CITIZEN_SECTIONS_BY_LANG[language] || CITIZEN_SECTIONS,
      commonLaws: [...coreLaws, ...localizedBnsLaws],
      bnsChapters: BNS_2023_CHAPTERS,
      topQuestions: TOP_QUESTIONS_BY_LANG[language] || TOP_QUESTIONS,
      sosHelplines: SOS_HELPLINES_BY_LANG[language] || SOS_HELPLINES,
      odishaContacts: ODISHA_CONTACTS_BY_LANG[language] || ODISHA_CONTACTS,
      initialTriageCases: INITIAL_TRIAGE_CASES_BY_LANG[language] || INITIAL_TRIAGE_CASES,
    };
  }
  return {
    slides: LAW_SLIDES,
    sections: CITIZEN_SECTIONS,
    commonLaws: [...CORE_COMMON_LAWS, ...localizedBnsLaws],
    bnsChapters: BNS_2023_CHAPTERS,
    topQuestions: TOP_QUESTIONS,
    sosHelplines: SOS_HELPLINES,
    odishaContacts: ODISHA_CONTACTS,
    initialTriageCases: INITIAL_TRIAGE_CASES,
  };
}

export const LAW_SLIDES = [
  {
    id: 'slide-1',
    kicker: 'Citizen Rights · BNSS Section 173 & Article 21',
    title: 'Zero FIR: Report a cognizable crime at any police station regardless of location',
    summary:
      'Under Section 173(1) of the Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023, police must record information of a cognizable offence irrespective of the area where it occurred, and Section 173(2) mandates providing a free copy forthwith.',
    highlight: 'If refused, escalate to the SP under BNSS Sec. 173(4) or Magistrate under Sec. 175(3).',
    image: '/src/assets/images/nyay_mitra_hero_1796072345527.jpg',
    actionTarget: 'fir-section',
    actionLabel: 'Open FIR Builder',
  },
  {
    id: 'slide-2',
    kicker: 'Women Protection · DV Act 2005, BNS 74/75/78/85 & POSH Act',
    title: 'Immediate protection against domestic violence, stalking & workplace harassment',
    summary:
      'Under the Protection of Women from Domestic Violence Act, 2005 (Sections 12, 18, 19, 20), aggrieved women can seek protection, shared-household residence, and monetary relief. Workplace harassment is covered by the POSH Act, 2013 and BNS Section 75.',
    highlight: '24x7 Women Helpline 181 · Free legal aid under Section 12 of the Legal Services Authorities Act.',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_02.30.13_26c08789.jpeg',
    actionTarget: 'sections-hub',
    actionLabel: 'Explore Women Laws',
  },
  {
    id: 'slide-3',
    kicker: 'Tenant & Corporate · TPA Sec. 106, Contract Act & Wage Laws',
    title: 'Recover withheld security deposits & unpaid wages via formal Legal Notice',
    summary:
      'Under Section 106 of the Transfer of Property Act, 1882, month-to-month residential leases require 15 days written notice in the absence of a contrary contract. Employees facing withheld wages may serve a demand notice and approach the Labour Authority.',
    highlight: 'Generate a ready-to-send Tenant, Salary, or Consumer Legal Notice PDF & Word copy.',
    image: '/src/assets/images/slide_tenant_corporate_1795957728015.jpg',
    actionTarget: 'fir-section',
    actionLabel: 'Draft Legal Notice',
  },
  {
    id: 'slide-4',
    kicker: 'Constitutional Right · Article 39A & NALSA Act 1987',
    title: 'Free Legal Aid & District Legal Services Authorities (DLSA) in Odisha',
    summary:
      'Article 39A of the Constitution of India mandates equal justice and free legal aid. Under Section 12 of the Legal Services Authorities Act, 1987, women, children, SC/ST citizens, persons in custody, and eligible low-income citizens receive free representation.',
    highlight: 'Dial NALSA Toll-Free 15100 or contact your Odisha District Legal Services Authority.',
    image: '/src/assets/images/slide_citizens_rights_1795957727537.jpg',
    actionTarget: 'sos-section',
    actionLabel: 'View Helplines & DLSA',
  },
];

export const CITIZEN_SECTIONS = [
  {
    id: 'women',
    title: 'Women Rights & Safety',
    kicker: 'Constitutional Equality & Statutory Protection',
    summary:
      'Safeguards under Articles 14, 15, and 21 of the Constitution of India, BNS 2023, the Domestic Violence Act 2005, and the POSH Act 2013.',
    keyLaws: [
      'Constitution of India — Articles 14, 15(3) & 21 (Equality, Special Protections & Dignity)',
      'Protection of Women from Domestic Violence Act, 2005 (Sections 12, 18, 19 & 20)',
      'BNS 2023 — Sec. 74 (Outraging Modesty), Sec. 75 (Sexual Harassment), Sec. 78 (Stalking), Sec. 85 (Cruelty)',
      'POSH Act, 2013 (Internal Committee redressal at workplaces with 10+ staff) & BNSS Sec. 144 (Maintenance)',
    ],
    steps: [
      'Call 112 (Emergency) or 181 (Women Helpline) in any immediate threat.',
      'Give your statement under BNSS Sec. 173 to a woman police officer where applicable.',
      'Seek free legal aid through Odisha SLSA / DLSA (15100) under Legal Services Act Sec. 12.',
    ],
  },
  {
    id: 'tenant-corporate',
    title: 'Tenant & Corporate Issues',
    kicker: 'Housing, Salary & Contracts',
    summary:
      'Indian civil, contract, labour, and consumer remedies for rent deposits, lease notices, unpaid corporate wages, and defective services.',
    keyLaws: [
      'Transfer of Property Act, 1882 — Sec. 106 (15-day written notice for month-to-month residential leases)',
      'Indian Contract Act, 1872 — Sec. 73 (Compensation for breach of written agreement/lease)',
      'Code on Wages, 2019 (Timely wage disbursement & protection against unlawful salary deductions)',
      'Consumer Protection Act, 2019 (Service deficiency & refund claims via e-Daakhil)',
    ],
    steps: [
      'Preserve lease agreements, bank transfer receipts, offer letters, and written communications.',
      'Send a formal 15-day written Legal Notice by Registered Post / Email.',
      'Escalate unresolved claims to the Labour Commissioner, Rent/Civil Court, or Consumer Commission.',
    ],
  },
  {
    id: 'fir-guideline',
    title: 'FIR Guideline & Rights',
    kicker: 'BNSS 2023 & Article 22 Safeguards',
    summary:
      'Statutory procedure for First Information Reports (Zero FIR & e-FIR), electronic evidence under BSA 2023, and remedies upon refusal.',
    keyLaws: [
      'BNSS 2023 — Sec. 173(1) (Mandatory FIR & Zero FIR irrespective of jurisdiction; e-FIR signed within 3 days)',
      'BNSS 2023 — Sec. 173(2) (Free copy of FIR forthwith) & Sec. 173(4) (Written complaint to SP by post)',
      'BNSS 2023 — Sec. 175(3) (Magistrate power to order investigation upon refusal)',
      'Constitution Article 22 (Grounds of arrest, right to advocate, production before Magistrate in 24 hrs)',
    ],
    steps: [
      'Record exact date, time, place, and facts chronologically—never exaggerate or invent facts.',
      'Demand a free signed copy of the FIR with the FIR Number immediately under BNSS Sec. 173(2).',
      'If refused, send your written complaint by post to the SP under BNSS Sec. 173(4), then approach the Magistrate under Sec. 175(3).',
    ],
  },
  {
    id: 'contacts',
    title: 'Odisha Legal Contacts',
    kicker: 'Article 39A & NALSA / OSLSA Clinics',
    summary:
      'Verified official helplines and Odisha State & District Legal Services Authorities (OSLSA / DLSAs) for free legal aid and Lok Adalat.',
    keyLaws: [
      'Constitution of India — Article 39A (Equal Justice and Free Legal Aid)',
      'Legal Services Authorities Act, 1987 — Sec. 12 (Free Legal Aid eligibility)',
      'Odisha State Legal Services Authority (OSLSA), Cuttack (oslsa.odisha.gov.in)',
    ],
    steps: [
      'Dial 15100 (NALSA / OSLSA Toll-Free Helpline) for free legal counsel.',
      'Contact your District Legal Services Authority (DLSA) at the District Court Complex.',
      'Carry ID proof and copies of notices/FIRs to apply for a free Legal Aid panel advocate.',
    ],
  },
  {
    id: 'sos',
    title: 'Emergency SOS Action',
    kicker: 'Immediate 1-Tap Indian Helplines',
    summary:
      'Official Indian emergency numbers for police/medical dispatch (112), women safety (181), cyber fraud account freeze (1930), and child rescue (1098).',
    keyLaws: [
      '112 National Emergency Response Support System (Police, Fire, Medical)',
      '1930 National Cyber Crime Helpline & cybercrime.gov.in (Immediate financial fraud reporting)',
      'ceir.gov.in (Central Equipment Identity Register for blocking stolen phone IMEI after police report)',
    ],
    steps: [
      'In physical danger, call 112 immediately and move to a safe public place.',
      'In UPI/bank fraud, call 1930 and file on cybercrime.gov.in immediately with UTR/transaction ID.',
      'Preserve digital screenshots, CCTV locations, and call records under BSA 2023 Sec. 63.',
    ],
  },
  {
    id: 'laws',
    title: 'Constitutional & Citizen Laws',
    kicker: 'Constitution of India, BNS, BNSS & BSA 2023',
    summary:
      'Verified directory of Indian Constitutional Fundamental Rights, Directive Principles, BNS/BNSS/BSA 2023 sections, and central citizen statutes.',
    keyLaws: [
      'Constitution of India — Articles 14, 15, 21, 22, 32, 39A, 226 & Eighth Schedule (22 Languages)',
      'Bharatiya Nyaya Sanhita (BNS), 2023 & Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023',
      'Bharatiya Sakshya Adhiniyam (BSA), 2023 — Sec. 63 (Electronic Records Admissibility)',
    ],
    steps: [
      'Search verified Indian laws and Constitutional provisions in the directory below.',
      'Use Situation AI to identify sections matching your specific facts.',
      'Verify official text on indiacode.nic.in or consult a DLSA advocate via 15100.',
    ],
  },
];

const CORE_COMMON_LAWS = [
  {
    code: 'Constitution Art. 21 & 22',
    category: 'Constitution of India',
    title: 'Protection of Life, Personal Liberty & Safeguards Against Arrest',
    description:
      'Article 21 guarantees that no person shall be deprived of life or personal liberty except according to fair, just, and reasonable procedure established by law. Article 22 guarantees being informed of arrest grounds, consulting a lawyer, and production before a Magistrate within 24 hours.',
  },
  {
    code: 'Constitution Art. 14 & 15',
    category: 'Constitution of India',
    title: 'Equality Before Law & Prohibition of Discrimination',
    description:
      'Article 14 guarantees equality before the law and equal protection of the laws within India. Article 15 prohibits discrimination on grounds of religion, race, caste, sex, or place of birth, and enables special provisions for women and children (Art. 15(3)).',
  },
  {
    code: 'Constitution Art. 32 & 226',
    category: 'Constitution of India',
    title: 'Constitutional Remedies & High Court Writ Jurisdiction',
    description:
      'Article 32 empowers citizens to move the Supreme Court directly for enforcement of Fundamental Rights; Article 226 empowers High Courts (including the Orissa High Court) to issue writs for Fundamental Rights and other legal rights.',
  },
  {
    code: 'Constitution Art. 39A',
    category: 'Constitution of India',
    title: 'Equal Justice and Free Legal Aid',
    description:
      'Directs the State to ensure the legal system promotes justice on equal opportunity and provides free legal aid (operationalized via the Legal Services Authorities Act, 1987 and NALSA/OSLSA) so economic disability never bars access to justice.',
  },
  {
    code: 'BNSS Sec. 173 & 175(3)',
    category: 'FIR & Police',
    title: 'Cognizable FIR, Zero FIR, e-FIR & Escalation on Refusal',
    description:
      'BNSS Sec. 173(1) mandates registering cognizable offences irrespective of jurisdiction (Zero FIR) and recognizes e-FIR (signed within 3 days). Sec. 173(2) mandates a free FIR copy forthwith. Upon refusal, Sec. 173(4) allows written complaint to the SP, and Sec. 175(3) empowers a Magistrate to order investigation.',
  },
  {
    code: 'BNS Sec. 303(1)-(2) & 304',
    category: 'FIR & Police',
    title: 'Theft of Movable Property & Snatching',
    description:
      'BNS Sec. 303(1) defines and Sec. 303(2) punishes dishonest taking of movable property (such as phones, vehicles, or valuables) without consent. BNS Sec. 304 introduces a distinct offence for sudden, forcible snatching of property.',
  },
  {
    code: 'BSA Sec. 63',
    category: 'FIR & Police',
    title: 'Admissibility of Electronic & Digital Records',
    description:
      'Section 63 of the Bharatiya Sakshya Adhiniyam, 2023 (replacing Sec. 65B of the Indian Evidence Act) governs admissibility of WhatsApp chats, emails, bank logs, and CCTV recordings in court when accompanied by the prescribed certificate.',
  },
  {
    code: 'BNS Sec. 318 & IT Act 66C/66D',
    category: 'Cyber & Fraud',
    title: 'Cheating, Identity Theft & Computer Impersonation',
    description:
      'BNS Sec. 318 penalizes cheating and dishonest inducement (replaces IPC 415/420). IT Act Sec. 66C punishes identity theft (misuse of passwords/signatures) and Sec. 66D punishes cheating by personation using a computer or communication device (up to 3 years and fine up to Rs. 1 lakh).',
  },
  {
    code: 'BNS Sec. 74, 75, 78 & 85',
    category: 'Women',
    title: 'Offences Against Women (Modesty, Harassment, Stalking, Cruelty)',
    description:
      'BNS Sec. 74 punishes assault/criminal force to outrage modesty; Sec. 75 punishes sexual harassment; Sec. 78 penalizes physical and cyber stalking; Sec. 85 punishes cruelty by husband or his relatives (replaces IPC 498A).',
  },
  {
    code: 'DV Act 2005 Sec. 12, 18, 19, 20',
    category: 'Women',
    title: 'Protection, Shared-Household Residence & Monetary Relief',
    description:
      'Allows aggrieved women to apply to a Judicial Magistrate (Sec. 12) for Protection Orders (Sec. 18), Residence Orders in the shared household (Sec. 19), and Monetary Relief/Maintenance (Sec. 20), alongside POSH Act 2013 workplace protections.',
  },
  {
    code: 'BNSS Sec. 144',
    category: 'Women',
    title: 'Order for Maintenance of Wives, Children & Parents',
    description:
      'Replaces CrPC Sec. 125. Empowers a Judicial Magistrate of the First Class to order monthly maintenance allowance for wives, minor/dependent children, or parents unable to maintain themselves.',
  },
  {
    code: 'TPA Sec. 106 & Contract Act Sec. 73',
    category: 'Tenant & Corporate',
    title: 'Lease Notice Period, Breach Compensation & Wage Recovery',
    description:
      'Transfer of Property Act, 1882 Sec. 106 mandates 15 days written notice to terminate month-to-month residential leases absent a contrary contract. Indian Contract Act Sec. 73 supports compensation for breach; unpaid salary claims proceed under the Code on Wages, 2019.',
  },
  {
    code: 'Consumer Protection Act 2019',
    category: 'Consumer & Civil',
    title: 'Defective Goods, Service Deficiency & e-Daakhil Filing',
    description:
      'Empowers consumers to file complaints before District Consumer Disputes Redressal Commissions (including online via e-Daakhil) for unfair trade practices, defective products, or withheld refunds.',
  },
  {
    code: 'Legal Services Act 1987 Sec. 12',
    category: 'Legal Aid',
    title: 'Free Legal Aid Entitlement in District Courts',
    description:
      'Guarantees free advocate services and fee exemptions to women, children, SC/ST persons, persons with disabilities, industrial workmen, persons in custody, and citizens below prescribed income limits.',
  },
];

export const COMMON_LAWS = [...CORE_COMMON_LAWS, ...BNS_2023_ALL_LAWS];

export const TOP_QUESTIONS = [
  {
    q: 'Can police refuse to register my FIR if the incident happened in another area?',
    a: 'No. Under Section 173(1) of the Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023, any police station must record information of a cognizable offence irrespective of where it occurred (Zero FIR) and transfer it to the concerned station, giving you a free copy forthwith under Section 173(2).',
  },
  {
    q: 'What should I do if a police station still refuses to file my FIR?',
    a: 'Send the substance of the information in writing by post to the Superintendent of Police (SP) / DCP under BNSS Section 173(4). If action is still not taken, you can approach the Jurisdictional Magistrate under BNSS Section 175(3) to order an investigation.',
  },
  {
    q: 'My landlord is refusing to return my security deposit. What is my quickest step?',
    a: 'Preserve your lease agreement, bank transfer proof, and dated handover photos. Send a formal 15-day written Legal Notice citing your agreement and Indian Contract Act obligations, and approach the Civil Court or Consumer Commission if unresolved.',
  },
  {
    q: 'My company has withheld my last two months of salary. Can I send a legal notice myself?',
    a: 'Yes. You can send a factual written Legal Notice by email and registered post demanding settlement of earned wages within 15 days, and escalate to the District Labour Commissioner under Indian wage laws if unpaid.',
  },
  {
    q: 'What are my Constitutional rights if someone is arrested by police?',
    a: 'Under Article 22 of the Constitution of India and BNSS safeguards, an arrested person has the right to be informed of the grounds of arrest, the right to consult and be defended by a legal practitioner, and must be produced before the nearest Magistrate within 24 hours.',
  },
  {
    q: 'Who qualifies for free legal aid in Odisha District Courts?',
    a: 'Under Article 39A of the Constitution and Section 12 of the Legal Services Authorities Act, 1987, all women, children, SC/ST members, persons in custody, persons with disabilities, industrial workers, and citizens below OSLSA income thresholds qualify for free legal representation.',
  },
];

export const SOS_HELPLINES = [
  { number: '112', name: 'National Emergency (Police / Medical / Fire)', note: '24x7 Official ERSS Dispatch' },
  { number: '181', name: 'Women Helpline (Sakhi)', note: 'Domestic violence & distress support' },
  { number: '1930', name: 'Cyber Crime Financial Fraud Helpline', note: 'Report immediately + cybercrime.gov.in' },
  { number: '15100', name: 'NALSA / Odisha Free Legal Aid', note: 'Toll-free Legal Services Authority' },
  { number: '1098', name: 'Childline Emergency', note: 'Child protection & rescue' },
  { number: '100', name: 'Police Control Room', note: 'Direct local police assistance' },
];

export const ODISHA_CONTACTS = [
  {
    office: 'Odisha State Legal Services Authority (OSLSA)',
    city: 'Cuttack',
    address: 'AAIN Seva Bhawan, Sector-1, CDA, Cuttack - 753014',
    phone: '0671-2307678 / 15100',
    hours: 'oslsa1997@gmail.com · oslsa.odisha.gov.in',
  },
  {
    office: 'DLSA Khordha at Bhubaneswar',
    city: 'Bhubaneswar',
    address: 'District Court Complex, Khordha at Bhubaneswar',
    phone: '0674-2431411',
    hours: 'secretary.dlsabbsr@gmail.com',
  },
  {
    office: 'DLSA Cuttack',
    city: 'Cuttack',
    address: 'District & Sessions Judge Court Premises, Cuttack',
    phone: '0671-2368383',
    hours: 'dlsacuttack@gmail.com',
  },
  {
    office: 'DLSA Puri',
    city: 'Puri',
    address: 'District Court Campus, Puri',
    phone: '06752-224133 / 224233',
    hours: 'dlsapuri2020@gmail.com',
  },
  {
    office: 'DLSA Sambalpur',
    city: 'Sambalpur',
    address: 'District Court Complex, Sambalpur',
    phone: '0663-2410245',
    hours: 'dlsasambalpur@gmail.com',
  },
  {
    office: 'DLSA Ganjam at Berhampur',
    city: 'Berhampur',
    address: 'District & Sessions Court Complex, Berhampur',
    phone: '0680-2233898',
    hours: 'dlsaberhampur@gmail.com',
  },
];

export const INITIAL_TRIAGE_CASES = [
  {
    id: 'seed-1',
    caseNumber: 'OD-KHD-2026-014',
    title: 'Urgent Bail & Free Counsel — First-Time Undertrial',
    district: 'Khordha (Bhubaneswar)',
    courtHall: 'Pending Triage',
    caseCategory: 'Bail & Custody',
    urgencyLevel: 'critical',
    vulnerableGroup: 'custody',
    durationMinutes: 25,
    scheduledSlot: 'Pending',
    status: 'queued',
  },
  {
    id: 'seed-2',
    caseNumber: 'OD-KHD-2026-019',
    title: 'Domestic Violence Residence & Protection Petition (PWDVA Sec. 12)',
    district: 'Khordha (Bhubaneswar)',
    courtHall: 'Pending Triage',
    caseCategory: 'Women Safety / DV',
    urgencyLevel: 'critical',
    vulnerableGroup: 'women',
    durationMinutes: 30,
    scheduledSlot: 'Pending',
    status: 'queued',
  },
  {
    id: 'seed-3',
    caseNumber: 'OD-CTC-2026-042',
    title: 'Senior Citizen Maintenance Petition (BNSS Sec. 144)',
    district: 'Cuttack',
    courtHall: 'Pending Triage',
    caseCategory: 'Maintenance & Custody',
    urgencyLevel: 'high',
    vulnerableGroup: 'senior',
    durationMinutes: 25,
    scheduledSlot: 'Pending',
    status: 'queued',
  },
  {
    id: 'seed-4',
    caseNumber: 'OD-KHD-2026-051',
    title: 'Unpaid Contract Wages — Industrial Workmen Legal Aid',
    district: 'Khordha (Bhubaneswar)',
    courtHall: 'Pending Triage',
    caseCategory: 'Labour & Wages',
    urgencyLevel: 'high',
    vulnerableGroup: 'general',
    durationMinutes: 20,
    scheduledSlot: 'Pending',
    status: 'queued',
  },
  {
    id: 'seed-5',
    caseNumber: 'OD-PURI-2026-008',
    title: 'Tenant Security Deposit Refund & Mediation Reference',
    district: 'Puri',
    courtHall: 'Pending Triage',
    caseCategory: 'Tenant & Housing',
    urgencyLevel: 'standard',
    vulnerableGroup: 'general',
    durationMinutes: 20,
    scheduledSlot: 'Pending',
    status: 'queued',
  },
];
