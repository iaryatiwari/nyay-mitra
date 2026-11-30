export const FIR_PROFILE_ORDER = [
  'theft',
  'stolen_phone',
  'cyber_fraud',
  'women_dv',
  'assault',
  'cheating_forgery',
];

export const NOTICE_PROFILE_ORDER = [
  'tenant_deposit',
  'unlawful_eviction',
  'unpaid_salary',
  'consumer_refund',
  'vendor_default',
];

export const FIR_REPORT_PROFILES = {
  theft: {
    extraFieldKeys: ['stolenProperty', 'estimatedValue'],
    en: {
      title: 'Theft / Property Loss',
      subject:
        'First Information Report under Section 173 BNSS, 2023 & Section 303(2) / 305 BNS, 2023 for Theft of Property',
      spSubject:
        'Application under Section 173(4) BNSS, 2023 for Non-Registration of Theft FIR (BNS Sec. 303(2) / 305)',
      laws: 'Bharatiya Nyaya Sanhita (BNS), 2023 — Sections 303(1) & 303(2) [Section 305 if dwelling house, transport, or vehicle]; Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023 — Sections 173(1) & 173(2).',
      prayer:
        'register an FIR under Sections 173(1) BNSS and 303(2)/305 BNS, conduct prompt scene inspection, preserve nearby CCTV footage, initiate property recovery proceedings, and furnish a free signed copy of the FIR under Section 173(2) BNSS.',
      spPrayer:
        'direct the Officer-in-Charge of the concerned Police Station under Section 173(4) BNSS, 2023 to register the theft FIR immediately, preserve CCTV evidence, and initiate recovery of the stolen property.',
      defaultNarrative:
        'My property described in the particulars above was dishonestly removed without my consent from the stated place and date of occurrence.',
    },
    hi: {
      title: 'चोरी / संपत्ति हानि',
      subject:
        'बीएनएसएस 2023 की धारा 173 एवं बीएनएस 2023 की धारा 303(2) / 305 के अंतर्गत संपत्ति चोरी की प्रथम सूचना रिपोर्ट (एफआईआर)',
      spSubject:
        'चोरी की एफआईआर दर्ज न होने पर बीएनएसएस धारा 173(4) के अंतर्गत पुलिस अधीक्षक/डीसीपी को आवेदन (बीएनएस 303(2)/305)',
      laws: 'भारतीय न्याय संहिता (BNS), 2023 — धारा 303(1) एवं 303(2) [निवास/वाहन से चोरी होने पर धारा 305]; भारतीय नागरिक सुरक्षा संहिता (BNSS), 2023 — धारा 173(1) एवं 173(2)।',
      prayer:
        'बीएनएसएस धारा 173(1) तथा बीएनएस धारा 303(2)/305 के अंतर्गत तत्काल एफआईआर दर्ज कर घटनास्थल का निरीक्षण करें, आसपास के सीसीटीवी फुटेज सुरक्षित कराएं, चोरी की संपत्ति की बरामदगी करें तथा धारा 173(2) बीएनएसएस के तहत एफआईआर की निःशुल्क हस्ताक्षरित प्रति प्रदान करें।',
      spPrayer:
        'बीएनएसएस 2023 की धारा 173(4) के अंतर्गत संबंधित थाना प्रभारी को तत्काल चोरी की एफआईआर दर्ज करने, सीसीटीवी साक्ष्य सुरक्षित रखने और संपत्ति बरामदगी की कार्यवाही करने का निर्देश दें।',
      defaultNarrative:
        'उक्त विवरण में वर्णित मेरी संपत्ति बताए गए स्थान और दिनांक को मेरी सहमति के बिना बेईमानी से चोरी कर ली गई।',
    },
    or: {
      title: 'ଚୋରି / ସମ୍ପତ୍ତି କ୍ଷତି',
      subject:
        'ବିଏନଏସ୍ଏସ୍ 2023 ଧାରା 173 ଏବଂ ବିଏନଏସ୍ 2023 ଧାରା 303(2) / 305 ଅଧୀନରେ ସମ୍ପତ୍ତି ଚୋରି ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକରଣ ଆବେଦନ',
      spSubject:
        'ଚୋରି ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକରଣ ନ ହେବାରୁ ବିଏନଏସ୍ଏସ୍ ଧାରା 173(4) ଅଧୀନରେ ଏସ୍ପି/ଡିସିପିଙ୍କୁ ଆବେଦନ (ବିଏନଏସ୍ 303(2)/305)',
      laws: 'ଭାରତୀୟ ନ୍ୟାୟ ସଂହିତା (BNS), 2023 — ଧାରା 303(1) ଓ 303(2) [ଘର କିମ୍ବା ଯାନବାହାନ ହେଲେ ଧାରା 305]; ଭାରତୀୟ ନାଗରିକ ସୁରକ୍ଷା ସଂହିତା (BNSS), 2023 — ଧାରା 173(1) ଓ 173(2)।',
      prayer:
        'ବିଏନଏସ୍ଏସ୍ ଧାରା 173(1) ଓ ବିଏନଏସ୍ ଧାରା 303(2)/305 ଅଧୀନରେ ତୁରନ୍ତ ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକରଣ କରି ଘଟଣାସ୍ଥଳ ଯାଞ୍ଚ କରନ୍ତୁ, ନିକଟସ୍ଥ ସିସିଟିଭି ଫୁଟେଜ୍ ସଂରକ୍ଷଣ କରନ୍ତୁ, ଚୋରି ସମ୍ପତ୍ତି ଉଦ୍ଧାର କରନ୍ତୁ ଏବଂ ଧାରା 173(2) ବିଏନଏସ୍ଏସ୍ ଅନୁଯାୟୀ ମାଗଣା ଦସ୍ତଖତ ନକଲ ପ୍ରଦାନ କରନ୍ତୁ।',
      spPrayer:
        'ବିଏନଏସ୍ଏସ୍ 2023 ର ଧାରା 173(4) ଅନୁଯାୟୀ ସମ୍ପୃକ୍ତ ଥାନା ଅଧିକାରୀଙ୍କୁ ତୁରନ୍ତ ଚୋରି ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକରଣ, ସିସିଟିଭି ପ୍ରମାଣ ସଂରକ୍ଷଣ ଏବଂ ସମ୍ପତ୍ତି ଉଦ୍ଧାର ପାଇଁ ନିର୍ଦ୍ଦେଶ ଦିଅନ୍ତୁ।',
      defaultNarrative:
        'ଉପରୋକ୍ତ ବିବରଣୀରେ ଉଲ୍ଲିଖିତ ମୋର ସମ୍ପତ୍ତି ନିର୍ଦ୍ଦିଷ୍ଟ ସ୍ଥାନ ଓ ତାରିଖରେ ମୋର ବିନା ଅନୁମତିରେ ଅସାଧୁ ଭାବେ ଚୋରି ହୋଇଯାଇଅଛି।',
    },
  },

  stolen_phone: {
    extraFieldKeys: ['deviceDetails', 'imeiNumber'],
    en: {
      title: 'Stolen Mobile Phone (BNS 303)',
      subject:
        'Complaint for Theft / Snatching of Mobile Phone & Request for FIR / Zero FIR under Section 173 BNSS & BNS Sec. 303(2) / 304',
      spSubject:
        'Application under Section 173(4) BNSS, 2023 for Non-Registration of Stolen Mobile Phone FIR (BNS Sec. 303(2) / 304)',
      laws: 'Bharatiya Nyaya Sanhita (BNS), 2023 — Section 303(2) [Section 304 if snatching]; Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023 — Sections 173(1) (FIR / Zero FIR) & 173(2); DoT Central Equipment Identity Register (CEIR) Blocking Protocol.',
      prayer:
        'register an FIR / Zero FIR under Section 173 BNSS and Section 303(2)/304 BNS, furnish a free signed copy under Section 173(2) BNSS for immediate IMEI blocking and tracking on the DoT CEIR portal (ceir.gov.in), and initiate device recovery.',
      spPrayer:
        'direct the concerned Officer-in-Charge under Section 173(4) BNSS, 2023 to register the mobile theft FIR immediately and issue the signed copy required for IMEI blocking on ceir.gov.in.',
      defaultNarrative:
        'My mobile handset described above was stolen / snatched at the stated place and date. Immediate FIR registration is required to block the IMEI on ceir.gov.in and prevent misuse.',
    },
    hi: {
      title: 'मोबाइल फोन चोरी (बीएनएस 303)',
      subject:
        'मोबाइल फोन चोरी / छिनैती के संबंध में बीएनएसएस धारा 173 एवं बीएनएस धारा 303(2) / 304 के अंतर्गत एफआईआर / शून्य एफआईआर आवेदन',
      spSubject:
        'मोबाइल चोरी की एफआईआर दर्ज न होने पर बीएनएसएस धारा 173(4) के अंतर्गत एसपी/डीसीपी को आवेदन',
      laws: 'भारतीय न्याय संहिता (BNS), 2023 — धारा 303(2) [झपटमारी/छिनैती होने पर धारा 304]; भारतीय नागरिक सुरक्षा संहिता (BNSS), 2023 — धारा 173(1) (एफआईआर / शून्य एफआईआर) एवं 173(2); दूरसंचार विभाग CEIR (ceir.gov.in) आईएमईआई ब्लॉक प्रोटोकॉल।',
      prayer:
        'बीएनएसएस धारा 173 एवं बीएनएस धारा 303(2)/304 के अंतर्गत एफआईआर / शून्य एफआईआर दर्ज करें तथा धारा 173(2) बीएनएसएस के तहत निःशुल्क हस्ताक्षरित प्रति प्रदान करें ताकि मैं ceir.gov.in पर आईएमईआई ब्लॉक व ट्रैकिंग करा सकूं और मोबाइल बरामदगी हो सके।',
      spPrayer:
        'बीएनएसएस 2023 की धारा 173(4) के अंतर्गत संबंधित थाना प्रभारी को मोबाइल चोरी की एफआईआर दर्ज करने तथा ceir.gov.in पर आईएमईआई ब्लॉक हेतु हस्ताक्षरित प्रति जारी करने का निर्देश दें।',
      defaultNarrative:
        'मेरा उपरोक्त मोबाइल फोन बताए गए स्थान और दिनांक को चोरी / छीन लिया गया। दुरुपयोग रोकने व ceir.gov.in पर आईएमईआई ब्लॉक करने हेतु तत्काल एफआईआर पंजीकरण आवश्यक है।',
    },
    or: {
      title: 'ମୋବାଇଲ୍ ଫୋନ୍ ଚୋରି (ବିଏନଏସ୍ 303)',
      subject:
        'ମୋବାଇଲ୍ ଫୋନ୍ ଚୋରି / ଝାମ୍ପି ନେବା ସମ୍ପର୍କରେ ବିଏନଏସ୍ଏସ୍ ଧାରା 173 ଓ ବିଏନଏସ୍ ଧାରା 303(2) / 304 ଅଧୀନରେ ଏଫ୍ଆଇଆର୍ / ଜିରୋ ଏଫ୍ଆଇଆର୍ ଆବେଦନ',
      spSubject:
        'ମୋବାଇଲ୍ ଚୋରି ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକରଣ ନ ହେବାରୁ ବିଏନଏସ୍ଏସ୍ ଧାରା 173(4) ଅଧୀନରେ ଏସ୍ପି/ଡିସିପିଙ୍କୁ ଆବେଦନ',
      laws: 'ଭାରତୀୟ ନ୍ୟାୟ ସଂହିତା (BNS), 2023 — ଧାରା 303(2) [ଝାମ୍ପି ନେଇଥିଲେ ଧାରା 304]; ଭାରତୀୟ ନାଗରିକ ସୁରକ୍ଷା ସଂହିତା (BNSS), 2023 — ଧାରା 173(1) (ଏଫ୍ଆଇଆର୍ / ଜିରୋ ଏଫ୍ଆଇଆର୍) ଓ 173(2); DoT CEIR (ceir.gov.in) ଆଇଏମ୍ଇଆଇ ବ୍ଲକ୍ ପ୍ରୋଟୋକଲ୍।',
      prayer:
        'ବିଏନଏସ୍ଏସ୍ ଧାରା 173 ଓ ବିଏନଏସ୍ ଧାରା 303(2)/304 ଅଧୀନରେ ଏଫ୍ଆଇଆର୍ / ଜିରୋ ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକରଣ କରି ଧାରା 173(2) ଅନୁଯାୟୀ ମାଗଣା ଦସ୍ତଖତ ନକଲ ପ୍ରଦାନ କରନ୍ତୁ ଯେପରି ମୁଁ ceir.gov.in ରେ ଆଇଏମ୍ଇଆଇ ବ୍ଲକ୍ ଓ ଟ୍ରାକିଂ କରିପାରିବି।',
      spPrayer:
        'ବିଏନଏସ୍ଏସ୍ 2023 ର ଧାରା 173(4) ଅନୁଯାୟୀ ସମ୍ପୃକ୍ତ ଥାନା ଅଧିକାରୀଙ୍କୁ ମୋବାଇଲ୍ ଚୋରି ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକରଣ ଏବଂ ceir.gov.in ପାଇଁ ଦସ୍ତଖତ ନକଲ ଦେବାକୁ ନିର୍ଦ୍ଦେଶ ଦିଅନ୍ତୁ।',
      defaultNarrative:
        'ମୋର ଉପରୋକ୍ତ ମୋବାଇଲ୍ ଫୋନ୍ ନିର୍ଦ୍ଦିଷ୍ଟ ସ୍ଥାନ ଓ ତାରିଖରେ ଚୋରି / ଝାମ୍ପି ନିଆଯାଇଅଛି। ଅପବ୍ୟବହାର ରୋକିବା ଏବଂ ceir.gov.in ରେ ଆଇଏମ୍ଇଆଇ ବ୍ଲକ୍ କରିବା ପାଇଁ ତୁରନ୍ତ ଏଫ୍ଆଇଆର୍ ଆବଶ୍ୟକ।',
    },
  },

  cyber_fraud: {
    extraFieldKeys: ['cyberAmount', 'transactionId', 'fraudChannel'],
    en: {
      title: 'Cyber Financial Fraud',
      subject:
        'FIR for Cyber Financial Fraud & Cheating under Section 318(4) BNS 2023, IT Act Sec. 66C/66D & BNSS Sec. 173 / Sec. 106 Debit-Freeze',
      spSubject:
        'Application under Section 173(4) BNSS, 2023 for Cyber Financial Fraud FIR & Immediate Bank Lien / Debit-Freeze (BNSS Sec. 106)',
      laws: 'Bharatiya Nyaya Sanhita (BNS), 2023 — Section 318(4); Information Technology Act, 2000 — Sections 66C (Identity Theft) & 66D (Cheating by Personation via Computer Resource); Bharatiya Sakshya Adhiniyam (BSA), 2023 — Section 63 (Electronic Records); BNSS, 2023 — Sections 173(1), 173(2) & 106 (Seizure / Bank Account Debit-Freeze).',
      prayer:
        'register an FIR under Section 318(4) BNS and Sections 66C/66D IT Act, invoke Section 106 BNSS and 1930/NCRP coordination to place an immediate lien/debit-freeze on the recipient bank/UPI accounts, preserve electronic transaction and IP logs under Section 63 BSA, 2023, and provide a free signed FIR copy under Section 173(2) BNSS.',
      spPrayer:
        'direct the Cyber Crime Police Station / Officer-in-Charge under Section 173(4) BNSS to register the FIR immediately, issue Section 106 BNSS debit-freeze notices to the beneficiary banks/payment gateways, and preserve electronic logs under Section 63 BSA, 2023.',
      defaultNarrative:
        'I was dishonestly induced into losing funds through fraudulent digital/UPI means via the communication channel and transaction reference stated above.',
    },
    hi: {
      title: 'साइबर वित्तीय धोखाधड़ी',
      subject:
        'बीएनएस धारा 318(4), आईटी अधिनियम धारा 66C/66D व बीएनएसएस धारा 173 / 106 के अंतर्गत साइबर वित्तीय धोखाधड़ी की एफआईआर व खाता फ्रीज़ आवेदन',
      spSubject:
        'साइबर धोखाधड़ी की एफआईआर व बैंक खाता फ्रीज़ (बीएनएसएस 106) हेतु बीएनएसएस धारा 173(4) के अंतर्गत एसपी/डीसीपी को आवेदन',
      laws: 'भारतीय न्याय संहिता (BNS), 2023 — धारा 318(4); सूचना प्रौद्योगिकी अधिनियम, 2000 — धारा 66C व 66D; भारतीय साक्ष्य अधिनियम (BSA), 2023 — धारा 63 (इलेक्ट्रॉनिक साक्ष्य); BNSS, 2023 — धारा 173(1), 173(2) एवं धारा 106 (संदिग्ध बैंक खाता डेबिट-फ्रीज़/जब्ती)।',
      prayer:
        'बीएनएस धारा 318(4) व आईटी एक्ट 66C/66D के तहत एफआईआर दर्ज करें, 1930/NCRP समन्वय तथा बीएनएसएस धारा 106 के अंतर्गत लाभार्थी खातों पर तत्काल लियन/डेबिट-फ्रीज़ लगाएं, बीएसए धारा 63 के तहत डिजिटल व ट्रांजैक्शन लॉग सुरक्षित कराएं और निःशुल्क हस्ताक्षरित प्रति प्रदान करें।',
      spPrayer:
        'बीएनएसएस धारा 173(4) के अंतर्गत साइबर थाना / थाना प्रभारी को तत्काल एफआईआर दर्ज करने, बीएनएसएस धारा 106 के तहत बैंक खातों को फ्रीज़ करने और बीएसए धारा 63 के अनुसार डिजिटल साक्ष्य सुरक्षित करने का निर्देश दें।',
      defaultNarrative:
        'उक्त विवरण में अंकित डिजिटल माध्यम एवं लेनदेन संदर्भ के ज़रिये मेरे साथ ऑनलाइन वित्तीय छल व धोखाधड़ी कर धनराशि हड़प ली गई।',
    },
    or: {
      title: 'ସାଇବର ଆର୍ଥିକ ଠକେଇ',
      subject:
        'ବିଏନଏସ୍ ଧାରା 318(4), ଆଇଟି ଆଇନ ଧାରା 66C/66D ଏବଂ ବିଏନଏସ୍ଏସ୍ ଧାରା 173 / 106 ଅଧୀନରେ ସାଇବର ଆର୍ଥିକ ଠକେଇ ଏଫ୍ଆଇଆର୍ ଓ ବ୍ୟାଙ୍କ ଫ୍ରିଜ୍ ଆବେଦନ',
      spSubject:
        'ସାଇବର ଠକେଇ ଏଫ୍ଆଇଆର୍ ଓ ବ୍ୟାଙ୍କ ଖାତା ଫ୍ରିଜ୍ (ବିଏନଏସ୍ଏସ୍ 106) ପାଇଁ ବିଏନଏସ୍ଏସ୍ ଧାରା 173(4) ଅଧୀନରେ ଏସ୍ପି/ଡିସିପିଙ୍କୁ ଆବେଦନ',
      laws: 'ଭାରତୀୟ ନ୍ୟାୟ ସଂହିତା (BNS), 2023 — ଧାରା 318(4); ସୂଚନା ପ୍ରଯୁକ୍ତି ଆଇନ, 2000 — ଧାରା 66C ଓ 66D; ଭାରତୀୟ ସାକ୍ଷ୍ୟ ଅଧିନିୟମ (BSA), 2023 — ଧାରା 63 (ଇଲେକ୍ଟ୍ରୋନିକ୍ ପ୍ରମାଣ); BNSS, 2023 — ଧାରା 173(1), 173(2) ଓ ଧାରା 106 (ବ୍ୟାଙ୍କ ଖାତା ଡେବିଟ୍-ଫ୍ରିଜ୍)।',
      prayer:
        'ବିଏନଏସ୍ ଧାରା 318(4) ଓ ଆଇଟି ଆଇନ 66C/66D ଅଧୀନରେ ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକରଣ କରନ୍ତୁ, 1930/NCRP ଓ ବିଏନଏସ୍ଏସ୍ ଧାରା 106 ଅନୁଯାୟୀ ପ୍ରାପ୍ତକର୍ତ୍ତା ବ୍ୟାଙ୍କ ଖାତାରେ ତୁରନ୍ତ ଲିଏନ୍/ଡେବିଟ୍-ଫ୍ରିଜ୍ କରନ୍ତୁ, ବିଏସ୍ଏ ଧାରା 63 ଅନୁଯାୟୀ ଡିଜିଟାଲ୍ ଲଗ୍ ସଂରକ୍ଷଣ କରନ୍ତୁ ଏବଂ ମାଗଣା ଦସ୍ତଖତ ନକଲ ଦିଅନ୍ତୁ।',
      spPrayer:
        'ବିଏନଏସ୍ଏସ୍ ଧାରା 173(4) ଅଧୀନରେ ସାଇବର ଥାନା / ଥାନା ଅଧିକାରୀଙ୍କୁ ତୁରନ୍ତ ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକରଣ, ବିଏନଏସ୍ଏସ୍ ଧାରା 106 ବ୍ୟାଙ୍କ ଫ୍ରିଜ୍ ଏବଂ ବିଏସ୍ଏ ଧାରା 63 ଡିଜିଟାଲ୍ ପ୍ରମାଣ ସଂରକ୍ଷଣ ପାଇଁ ନିର୍ଦ୍ଦେଶ ଦିଅନ୍ତୁ।',
      defaultNarrative:
        'ଉପରୋକ୍ତ ଡିଜିଟାଲ୍ ମାଧ୍ୟମ ଓ କାରବାର ସୂଚକ ଜରିଆରେ ମୋ ସହିତ ଅନଲାଇନ୍ ଆର୍ଥିକ ପ୍ରତାରଣା ଓ ଠକେଇ କରାଯାଇ ଟଙ୍କା ଅପହରଣ କରାଯାଇଅଛି।',
    },
  },

  women_dv: {
    extraFieldKeys: ['relationshipOrContext', 'reliefSought'],
    en: {
      title: 'Women Harassment / Domestic Violence',
      subject:
        'FIR & Immediate Protection Request under BNS Sec. 74/75/78/85/86, PWDVA 2005 & BNSS Sec. 173(1)(a)',
      spSubject:
        'Application under Section 173(4) BNSS, 2023 for Registration of Offence Against Woman & Immediate Protection',
      laws: 'Bharatiya Nyaya Sanhita (BNS), 2023 — Sections 74 (outraging modesty), 75 (sexual harassment), 78 (stalking), 85 & 86 (cruelty by husband or relatives) [as applicable]; Protection of Women from Domestic Violence Act, 2005 — Sections 12, 18, 19 & 20; BNSS, 2023 — Sections 173(1)(a) (recording by woman officer) & 173(2).',
      prayer:
        'record my statement through a woman police officer as mandated under Section 173(1)(a) BNSS, register an FIR under applicable sections of BNS 2023, provide immediate physical protection and liaison with the Women Helpdesk (181) and Protection Officer under the DV Act 2005, and supply a free signed FIR copy under Section 173(2) BNSS.',
      spPrayer:
        'direct the Officer-in-Charge under Section 173(4) BNSS, 2023 to have my statement recorded by a woman officer under Section 173(1)(a) BNSS, register the FIR without delay, and ensure immediate safety and Protection Officer coordination.',
      defaultNarrative:
        'I have been subjected to harassment, cruelty, stalking, or domestic abuse in the relationship/context stated above and require immediate registration and protection.',
    },
    hi: {
      title: 'महिला उत्पीड़न / घरेलू हिंसा',
      subject:
        'बीएनएस धारा 74/75/78/85/86, घरेलू हिंसा अधिनियम 2005 व बीएनएसएस धारा 173(1)(क) के अंतर्गत एफआईआर एवं तत्काल सुरक्षा आवेदन',
      spSubject:
        'महिला संबंधी अपराध की एफआईआर व सुरक्षा हेतु बीएनएसएस धारा 173(4) के अंतर्गत एसपी/डीसीपी को आवेदन',
      laws: 'भारतीय न्याय संहिता (BNS), 2023 — धारा 74, 75, 78, 85 एवं 86 [यथा लागू]; घरेलू हिंसा से महिलाओं का संरक्षण अधिनियम, 2005 — धारा 12, 18, 19 एवं 20; BNSS, 2023 — धारा 173(1)(क) (महिला पुलिस अधिकारी द्वारा बयान लेखबद्ध करना) एवं 173(2)।',
      prayer:
        'बीएनएसएस धारा 173(1)(क) के अनुसार महिला पुलिस अधिकारी द्वारा मेरा बयान दर्ज कराकर लागू बीएनएस धाराओं में एफआईआर पंजीकृत करें, तत्काल सुरक्षा तथा महिला हेल्पडेस्क (181) व संरक्षण अधिकारी (DV Act 2005) से समन्वय सुनिश्चित करें और धारा 173(2) बीएनएसएस के तहत निःशुल्क प्रति प्रदान करें।',
      spPrayer:
        'बीएनएसएस धारा 173(4) के अंतर्गत थाना प्रभारी को निर्देश दें कि महिला अधिकारी द्वारा बयान दर्ज कर तत्काल एफआईआर लिखी जाए तथा पीड़िता को सुरक्षा व संरक्षण अधिकारी सहायता उपलब्ध कराई जाए।',
      defaultNarrative:
        'उक्त संबंध/परिस्थिति में मेरे विरुद्ध उत्पीड़न, क्रूरता, पीछा करने या घरेलू हिंसा की घटना हुई है, जिस पर तत्काल एफआईआर व सुरक्षा की आवश्यकता है।',
    },
    or: {
      title: 'ମହିଳା ନିର୍ଯାତନା / ଘରୋଇ ହିଂସା',
      subject:
        'ବିଏନଏସ୍ ଧାରା 74/75/78/85/86, ଘରୋଇ ହିଂସା ଆଇନ 2005 ଓ ବିଏନଏସ୍ଏସ୍ ଧାରା 173(1)(କ) ଅଧୀନରେ ଏଫ୍ଆଇଆର୍ ଓ ତୁରନ୍ତ ସୁରକ୍ଷା ଆବେଦନ',
      spSubject:
        'ମହିଳା ଅପରାଧ ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକରଣ ଓ ସୁରକ୍ଷା ପାଇଁ ବିଏନଏସ୍ଏସ୍ ଧାରା 173(4) ଅଧୀନରେ ଏସ୍ପି/ଡିସିପିଙ୍କୁ ଆବେଦନ',
      laws: 'ଭାରତୀୟ ନ୍ୟାୟ ସଂହିତା (BNS), 2023 — ଧାରା 74, 75, 78, 85 ଓ 86 [ଯଥାପ୍ରଯୁଜ୍ୟ]; ଘରୋଇ ହିଂସାରୁ ମହିଳା ସୁରକ୍ଷା ଆଇନ, 2005 — ଧାରା 12, 18, 19 ଓ 20; BNSS, 2023 — ଧାରା 173(1)(କ) (ମହିଳା ପୋଲିସ୍ ଅଧିକାରୀଙ୍କ ଦ୍ୱାରା ବୟାନ) ଓ 173(2)।',
      prayer:
        'ବିଏନଏସ୍ଏସ୍ ଧାରା 173(1)(କ) ଅନୁଯାୟୀ ଜଣେ ମହିଳା ପୋଲିସ୍ ଅଧିକାରୀଙ୍କ ଦ୍ୱାରା ମୋର ବୟାନ ଲିପିବଦ୍ଧ କରି ପ୍ରଯୁଜ୍ୟ ବିଏନଏସ୍ ଧାରାରେ ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକରଣ କରନ୍ତୁ, ତୁରନ୍ତ ସୁରକ୍ଷା ଓ ମହିଳା ହେଲ୍ପଡେସ୍କ (181) / ସୁରକ୍ଷା ଅଧିକାରୀଙ୍କ ସହାୟତା ଯୋଗାଇ ଦିଅନ୍ତୁ ଏବଂ ଧାରା 173(2) ଅନୁଯାୟୀ ମାଗଣା ନକଲ ଦିଅନ୍ତୁ।',
      spPrayer:
        'ବିଏନଏସ୍ଏସ୍ ଧାରା 173(4) ଅଧୀନରେ ଥାନା ଅଧିକାରୀଙ୍କୁ ମହିଳା ଅଧିକାରୀଙ୍କ ଦ୍ୱାରା ବୟାନ ରେକର୍ଡ କରି ତୁରନ୍ତ ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକରଣ ଓ ସୁରକ୍ଷା ବ୍ୟବସ୍ଥା କରିବାକୁ ନିର୍ଦ୍ଦେଶ ଦିଅନ୍ତୁ।',
      defaultNarrative:
        'ଉପରୋକ୍ତ ସମ୍ପର୍କ/ପରିସ୍ଥିତିରେ ମୋ ପ୍ରତି ନିର୍ଯାତନା, ନିଷ୍ଠୁରତା କିମ୍ବା ଘରୋଇ ହିଂସା ଘଟିଅଛି ଏବଂ ତୁରନ୍ତ ଏଫ୍ଆଇଆର୍ ଓ ସୁରକ୍ଷା ଆବଶ୍ୟକ।',
    },
  },

  assault: {
    extraFieldKeys: ['injuryMlcStatus', 'witnessDetails'],
    en: {
      title: 'Assault / Criminal Intimidation',
      subject:
        'FIR under Section 173 BNSS & Sections 115(2), 117(2), 126(2), 351(2)/(3) BNS, 2023 for Assault & Criminal Intimidation',
      spSubject:
        'Application under Section 173(4) BNSS, 2023 for Registration of Assault & Intimidation FIR (BNS Sec. 115(2)/117(2)/351)',
      laws: 'Bharatiya Nyaya Sanhita (BNS), 2023 — Sections 115(2) (voluntarily causing hurt), 117(2) (if grievous hurt), 126(2) (wrongful restraint), & 351(2)/(3) (criminal intimidation); Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023 — Sections 173(1) & 173(2).',
      prayer:
        'register an FIR under Section 173 BNSS and Sections 115(2)/117(2)/126(2)/351 BNS, arrange prompt Medical / Medico-Legal Certificate (MLC) examination, record eyewitness statements and preserve CCTV footage, ensure preventive protection against further threats, and provide a free signed FIR copy under Section 173(2) BNSS.',
      spPrayer:
        'direct the Officer-in-Charge under Section 173(4) BNSS, 2023 to register the FIR immediately, ensure MLC medical documentation and eyewitness/CCTV preservation, and provide preventive protection.',
      defaultNarrative:
        'I was subjected to physical assault, wrongful restraint, and/or criminal intimidation at the stated time and place, resulting in the injuries/threats detailed above.',
    },
    hi: {
      title: 'मारपीट / आपराधिक धमकी',
      subject:
        'बीएनएसएस धारा 173 व बीएनएस धारा 115(2), 117(2), 126(2), 351(2)/(3) के अंतर्गत मारपीट एवं आपराधिक धमकी की एफआईआर',
      spSubject:
        'मारपीट व धमकी की एफआईआर दर्ज न होने पर बीएनएसएस धारा 173(4) के अंतर्गत एसपी/डीसीपी को आवेदन',
      laws: 'भारतीय न्याय संहिता (BNS), 2023 — धारा 115(2) (स्वेच्छया उपहति), 117(2) (गंभीर चोट होने पर), 126(2) (सदोष अवरोध), एवं 351(2)/(3) (आपराधिक अभित्रास/धमकी); BNSS, 2023 — धारा 173(1) एवं 173(2)।',
      prayer:
        'बीएनएसएस धारा 173 व बीएनएस धारा 115(2)/117(2)/126(2)/351 के अंतर्गत एफआईआर दर्ज करें, चिकित्सकीय/एमएलसी परीक्षण कराएं, प्रत्यक्षदर्शियों के बयान व सीसीटीवी फुटेज सुरक्षित करें, निवारक सुरक्षा प्रदान करें और धारा 173(2) के तहत निःशुल्क प्रति दें।',
      spPrayer:
        'बीएनएसएस धारा 173(4) के अंतर्गत थाना प्रभारी को तत्काल एफआईआर दर्ज करने, एमएलसी व सीसीटीवी/गवाह साक्ष्य सुरक्षित करने और निवारक सुरक्षा देने का निर्देश दें।',
      defaultNarrative:
        'बताए गए समय व स्थान पर मेरे साथ मारपीट, रास्ता रोकने और/अथवा आपराधिक धमकी की घटना घटित हुई।',
    },
    or: {
      title: 'ମାଡ଼ପିଟ / ଅପରାଧିକ ଧମକ',
      subject:
        'ବିଏନଏସ୍ଏସ୍ ଧାରା 173 ଓ ବିଏନଏସ୍ ଧାରା 115(2), 117(2), 126(2), 351(2)/(3) ଅଧୀନରେ ମାଡ଼ପିଟ ଓ ଅପରାଧିକ ଧମକ ଏଫ୍ଆଇଆର୍',
      spSubject:
        'ମାଡ଼ପିଟ ଓ ଧମକ ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକରଣ ନ ହେବାରୁ ବିଏନଏସ୍ଏସ୍ ଧାରା 173(4) ଅଧୀନରେ ଏସ୍ପି/ଡିସିପିଙ୍କୁ ଆବେଦନ',
      laws: 'ଭାରତୀୟ ନ୍ୟାୟ ସଂହିତା (BNS), 2023 — ଧାରା 115(2) (ଆଘାତ), 117(2) (ଗୁରୁତର ଆଘାତ ହେଲେ), 126(2) (ଅନ୍ୟାୟ ଅବରୋଧ), ଓ 351(2)/(3) (ଅପରାଧିକ ଧମକ); BNSS, 2023 — ଧାରା 173(1) ଓ 173(2)।',
      prayer:
        'ବିଏନଏସ୍ଏସ୍ ଧାରା 173 ଓ ବିଏନଏସ୍ ଧାରା 115(2)/117(2)/126(2)/351 ଅଧୀନରେ ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକରଣ କରନ୍ତୁ, ଡାକ୍ତରୀ/ଏମଏଲସି ପରୀକ୍ଷା କରାନ୍ତୁ, ସାକ୍ଷୀଙ୍କ ବୟାନ ଓ ସିସିଟିଭି ଫୁଟେଜ୍ ସଂରକ୍ଷଣ କରନ୍ତୁ, ପ୍ରତିରୋଧକ ସୁରକ୍ଷା ଦିଅନ୍ତୁ ଏବଂ ଧାରା 173(2) ଅନୁଯାୟୀ ମାଗଣା ନକଲ ଦିଅନ୍ତୁ।',
      spPrayer:
        'ବିଏନଏସ୍ଏସ୍ ଧାରା 173(4) ଅଧୀନରେ ଥାନା ଅଧିକାରୀଙ୍କୁ ତୁରନ୍ତ ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକରଣ, ଏମଏଲସି ଓ ସିସିଟିଭି/ସାକ୍ଷୀ ପ୍ରମାଣ ସଂରକ୍ଷଣ ଏବଂ ସୁରକ୍ଷା ଦେବାକୁ ନିର୍ଦ୍ଦେଶ ଦିଅନ୍ତୁ।',
      defaultNarrative:
        'ଉଲ୍ଲିଖିତ ସମୟ ଓ ସ୍ଥାନରେ ମୋ ସହିତ ଶାରୀରିକ ଆକ୍ରମଣ, ଅବରୋଧ ଏବଂ/କିମ୍ବା ଅପରାଧିକ ଧମକ ଘଟଣା ଘଟିଅଛି।',
    },
  },

  cheating_forgery: {
    extraFieldKeys: ['fraudAmountOrDoc', 'evidenceList'],
    en: {
      title: 'Cheating / Forgery',
      subject:
        'FIR for Cheating, Criminal Breach of Trust & Forgery under BNS Sec. 318(4), 316(2), 336(2)/(3), 340(2) & BNSS Sec. 173',
      spSubject:
        'Application under Section 173(4) BNSS, 2023 for Registration of Cheating & Forgery FIR (BNS Sec. 318(4)/316(2)/336/340)',
      laws: 'Bharatiya Nyaya Sanhita (BNS), 2023 — Sections 318(4) (cheating and dishonestly inducing delivery of property), 316(2) (criminal breach of trust), 336(2)/(3) (forgery), & 340(2) (using forged document as genuine); Bharatiya Sakshya Adhiniyam (BSA), 2023 — Section 63; BNSS, 2023 — Sections 173(1) & 173(2).',
      prayer:
        'register an FIR under Sections 318(4), 316(2), 336(2)/(3) and 340(2) BNS, seize the forged/questioned instruments for forensic verification, trace the bank/digital trail with Section 63 BSA, 2023 records, and furnish a free signed FIR copy under Section 173(2) BNSS.',
      spPrayer:
        'direct the Officer-in-Charge under Section 173(4) BNSS, 2023 to register the cheating and forgery FIR immediately, seize questioned documents for forensic examination, and preserve bank/electronic records under Section 63 BSA, 2023.',
      defaultNarrative:
        'The accused dishonestly induced me and/or forged and used fabricated documents as genuine, causing wrongful financial/legal loss as set out above.',
    },
    hi: {
      title: 'धोखाधड़ी / जालसाजी',
      subject:
        'बीएनएस धारा 318(4), 316(2), 336(2)/(3), 340(2) व बीएनएसएस धारा 173 के अंतर्गत धोखाधड़ी एवं जालसाजी की एफआईआर',
      spSubject:
        'धोखाधड़ी व जालसाजी की एफआईआर दर्ज न होने पर बीएनएसएस धारा 173(4) के अंतर्गत एसपी/डीसीपी को आवेदन',
      laws: 'भारतीय न्याय संहिता (BNS), 2023 — धारा 318(4) (छल), 316(2) (आपराधिक न्यासभंग), 336(2)/(3) (कूटकरण/जालसाजी), एवं 340(2) (कूटकृत दस्तावेज़ का उपयोग); BSA, 2023 — धारा 63; BNSS, 2023 — धारा 173(1) एवं 173(2)।',
      prayer:
        'बीएनएस धारा 318(4), 316(2), 336(2)/(3) व 340(2) के तहत एफआईआर दर्ज करें, संदिग्ध/जाली दस्तावेज़ों को जब्त कर फोरेंसिक जांच कराएं, बीएसए धारा 63 के अंतर्गत बैंक/डिजिटल ट्रेल सुरक्षित करें और धारा 173(2) बीएनएसएस के तहत निःशुल्क प्रति प्रदान करें।',
      spPrayer:
        'बीएनएसएस धारा 173(4) के अंतर्गत थाना प्रभारी को धोखाधड़ी व जालसाजी की एफआईआर दर्ज करने, जाली दस्तावेज़ जब्त कर फोरेंसिक जांच कराने व बीएसए धारा 63 रिकॉर्ड सुरक्षित रखने का निर्देश दें।',
      defaultNarrative:
        'आरोपी ने बेईमानी से छल कर और/या कूटकृत दस्तावेज़ तैयार कर असली के रूप में उपयोग किया, जिससे मुझे उपरोक्त आर्थिक/विधिक हानि हुई।',
    },
    or: {
      title: 'ଠକେଇ / ଜାଲିଆତି',
      subject:
        'ବିଏନଏସ୍ ଧାରା 318(4), 316(2), 336(2)/(3), 340(2) ଓ ବିଏନଏସ୍ଏସ୍ ଧାରା 173 ଅଧୀନରେ ଠକେଇ ଓ ଜାଲିଆତି ଏଫ୍ଆଇଆର୍',
      spSubject:
        'ଠକେଇ ଓ ଜାଲିଆତି ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକରଣ ନ ହେବାରୁ ବିଏନଏସ୍ଏସ୍ ଧାରା 173(4) ଅଧୀନରେ ଏସ୍ପି/ଡିସିପିଙ୍କୁ ଆବେଦନ',
      laws: 'ଭାରତୀୟ ନ୍ୟାୟ ସଂହିତା (BNS), 2023 — ଧାରା 318(4) (ପ୍ରତାରଣା), 316(2) (ବିଶ୍ୱାସଭଙ୍ଗ), 336(2)/(3) (ଜାଲିଆତି), ଓ 340(2) (ଜାଲ୍ ଦସ୍ତାବିଜ ବ୍ୟବହାର); BSA, 2023 — ଧାରା 63; BNSS, 2023 — ଧାରା 173(1) ଓ 173(2)।',
      prayer:
        'ବିଏନଏସ୍ ଧାରା 318(4), 316(2), 336(2)/(3) ଓ 340(2) ଅଧୀନରେ ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକରଣ କରନ୍ତୁ, ଜାଲ୍ ଦସ୍ତାବିଜ ଜବତ କରି ଫୋରେନସିକ୍ ପରୀକ୍ଷା କରାନ୍ତୁ, ବିଏସ୍ଏ ଧାରା 63 ଅନୁଯାୟୀ ବ୍ୟାଙ୍କ/ଡିଜିଟାଲ୍ ତଥ୍ୟ ସଂଗ୍ରହ କରନ୍ତୁ ଏବଂ ଧାରା 173(2) ଅନୁଯାୟୀ ମାଗଣା ନକଲ ଦିଅନ୍ତୁ।',
      spPrayer:
        'ବିଏନଏସ୍ଏସ୍ ଧାରା 173(4) ଅଧୀନରେ ଥାନା ଅଧିକାରୀଙ୍କୁ ଠକେଇ ଓ ଜାଲିଆତି ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକରଣ, ଦସ୍ତାବିଜ ଜବତ ଓ ଫୋରେନସିକ୍ ଯାଞ୍ଚ ଏବଂ ବିଏସ୍ଏ ଧାରା 63 ପ୍ରମାଣ ସଂରକ୍ଷଣ ପାଇଁ ନିର୍ଦ୍ଦେଶ ଦିଅନ୍ତୁ।',
      defaultNarrative:
        'ଅଭିଯୁକ୍ତ ଅସାଧୁ ଭାବେ ପ୍ରତାରଣା କରି ଏବଂ/କିମ୍ବା ଜାଲ୍ ଦସ୍ତାବିଜ ପ୍ରସ୍ତୁତ କରି ପ୍ରକୃତ ଭାବେ ବ୍ୟବହାର କରି ମୋତେ ଉପରୋକ୍ତ ଆର୍ଥିକ ଓ ଆଇନଗତ କ୍ଷତି ପହଞ୍ଚାଇଅଛନ୍ତି।',
    },
  },
};

export const NOTICE_REPORT_PROFILES = {
  tenant_deposit: {
    extraFieldKeys: ['claimAmount', 'keyDate'],
    en: {
      title: 'Tenant Security Deposit Refund',
      defaultSubject: 'Legal Notice for Refund of Withheld Residential Security Deposit',
      defaultDemand:
        'refund the full withheld security deposit (after lawful, itemized deductions if any) directly to my bank account',
      laws: 'Transfer of Property Act, 1882 — Sections 108(q) & 105; Indian Contract Act, 1872 — Sections 73 & 74.',
      forum: 'Civil Court / Rent Authority in {district}',
    },
    hi: {
      title: 'किरायेदार सुरक्षा जमा वापसी',
      defaultSubject: 'रोकी गई आवासीय सुरक्षा जमा राशि की वापसी हेतु कानूनी नोटिस',
      defaultDemand:
        'रोकी गई संपूर्ण सुरक्षा जमा राशि (वैध व विवरण सहित कटौती यदि कोई हो, के पश्चात) सीधे मेरे बैंक खाते में वापस करें',
      laws: 'संपत्ति अंतरण अधिनियम, 1882 — धारा 108(q) एवं 105; भारतीय संविदा अधिनियम, 1872 — धारा 73 एवं 74।',
      forum: '{district} स्थित सक्षम दीवानी न्यायालय / किराया प्राधिकरण',
    },
    or: {
      title: 'ଭଡ଼ାଟିଆ ସିକ୍ୟୁରିଟି ଡିପୋଜିଟ୍ ଫେରସ୍ତ',
      defaultSubject: 'ଅଟକ ଥିବା ଆବାସିକ ସିକ୍ୟୁରିଟି ଡିପୋଜିଟ୍ ଫେରସ୍ତ ପାଇଁ ଆଇନଗତ ନୋଟିସ୍',
      defaultDemand:
        'ଅଟକ ରଖାଯାଇଥିବା ସମ୍ପୂର୍ଣ୍ଣ ସିକ୍ୟୁରିଟି ଡିପୋଜିଟ୍ ରାଶି (ଯଦି କୌଣସି ବୈଧ ହିସାବଭୁକ୍ତ କଟୌତି ଥାଏ ତାହା ବାଦ ଦେଇ) ମୋ ବ୍ୟାଙ୍କ ଖାତାକୁ ଫେରସ୍ତ କରନ୍ତୁ',
      laws: 'ସମ୍ପତ୍ତି ହସ୍ତାନ୍ତର ଆଇନ, 1882 — ଧାରା 108(q) ଓ 105; ଭାରତୀୟ ଚୁକ୍ତି ଆଇନ, 1872 — ଧାରା 73 ଓ 74।',
      forum: '{district} ର ଉପଯୁକ୍ତ ଦେୱାନୀ ଅଦାଲତ / ଭଡ଼ା ପ୍ରାଧିକରଣ',
    },
  },

  unlawful_eviction: {
    extraFieldKeys: ['propertyAddress', 'keyDate'],
    en: {
      title: 'Unlawful Eviction Stay Notice',
      defaultSubject: 'Legal Notice to Cease Unlawful Eviction, Lockout & Interference with Peaceful Possession',
      defaultDemand:
        'immediately cease all unlawful eviction threats, restore unhindered access/utilities, and follow due process under Section 106 TPA',
      laws: 'Transfer of Property Act, 1882 — Section 106; Specific Relief Act, 1963 — Section 6; Bharatiya Nyaya Sanhita (BNS), 2023 — Sections 329(3)/(4) (Criminal Trespass).',
      forum: 'Civil Court (Injunction / Sec. 6 SRA) & Police Station in {district}',
    },
    hi: {
      title: 'अवैध बेदखली रोक नोटिस',
      defaultSubject: 'अवैध बेदखली, तालाबंदी व शांतिपूर्ण कब्जे में हस्तक्षेप रोकने हेतु कानूनी नोटिस',
      defaultDemand:
        'अवैध बेदखली की सभी कार्रवाइयाँ तुरंत बंद करें, निर्बाध प्रवेश व आवश्यक सेवाएं बहाल करें तथा टीपीए धारा 106 की विधिक प्रक्रिया का पालन करें',
      laws: 'संपत्ति अंतरण अधिनियम, 1882 — धारा 106; विनिर्दिष्ट अनुतोष अधिनियम, 1963 — धारा 6; भारतीय न्याय संहिता (BNS), 2023 — धारा 329(3)/(4)।',
      forum: '{district} स्थित दीवानी न्यायालय (निषेधाज्ञा / धारा 6 SRA) एवं स्थानीय पुलिस थाना',
    },
    or: {
      title: 'ବେଆଇନ ଉଚ୍ଛେଦ ରୋକ୍ ନୋଟିସ୍',
      defaultSubject: 'ବେଆଇନ ଉଚ୍ଛେଦ, ତାଲାବନ୍ଦୀ ଏବଂ ଶାନ୍ତିପୂର୍ଣ୍ଣ ଦଖଲରେ ହସ୍ତକ୍ଷେପ ବନ୍ଦ ପାଇଁ ଆଇନଗତ ନୋଟିସ୍',
      defaultDemand:
        'ସମସ୍ତ ବେଆଇନ ଉଚ୍ଛେଦ ଉଦ୍ୟମ ତୁରନ୍ତ ବନ୍ଦ କରନ୍ତୁ, ନିରବଚ୍ଛିନ୍ନ ପ୍ରବେଶ ଓ ମୌଳିକ ସୁବିଧା ପୁନଃସ୍ଥାପନ କରନ୍ତୁ ଏବଂ TPA ଧାରା 106 ଆଇନଗତ ପ୍ରକ୍ରିୟା ପାଳନ କରନ୍ତୁ',
      laws: 'ସମ୍ପତ୍ତି ହସ୍ତାନ୍ତର ଆଇନ, 1882 — ଧାରା 106; ନିର୍ଦ୍ଦିଷ୍ଟ ପ୍ରତିକାର ଆଇନ, 1963 — ଧାରା 6; ଭାରତୀୟ ନ୍ୟାୟ ସଂହିତା (BNS), 2023 — ଧାରା 329(3)/(4)।',
      forum: '{district} ର ଦେୱାନୀ ଅଦାଲତ (ନିଷେଧାଜ୍ଞା / ଧାରା 6 SRA) ଓ ପୋଲିସ୍ ଥାନା',
    },
  },

  unpaid_salary: {
    extraFieldKeys: ['claimAmount', 'keyDate'],
    en: {
      title: 'Corporate Unpaid Salary / FnF Recovery',
      defaultSubject: 'Legal Notice for Recovery of Withheld Salary, Full & Final Settlement & Service Documents',
      defaultDemand:
        'disburse all pending salary / full & final settlement dues along with experience and relieving letters',
      laws: 'Code on Wages, 2019 — Sections 17(1) & 17(2); Payment of Wages Act, 1936 — Section 15; Indian Contract Act, 1872 — Section 73.',
      forum: 'Labour Commissioner / Authority under Code on Wages & Civil Court in {district}',
    },
    hi: {
      title: 'कॉर्पोरेट बकाया वेतन / पूर्ण निपटान वसूली',
      defaultSubject: 'रोके गए वेतन, पूर्ण एवं अंतिम निपटान (FnF) व सेवा दस्तावेज़ों की वसूली हेतु कानूनी नोटिस',
      defaultDemand:
        'संपूर्ण बकाया वेतन / पूर्ण एवं अंतिम निपटान राशि का भुगतान करें तथा कार्यमुक्ति व अनुभव पत्र जारी करें',
      laws: 'वेतन संहिता, 2019 — धारा 17(1) एवं 17(2); मजदूरी संदाय अधिनियम, 1936 — धारा 15; भारतीय संविदा अधिनियम, 1872 — धारा 73।',
      forum: '{district} स्थित श्रम आयुक्त / वेतन संहिता प्राधिकरण एवं दीवानी न्यायालय',
    },
    or: {
      title: 'କର୍ପୋରେଟ୍ ବକେୟା ଦରମା / ପୂର୍ଣ୍ଣ ହିସାବ ଆଦାୟ',
      defaultSubject: 'ଅଟକ ଥିବା ଦରମା, ସମ୍ପୂର୍ଣ୍ଣ ଚୂଡ଼ାନ୍ତ ହିସାବ (FnF) ଓ ସେବା ପ୍ରମାଣପତ୍ର ପ୍ରଦାନ ପାଇଁ ଆଇନଗତ ନୋଟିସ୍',
      defaultDemand:
        'ସମସ୍ତ ବକେୟା ଦରମା / ଚୂଡ଼ାନ୍ତ ହିସାବ ରାଶି ପୈଠ କରିବା ସହିତ ଅଭିଜ୍ଞତା ଓ ରିଲିଭିଂ ପତ୍ର ପ୍ରଦାନ କରନ୍ତୁ',
      laws: 'ବେତନ ସଂହିତା, 2019 — ଧାରା 17(1) ଓ 17(2); ମଜୁରୀ ପ୍ରଦାନ ଆଇନ, 1936 — ଧାରା 15; ଭାରତୀୟ ଚୁକ୍ତି ଆଇନ, 1872 — ଧାରା 73।',
      forum: '{district} ର ଶ୍ରମ ଆୟୁକ୍ତ / ବେତନ ସଂହିତା ପ୍ରାଧିକରଣ ଏବଂ ଦେୱାନୀ ଅଦାଲତ',
    },
  },

  consumer_refund: {
    extraFieldKeys: ['claimAmount', 'referenceDoc'],
    en: {
      title: 'Consumer Protection / Refund Notice',
      defaultSubject: 'Legal Notice under Consumer Protection Act, 2019 for Deficiency in Service / Defective Goods & Refund',
      defaultDemand:
        'refund the full paid consideration or replace the defective product/rectify the deficiency along with compensation',
      laws: 'Consumer Protection Act, 2019 — Sections 2(9) (Consumer Rights), 2(11) (Deficiency), 2(47) (Unfair Trade Practice), & Sections 34–35.',
      forum: 'District Consumer Disputes Redressal Commission (DCDRC) & E-Daakhil Portal in {district}',
    },
    hi: {
      title: 'उपभोक्ता संरक्षण / धनवापसी नोटिस',
      defaultSubject: 'उपभोक्ता संरक्षण अधिनियम, 2019 के अंतर्गत सेवा में कमी / दोषपूर्ण उत्पाद व धनवापसी हेतु कानूनी नोटिस',
      defaultDemand:
        'भुगतान की गई पूरी राशि वापस करें अथवा दोषपूर्ण उत्पाद बदलकर/सेवा त्रुटि सुधारकर उचित मुआवजा प्रदान करें',
      laws: 'उपभोक्ता संरक्षण अधिनियम, 2019 — धारा 2(9), 2(11), 2(47), एवं धारा 34–35।',
      forum: '{district} स्थित जिला उपभोक्ता विवाद प्रतितोष आयोग (DCDRC) एवं ई-दाखिल पोर्टल',
    },
    or: {
      title: 'ଉପଭୋକ୍ତା ସୁରକ୍ଷା / ଟଙ୍କା ଫେରସ୍ତ ନୋଟିସ୍',
      defaultSubject: 'ଉପଭୋକ୍ତା ସୁରକ୍ଷା ଆଇନ, 2019 ଅଧୀନରେ ସେବା ତ୍ରୁଟି / ତ୍ରୁଟିପୂର୍ଣ୍ଣ ସାମଗ୍ରୀ ଓ ଟଙ୍କା ଫେରସ୍ତ ପାଇଁ ଆଇନଗତ ନୋଟିସ୍',
      defaultDemand:
        'ପ୍ରଦତ୍ତ ସମ୍ପୂର୍ଣ୍ଣ ମୂଲ୍ୟ ଫେରସ୍ତ କରନ୍ତୁ କିମ୍ବା ତ୍ରୁଟିପୂର୍ଣ୍ଣ ସାମଗ୍ରୀ ବଦଳାଇ/ସେବା ତ୍ରୁଟି ସୁଧାରି ଉପଯୁକ୍ତ କ୍ଷତିପୂରଣ ପ୍ରଦାନ କରନ୍ତୁ',
      laws: 'ଉପଭୋକ୍ତା ସୁରକ୍ଷା ଆଇନ, 2019 — ଧାରା 2(9), 2(11), 2(47), ଏବଂ ଧାରା 34–35।',
      forum: '{district} ର ଜିଲ୍ଲା ଉପଭୋକ୍ତା ବିବାଦ ପ୍ରତିକାର ଆୟୋଗ (DCDRC) ଓ ଇ-ଦାଖିଲ୍ ପୋର୍ଟାଲ୍',
    },
  },

  vendor_default: {
    extraFieldKeys: ['claimAmount', 'referenceDoc'],
    en: {
      title: 'Vendor / Contract Payment Default',
      defaultSubject: 'Legal Notice for Recovery of Overdue Invoice / Contractual Payment Default & Interest',
      defaultDemand:
        'clear the overdue principal invoice amount along with contractual / statutory interest',
      laws: 'Indian Contract Act, 1872 — Sections 37, 55 & 73; MSMED Act, 2006 — Sections 15 & 16 (if registered MSME); Negotiable Instruments Act, 1881 — Section 138 (if cheque dishonoured).',
      forum: 'Civil / Commercial Court (or MSEFC if MSME) in {district}',
    },
    hi: {
      title: 'विक्रेता / अनुबंध भुगतान चूक',
      defaultSubject: 'बकाया चालान / अनुबंध भुगतान चूक व ब्याज की वसूली हेतु कानूनी नोटिस',
      defaultDemand:
        'बकाया मूल बिल राशि का अनुबंधित / वैधानिक ब्याज सहित पूर्ण भुगतान करें',
      laws: 'भारतीय संविदा अधिनियम, 1872 — धारा 37, 55 एवं 73; MSME विकास अधिनियम, 2006 — धारा 15 एवं 16 (पंजीकृत MSME होने पर); परक्राम्य लिखत अधिनियम, 1881 — धारा 138 (चेक अनादरण होने पर)।',
      forum: '{district} स्थित दीवानी / वाणिज्यिक न्यायालय (अथवा MSME होने पर MSEFC)',
    },
    or: {
      title: 'ବିକ୍ରେତା / ଚୁକ୍ତି ଦେୟ ଖିଲାପ',
      defaultSubject: 'ବକେୟା ଇନଭଏସ୍ / ଚୁକ୍ତି ଦେୟ ଖିଲାପ ଓ ସୁଧ ଆଦାୟ ପାଇଁ ଆଇନଗତ ନୋଟିସ୍',
      defaultDemand:
        'ବକେୟା ମୂଳ ବିଲ୍ ରାଶି ସହିତ ଚୁକ୍ତିଗତ / ଆଇନଗତ ସୁଧ ପୈଠ କରନ୍ତୁ',
      laws: 'ଭାରତୀୟ ଚୁକ୍ତି ଆଇନ, 1872 — ଧାରା 37, 55 ଓ 73; MSMED ଆଇନ, 2006 — ଧାରା 15 ଓ 16 (ପଞ୍ଜୀକୃତ MSME ହେଲେ); NI ଆଇନ, 1881 — ଧାରା 138 (ଚେକ୍ ବାଉନ୍ସ ହେଲେ)।',
      forum: '{district} ର ଦେୱାନୀ / ବାଣିଜ୍ୟିକ ଅଦାଲତ (କିମ୍ବା MSME ହେଲେ MSEFC)',
    },
  },
};

export function resolveFirProfileKey(categoryText = '', templateType = 'fir') {
  const raw = String(categoryText || '').trim().toLowerCase();

  if (templateType === 'stolen-phone-fir' && !raw) {
    return 'stolen_phone';
  }

  for (const key of FIR_PROFILE_ORDER) {
    const p = FIR_REPORT_PROFILES[key];
    if (
      p.en.title.toLowerCase() === raw ||
      p.hi.title.toLowerCase() === raw ||
      p.or.title.toLowerCase() === raw
    ) {
      return key;
    }
  }

  if (
    raw.includes('mobile') ||
    raw.includes('phone') ||
    raw.includes('imei') ||
    raw.includes('ceir') ||
    raw.includes('handset') ||
    raw.includes('snatch') ||
    raw.includes('मोबाइल') ||
    raw.includes('फोन') ||
    raw.includes('ଆଇଏମ୍ଇଆଇ') ||
    raw.includes('ମୋବାଇଲ୍') ||
    raw.includes('ଫୋନ୍')
  ) {
    return 'stolen_phone';
  }

  if (
    raw.includes('cyber') ||
    raw.includes('upi') ||
    raw.includes('otp') ||
    raw.includes('phishing') ||
    raw.includes('1930') ||
    raw.includes('ncrp') ||
    raw.includes('साइबर') ||
    raw.includes('यूपीआई') ||
    raw.includes('ସାଇବର') ||
    raw.includes('ୟୁପିଆଇ')
  ) {
    return 'cyber_fraud';
  }

  if (
    raw.includes('women') ||
    raw.includes('woman') ||
    raw.includes('domestic') ||
    raw.includes('dowry') ||
    raw.includes('stalking') ||
    raw.includes('modesty') ||
    raw.includes('cruelty') ||
    raw.includes('harass') ||
    raw.includes('posh') ||
    raw.includes('dv') ||
    raw.includes('महिला') ||
    raw.includes('घरेलू हिंसा') ||
    raw.includes('दहेज') ||
    raw.includes('उत्पीड़न') ||
    raw.includes('ମହିଳା') ||
    raw.includes('ଘରୋଇ ହିଂସା') ||
    raw.includes('ନିର୍ଯାତନା')
  ) {
    return 'women_dv';
  }

  if (
    raw.includes('assault') ||
    raw.includes('hurt') ||
    raw.includes('injury') ||
    raw.includes('intimidation') ||
    raw.includes('threat') ||
    raw.includes('mlc') ||
    raw.includes('violence') ||
    raw.includes('मारपीट') ||
    raw.includes('धमकी') ||
    raw.includes('चोट') ||
    raw.includes('ମାଡ଼ପିଟ') ||
    raw.includes('ଧମକ') ||
    raw.includes('ଆଘାତ')
  ) {
    return 'assault';
  }

  if (
    raw.includes('cheating') ||
    raw.includes('forgery') ||
    raw.includes('forged') ||
    raw.includes('breach of trust') ||
    raw.includes('धोखाधड़ी') ||
    raw.includes('जालसाजी') ||
    raw.includes('ଠକେଇ') ||
    raw.includes('ଜାଲିଆତି')
  ) {
    return 'cheating_forgery';
  }

  if (
    raw.includes('theft') ||
    raw.includes('stolen') ||
    raw.includes('burglary') ||
    raw.includes('robbery') ||
    raw.includes('property loss') ||
    raw.includes('चोरी') ||
    raw.includes('संपत्ति हानि') ||
    raw.includes('ଚୋରି') ||
    raw.includes('ସମ୍ପତ୍ତି କ୍ଷତି')
  ) {
    return 'theft';
  }

  return templateType === 'stolen-phone-fir' ? 'stolen_phone' : 'theft';
}

export function resolveNoticeProfileKey(categoryText = '') {
  const raw = String(categoryText || '').trim().toLowerCase();

  for (const key of NOTICE_PROFILE_ORDER) {
    const p = NOTICE_REPORT_PROFILES[key];
    if (
      p.en.title.toLowerCase() === raw ||
      p.hi.title.toLowerCase() === raw ||
      p.or.title.toLowerCase() === raw
    ) {
      return key;
    }
  }

  if (
    raw.includes('evict') ||
    raw.includes('lockout') ||
    raw.includes('vacate') ||
    raw.includes('possession') ||
    raw.includes('बेदखली') ||
    raw.includes('ଉଚ୍ଛେଦ')
  ) {
    return 'unlawful_eviction';
  }

  if (
    raw.includes('deposit') ||
    raw.includes('tenant') ||
    raw.includes('landlord') ||
    raw.includes('rent') ||
    raw.includes('housing') ||
    raw.includes('किरायेदार') ||
    raw.includes('सुरक्षा जमा') ||
    raw.includes('किराया') ||
    raw.includes('ଭଡ଼ାଟିଆ') ||
    raw.includes('ସିକ୍ୟୁରିଟି') ||
    raw.includes('ଘରମାଲିକ')
  ) {
    return 'tenant_deposit';
  }

  if (
    raw.includes('salary') ||
    raw.includes('wage') ||
    raw.includes('fnf') ||
    raw.includes('employment') ||
    raw.includes('relieving') ||
    raw.includes('payroll') ||
    raw.includes('वेतन') ||
    raw.includes('मजदूरी') ||
    raw.includes('दरमा') ||
    raw.includes('ଦରମା') ||
    raw.includes('ବେତନ')
  ) {
    return 'unpaid_salary';
  }

  if (
    raw.includes('consumer') ||
    raw.includes('defective') ||
    raw.includes('refund') ||
    raw.includes('warranty') ||
    raw.includes('उपभोक्ता') ||
    raw.includes('धनवापसी') ||
    raw.includes('ଉପଭୋକ୍ତା')
  ) {
    return 'consumer_refund';
  }

  if (
    raw.includes('vendor') ||
    raw.includes('invoice') ||
    raw.includes('msme') ||
    raw.includes('cheque') ||
    raw.includes('contract') ||
    raw.includes('corporate') ||
    raw.includes('विक्रेता') ||
    raw.includes('अनुबंध') ||
    raw.includes('ବିକ୍ରେତା') ||
    raw.includes('ଚୁକ୍ତି')
  ) {
    return 'vendor_default';
  }

  return 'tenant_deposit';
}

export function isNoticeLikeCategory(categoryText = '') {
  const raw = String(categoryText || '').trim().toLowerCase();
  if (!raw) return false;

  const criminalSignals = [
    'theft',
    'stolen',
    'mobile',
    'cyber',
    'assault',
    'forgery',
    'harassment',
    'domestic violence',
    'fir',
    'police',
    'चोरी',
    'साइबर',
    'मारपीट',
    'जालसाजी',
    'महिला',
    'ଚୋରି',
    'ସାଇବର',
    'ମାଡ଼ପିଟ',
    'ଜାଲିଆତି',
    'ମହିଳା',
  ];
  if (criminalSignals.some((kw) => raw.includes(kw))) {
    return false;
  }

  const noticeSignals = [
    'tenant',
    'landlord',
    'deposit',
    'evict',
    'rent',
    'housing',
    'salary',
    'wage',
    'fnf',
    'employment',
    'corporate',
    'consumer',
    'refund',
    'vendor',
    'invoice',
    'contract',
    'msme',
    'cheque',
    'किरायेदार',
    'बेदखली',
    'वेतन',
    'मजदूरी',
    'उपभोक्ता',
    'विक्रेता',
    'अनुबंध',
    'ଭଡ଼ାଟିଆ',
    'ଉଚ୍ଛେଦ',
    'ଦରମା',
    'ବେତନ',
    'ଉପଭୋକ୍ତା',
    'ବିକ୍ରେତା',
    'ଚୁକ୍ତି',
  ];
  return noticeSignals.some((kw) => raw.includes(kw));
}

export function getAllDefaultNoticeSubjects() {
  const set = new Set();
  for (const key of NOTICE_PROFILE_ORDER) {
    const profile = NOTICE_REPORT_PROFILES[key];
    set.add(profile.en.defaultSubject);
    set.add(profile.hi.defaultSubject);
    set.add(profile.or.defaultSubject);
  }
  return Array.from(set);
}

export function getAllDefaultNoticeDemands() {
  const set = new Set();
  for (const key of NOTICE_PROFILE_ORDER) {
    const profile = NOTICE_REPORT_PROFILES[key];
    set.add(profile.en.defaultDemand);
    set.add(profile.hi.defaultDemand);
    set.add(profile.or.defaultDemand);
  }
  return Array.from(set);
}
