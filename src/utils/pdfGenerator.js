import { jsPDF } from 'jspdf';
import {
  FIR_REPORT_PROFILES,
  NOTICE_REPORT_PROFILES,
  resolveFirProfileKey,
  resolveNoticeProfileKey,
} from '../data/legalReportProfiles.js';

function addWrappedText(doc, text, x, y, maxWidth, lineHeight = 5.8) {
  const lines = doc.splitTextToSize(String(text || ''), maxWidth);
  let currentY = y;
  for (const line of lines) {
    if (currentY > 274) {
      doc.addPage();
      currentY = 20;
    }
    doc.text(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

const EXTRA_FIELD_LABELS = {
  en: {
    stolenProperty: 'Stolen Property Description',
    estimatedValue: 'Estimated Value (INR)',
    deviceDetails: 'Mobile Brand, Model & Color',
    imeiNumber: '15-Digit IMEI Number(s)',
    cyberAmount: 'Defrauded Amount (INR)',
    transactionId: 'UTR / Transaction ID / Bank Ref',
    fraudChannel: 'Fraud Channel / Phone / UPI ID / URL',
    relationshipOrContext: 'Relationship / Workplace Context',
    reliefSought: 'Immediate Protection / Relief Sought',
    injuryMlcStatus: 'Injury & MLC / Hospital Status',
    witnessDetails: 'Eyewitness / CCTV Availability',
    fraudAmountOrDoc: 'Disputed Amount / Questioned Document',
    evidenceList: 'Supporting Evidence / Records',
    claimAmount: 'Claim / Principal Amount Due (INR)',
    keyDate: 'Key Trigger Date (Vacate / Resign / Due)',
    propertyAddress: 'Tenanted / Disputed Premises Address',
    referenceDoc: 'Invoice / Order / Contract / Cheque Ref',
  },
  hi: {
    stolenProperty: 'चोरी हुई संपत्ति का विवरण',
    estimatedValue: 'अनुमानित मूल्य (रुपये)',
    deviceDetails: 'मोबाइल ब्रांड, मॉडल व रंग',
    imeiNumber: '15-अंकीय आईएमईआई नंबर',
    cyberAmount: 'ठगी गई राशि (रुपये)',
    transactionId: 'यूटीआर / ट्रांजैक्शन आईडी / बैंक संदर्भ',
    fraudChannel: 'धोखाधड़ी माध्यम / फोन / यूपीआई आईडी / लिंक',
    relationshipOrContext: 'संबंध / कार्यस्थल संदर्भ',
    reliefSought: 'तत्काल सुरक्षा / अपेक्षित राहत',
    injuryMlcStatus: 'चोट एवं एमएलसी / अस्पताल स्थिति',
    witnessDetails: 'प्रत्यक्षदर्शी / सीसीटीवी उपलब्धता',
    fraudAmountOrDoc: 'विवादित राशि / संदिग्ध दस्तावेज़',
    evidenceList: 'सहायक साक्ष्य / अभिलेख',
    claimAmount: 'दावा / बकाया मूल राशि (रुपये)',
    keyDate: 'प्रमुख तिथि (खाली करने / त्यागपत्र / देय तिथि)',
    propertyAddress: 'किराये / विवादित परिसर का पता',
    referenceDoc: 'बिल / ऑर्डर / अनुबंध / चेक संदर्भ',
  },
  or: {
    stolenProperty: 'ଚୋରି ସମ୍ପତ୍ତିର ବିବରଣୀ',
    estimatedValue: 'ଆନୁମାନିକ ମୂଲ୍ୟ (ଟଙ୍କା)',
    deviceDetails: 'ମୋବାଇଲ୍ ବ୍ରାଣ୍ଡ, ମଡେଲ୍ ଓ ରଙ୍ଗ',
    imeiNumber: '15-ଅଙ୍କ ଆଇଏମ୍ଇଆଇ ନମ୍ବର',
    cyberAmount: 'ଠକେଇ ହୋଇଥିବା ରାଶି (ଟଙ୍କା)',
    transactionId: 'ୟୁଟିଆର୍ / କାରବାର ଆଇଡି / ବ୍ୟାଙ୍କ ସୂଚକ',
    fraudChannel: 'ଠକେଇ ମାଧ୍ୟମ / ଫୋନ୍ / ୟୁପିଆଇ ଆଇଡି / ଲିଙ୍କ୍',
    relationshipOrContext: 'ସମ୍ପର୍କ / କର୍ମସ୍ଥଳୀ ପରିସ୍ଥିତି',
    reliefSought: 'ତୁରନ୍ତ ସୁରକ୍ଷା / ପ୍ରାର୍ଥିତ ପ୍ରତିକାର',
    injuryMlcStatus: 'ଆଘାତ ଓ ଏମଏଲସି / ଡାକ୍ତରଖାନା ସ୍ଥିତି',
    witnessDetails: 'ପ୍ରତ୍ୟକ୍ଷଦର୍ଶୀ / ସିସିଟିଭି ଉପଲବ୍ଧତା',
    fraudAmountOrDoc: 'ବିବାଦିତ ରାଶି / ସନ୍ଦିଗ୍ଧ ଦସ୍ତାବିଜ',
    evidenceList: 'ସହାୟକ ପ୍ରମାଣ / ରେକର୍ଡ',
    claimAmount: 'ଦାବି / ବକେୟା ମୂଳ ରାଶି (ଟଙ୍କା)',
    keyDate: 'ମୁଖ୍ୟ ତାରିଖ (ଘର ଛାଡ଼ିବା / ଇସ୍ତଫା / ଦେୟ ତାରିଖ)',
    propertyAddress: 'ଭଡ଼ା / ବିବାଦିତ ସ୍ଥାନର ଠିକଣା',
    referenceDoc: 'ଇନଭଏସ୍ / ଅର୍ଡର / ଚୁକ୍ତି / ଚେକ୍ ସୂଚକ',
  },
};

function buildNumberedParticulars(items) {
  return items.map((item, index) => `${index + 1}. ${item.label}: ${item.value}`).join('\n');
}

// Structured Indian legal template builder grounded in BNS 2023, BNSS 2023, BSA 2023 & category-specific civil/labour/consumer statutes
export function fillLegalTemplate(templateType, data = {}, language = 'en') {
  const lang = language === 'hi' || language === 'or' ? language : 'en';
  const today = new Date().toLocaleDateString('en-IN');
  const labels = EXTRA_FIELD_LABELS[lang];

  if (templateType === 'notice') {
    const profileKey = resolveNoticeProfileKey(data.noticeType);
    const profileGroup = NOTICE_REPORT_PROFILES[profileKey];
    const profile = profileGroup[lang] || profileGroup.en;
    const defaultDistrict = lang === 'hi' ? 'ओडिशा' : lang === 'or' ? 'ଓଡ଼ିଶା' : 'Odisha';
    const districtName = data.district || defaultDistrict;
    const forumText = profile.forum.replace('{district}', districtName);
    const cureDays = data.cureDays || 15;
    const subjectText = String(data.subject || '').trim() || profile.defaultSubject;
    const demandText = String(data.demand || '').trim() || profile.defaultDemand;

    const extraParticulars = profileGroup.extraFieldKeys
      .map((key) => ({
        key,
        label: labels[key] || key,
        value: String(data[key] || '').trim(),
      }))
      .filter((entry) => entry.value.length > 0);

    const senderParty = `${data.senderName || (lang === 'hi' ? '[प्रेषक का नाम]' : lang === 'or' ? '[ପ୍ରେରକଙ୍କ ନାମ]' : '[Sender Name]')}${
      String(data.senderAddress || '').trim() ? `, ${String(data.senderAddress).trim()}` : ''
    }`;
    const recipientParty = `${data.recipientName || (lang === 'hi' ? '[प्राप्तकर्ता का नाम]' : lang === 'or' ? '[ପ୍ରାପ୍ତକର୍ତ୍ତାଙ୍କ ନାମ]' : '[Recipient Name]')}${
      String(data.recipientAddress || '').trim() ? `, ${String(data.recipientAddress).trim()}` : ''
    }`;

    if (lang === 'hi') {
      const particularsBlock =
        extraParticulars.length > 0
          ? `\nविवाद का विशिष्ट विवरण:\n${buildNumberedParticulars(extraParticulars)}\n`
          : '';
      return `औपचारिक कानूनी नोटिस — ${profile.title}
दिनांक: ${today} | संदर्भ संख्या: ${data.referenceNumber || '201-2026'}

प्रेषक: ${senderParty}
प्राप्तकर्ता: ${recipientParty}

विषय: ${subjectText}

प्रयुक्त विधिक प्रावधान एवं धाराएं:
${profile.laws}

महोदय / महोदया,

मैं, उपरोक्त प्रेषक, अपने वैधानिक अधिकारों के अंतर्गत आपको यह औपचारिक कानूनी नोटिस प्रेषित कर सूचित करता/करती हूं:
${particularsBlock}
तथ्यों का क्रमवार विवरण:
${data.facts || '[विवाद के सत्यापित तथ्यों का क्रमवार विवरण लिखें]'}

मांग एवं वैधानिक अनुपालन अवधि:
आपको एतद्द्वारा सूचित किया जाता है कि इस नोटिस की प्राप्ति के ${cureDays} दिनों के भीतर ${demandText}। निर्धारित अवधि में अनुपालन न करने पर आपके विरुद्ध ${forumText} के समक्ष उचित विधिक कार्यवाही प्रारंभ की जाएगी, जिसका समस्त व्यय व दायित्व आपका होगा।

भवदीय / हस्ताक्षर,
${data.senderName || '[प्रेषक हस्ताक्षर]'}`;
    }

    if (lang === 'or') {
      const particularsBlock =
        extraParticulars.length > 0
          ? `\nବିବାଦର ନିର୍ଦ୍ଦିଷ୍ଟ ବିବରଣୀ:\n${buildNumberedParticulars(extraParticulars)}\n`
          : '';
      return `ଆନୁଷ୍ଠାନିକ ଆଇନଗତ ନୋଟିସ୍ — ${profile.title}
ତାରିଖ: ${today} | ସୂଚକ ସଂଖ୍ୟା: ${data.referenceNumber || '201-2026'}

ପ୍ରେରକ: ${senderParty}
ପ୍ରାପ୍ତକର୍ତ୍ତା: ${recipientParty}

ବିଷୟ: ${subjectText}

ପ୍ରଯୁଜ୍ୟ ଆଇନ, ଧାରା ଓ ଉପଧାରା:
${profile.laws}

ମହାଶୟ / ମହାଶୟା,

ଉପରୋକ୍ତ ପ୍ରେରକ ଭାବେ ମୋର ଆଇନଗତ ଅଧିକାର ଅଧୀନରେ ଆପଣଙ୍କୁ ଏହି ଆନୁଷ୍ଠାନିକ ନୋଟିସ୍ ପ୍ରଦାନ କରାଯାଉଅଛି:
${particularsBlock}
ତଥ୍ୟର କ୍ରମାନୁସାରେ ବିବରଣୀ:
${data.facts || '[ବିବାଦର ସତ୍ୟ ତଥ୍ୟ କ୍ରମାନୁସାରେ ଉଲ୍ଲେଖ କରନ୍ତୁ]'}

ଦାବି ଓ ଆଇନଗତ ସମାଧାନ ଅବଧି:
ଏହି ନୋଟିସ୍ ପାଇବାର ${cureDays} ଦିନ ମଧ୍ୟରେ ${demandText}। ନିର୍ଦ୍ଦିଷ୍ଟ ସମୟ ମଧ୍ୟରେ ପାଳନ ନ କଲେ ଆପଣଙ୍କ ବିରୁଦ୍ଧରେ ${forumText} ନିକଟରେ ଉପଯୁକ୍ତ ଆଇନଗତ କାର୍ଯ୍ୟାନୁଷ୍ଠାନ ଗ୍ରହଣ କରାଯିବ, ଯାହାର ସମସ୍ତ ଖର୍ଚ୍ଚ ଓ ପରିଣାମ ପାଇଁ ଆପଣ ଦାୟୀ ରହିବେ।

ଦସ୍ତଖତ,
${data.senderName || '[ପ୍ରେରକ ଦସ୍ତଖତ]'}`;
    }

    const particularsBlock =
      extraParticulars.length > 0
        ? `\nSpecific Dispute Particulars:\n${buildNumberedParticulars(extraParticulars)}\n`
        : '';
    return `FORMAL LEGAL NOTICE — ${profile.title}
Date: ${today} | Ref: ${data.referenceNumber || 'NM-LN-2026'}

FROM: ${senderParty}
TO: ${recipientParty}

Subject: ${subjectText}

Applicable Statutes, Sections & Clauses:
${profile.laws}

Sir / Madam,

On my own behalf and under legal rights vested in me as the Sender named above, you are hereby served with this formal Legal Notice:
${particularsBlock}
Chronological Statement of Facts:
${data.facts || '[Set out chronological, verified facts of the dispute]'}

Demand, Cure Period & Legal Forum:
You are hereby called upon to ${demandText} within ${cureDays} days from the date of receipt of this Notice, failing which appropriate legal proceedings shall be initiated before the ${forumText}, entirely at your risk as to costs and consequences.

Signed,
${data.senderName || '[Sender Signature]'}`;
  }

  // FIR / SP Complaint Builder (BNSS 2023 Sec. 173 / 173(4))
  const isSp = templateType === 'sp-complaint';
  const profileKey = resolveFirProfileKey(data.offenceCategory, templateType);
  const profileGroup = FIR_REPORT_PROFILES[profileKey];
  const profile = profileGroup[lang] || profileGroup.en;
  const defaultDistrict = lang === 'hi' ? 'खोरधा' : lang === 'or' ? 'ଖୋର୍ଦ୍ଧା' : 'Khordha';
  const districtName = data.district || defaultDistrict;

  const baseParticulars = [
    {
      label:
        lang === 'hi'
          ? 'घटना की दिनांक'
          : lang === 'or'
          ? 'ଘଟଣା ତାରିଖ'
          : 'Date of Incident',
      value: data.incidentDate || (lang === 'hi' ? '[दिनांक]' : lang === 'or' ? '[ତାରିଖ]' : '[Date]'),
    },
    {
      label:
        lang === 'hi'
          ? 'घटना स्थल'
          : lang === 'or'
          ? 'ଘଟଣା ସ୍ଥଳ'
          : 'Place of Occurrence',
      value:
        data.incidentPlace ||
        (lang === 'hi' ? '[स्थान]' : lang === 'or' ? '[ସ୍ଥାନ]' : '[Place of Occurrence]'),
    },
    {
      label:
        lang === 'hi'
          ? 'अपराध श्रेणी'
          : lang === 'or'
          ? 'ଅପରାଧ ବର୍ଗ'
          : 'Offence Category',
      value: profile.title,
    },
  ];

  if (String(data.suspectDetails || '').trim()) {
    baseParticulars.push({
      label:
        lang === 'hi'
          ? 'संदिग्ध / आरोपी विवरण'
          : lang === 'or'
          ? 'ସନ୍ଦିଗ୍ଧ / ଅଭିଯୁକ୍ତ ବିବରଣୀ'
          : 'Suspect / Accused Details',
      value: String(data.suspectDetails).trim(),
    });
  }

  const categoryParticulars = profileGroup.extraFieldKeys
    .map((key) => ({
      label: labels[key] || key,
      value: String(data[key] || '').trim(),
    }))
    .filter((entry) => entry.value.length > 0);

  const particularsText = buildNumberedParticulars([...baseParticulars, ...categoryParticulars]);
  const narrativeText = String(data.narrative || '').trim() || profile.defaultNarrative;

  if (lang === 'hi') {
    const addressee = isSp
      ? `सेवा में,\nपुलिस अधीक्षक / पुलिस उपायुक्त महोदय,\n${districtName}, ओडिशा`
      : `सेवा में,\nथाना प्रभारी महोदय,\n${data.policeStation || '[पुलिस थाना]'}, ${districtName}, ओडिशा`;

    const intro = isSp
      ? `मैं, ${data.complainantName || '[शिकायतकर्ता का नाम]'} (संपर्क: ${data.complainantContact || '[फोन / पता]'}), उपरोक्त संज्ञेय घटना के संबंध में ${data.policeStation || '[स्थानीय पुलिस थाना]'} में रिपोर्ट दर्ज कराने गया/गई थी, किंतु अभी तक एफआईआर पंजीकृत नहीं की गई है।`
      : `मैं, ${data.complainantName || '[शिकायतकर्ता का नाम]'} (संपर्क: ${data.complainantContact || '[फोन / पता]'}), निम्नलिखित संज्ञेय अपराध की सूचना व पंजीकरण हेतु आवेदन प्रस्तुत कर रहा/रही हूं:`;

    return `${addressee}
दिनांक: ${today} | संदर्भ संख्या: ${data.referenceNumber || '101-2026'}

विषय: ${isSp ? profile.spSubject : profile.subject}

लागू कानून, धाराएं एवं उप-खंड:
${profile.laws}

महोदय / महोदया,

${intro}

विशिष्ट विवरण:
${particularsText}

घटना का क्रमवार विवरण:
${narrativeText}

प्रार्थना / अनुरोध:
अतः आपसे निवेदन है कि ${isSp ? profile.spPrayer : profile.prayer}

भवदीय,
${data.complainantName || '[शिकायतकर्ता हस्ताक्षर]'}`;
  }

  if (lang === 'or') {
    const addressee = isSp
      ? `ମାନ୍ୟବର,\nଆରକ୍ଷୀ ଅଧୀକ୍ଷକ (ଏସ୍ପି) / ଡିସିପି ମହୋଦୟ,\n${districtName}, ଓଡ଼ିଶା`
      : `ମାନ୍ୟବର,\nଭାରପ୍ରାପ୍ତ ଅଧିକାରୀ (ଥାନା ଅଧିକାରୀ),\n${data.policeStation || '[ପୋଲିସ୍ ଥାନା]'}, ${districtName}, ଓଡ଼ିଶା`;

    const intro = isSp
      ? `ମୁଁ, ${data.complainantName || '[ଅଭିଯୋଗକାରୀଙ୍କ ନାମ]'} (ଯୋଗାଯୋଗ: ${data.complainantContact || '[ଫୋନ୍ / ଠିକଣା]'}), ଉପରୋକ୍ତ ସଂଜ୍ଞେୟ ଘଟଣା ସମ୍ପର୍କରେ ${data.policeStation || '[ସ୍ଥାନୀୟ ଥାନା]'} ରେ ଅଭିଯୋଗ କରିଥିଲି, କିନ୍ତୁ ଏପର୍ଯ୍ୟନ୍ତ ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକୃତ ହୋଇନାହିଁ।`
      : `ମୁଁ, ${data.complainantName || '[ଅଭିଯୋଗକାରୀଙ୍କ ନାମ]'} (ଯୋଗାଯୋଗ: ${data.complainantContact || '[ଫୋନ୍ / ଠିକଣା]'}), ନିମ୍ନଲିଖିତ ସଂଜ୍ଞେୟ ଅପରାଧର ସୂଚନା ଓ ଏଫ୍ଆଇଆର୍ ପଞ୍ଜୀକରଣ ପାଇଁ ଆବେଦନ କରୁଅଛି:`;

    return `${addressee}
ତାରିଖ: ${today} | ସୂଚକ ସଂଖ୍ୟା: ${data.referenceNumber || '101-2026'}

ବିଷୟ: ${isSp ? profile.spSubject : profile.subject}

ପ୍ରଯୁଜ୍ୟ ଆଇନ, ଧାରା ଓ ଉପଧାରା:
${profile.laws}

ମହାଶୟ / ମହାଶୟା,

${intro}

ନିର୍ଦ୍ଦିଷ୍ଟ ବିବରଣୀ:
${particularsText}

ଘଟଣାର କ୍ରମାନୁସାରେ ବିବରଣୀ:
${narrativeText}

ପ୍ରାର୍ଥନା / ଅନୁରୋଧ:
ଅତଏବ ବିନୀତ ଅନୁରୋଧ ଯେ ${isSp ? profile.spPrayer : profile.prayer}

ଆପଣଙ୍କର ବିଶ୍ୱସ୍ତ,
${data.complainantName || '[ଅଭିଯୋଗକାରୀ ଦସ୍ତଖତ]'}`;
  }

  const addressee = isSp
    ? `TO,\nThe Superintendent of Police / Deputy Commissioner of Police,\n${districtName}, Odisha`
    : `TO,\nThe Officer-in-Charge,\n${data.policeStation || '[Police Station]'}, ${districtName}, Odisha`;

  const intro = isSp
    ? `I, ${data.complainantName || '[Complainant Name]'} (Contact: ${data.complainantContact || '[Phone / Address]'}), approached ${data.policeStation || '[Local Police Station]'} regarding the cognizable offence detailed below; however, the FIR has not yet been registered.`
    : `I, ${data.complainantName || '[Complainant Name]'} (Contact: ${data.complainantContact || '[Phone / Address]'}), respectfully report the following cognizable offence for immediate FIR registration and investigation:`;

  return `${addressee}
Date: ${today} | Ref: ${data.referenceNumber || 'NM-FIR'}

Subject: ${isSp ? profile.spSubject : profile.subject}

Applicable Laws, Sections & Clauses:
${profile.laws}

Respected Sir / Madam,

${intro}

Particulars of Incident:
${particularsText}

Chronological Statement of Facts:
${narrativeText}

Prayer:
I respectfully request you to kindly ${isSp ? profile.spPrayer : profile.prayer}

Yours faithfully,
${data.complainantName || '[Complainant Signature]'}`;
}

export function downloadWordDoc(filename, title, bodyText) {
  const safeBody = String(bodyText || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br/>');

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>${title}</title></head>
<body style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.55; margin: 32px;">
  <h2 style="text-align:center; margin-bottom: 4px;">${title}</h2>
  <p style="text-align:center; font-size: 10pt; color: #555; margin-top: 0;">Prepared via Nyay Mitra Legal Assistance Portal</p>
  <hr/>
  <div style="margin-top: 16px;">${safeBody}</div>
</body>
</html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadFirPdf(fir, templateType = 'fir') {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  const profileKey = resolveFirProfileKey(fir?.offenceCategory, templateType);
  const enProfile = FIR_REPORT_PROFILES[profileKey].en;

  const heading =
    templateType === 'sp-complaint'
      ? 'COMPLAINT TO SP / DCP UNDER SECTION 173(4) BNSS, 2023'
      : templateType === 'stolen-phone-fir'
      ? 'STOLEN MOBILE PHONE FIR & CEIR APPLICATION'
      : `FIRST INFORMATION REPORT — ${enProfile.title.toUpperCase()}`;

  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.text(heading, pageWidth / 2, y, { align: 'center' });
  y += 6;
  doc.setFont('times', 'normal');
  doc.setFontSize(9.5);
  doc.text('Prepared via Nyay Mitra Citizen Legal Aid Portal (BNSS Section 173)', pageWidth / 2, y, {
    align: 'center',
  });
  y += 8;

  doc.setDrawColor(60);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  // Always resolve English legal profile for jsPDF's built-in Times font so non-Latin scripts do not garble
  const fullText = fillLegalTemplate(templateType, fir, 'en');
  doc.setFont('times', 'normal');
  doc.setFontSize(10.5);
  y = addWrappedText(doc, fullText, margin, y, contentWidth, 5.8);

  doc.setFontSize(8.5);
  doc.text(
    'Disclaimer: Citizen-prepared draft from user-provided facts. Verify before filing at Police Station / cybercrime.gov.in / ceir.gov.in.',
    margin,
    284
  );

  doc.save(`${fir?.referenceNumber || 'NyayMitra_FIR_Draft'}.pdf`);
}

export function downloadLegalNoticePdf(notice) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  const profileKey = resolveNoticeProfileKey(notice?.noticeType);
  const enCategoryTitle = NOTICE_REPORT_PROFILES[profileKey].en.title;

  doc.setFont('times', 'bold');
  doc.setFontSize(15);
  doc.text('FORMAL LEGAL NOTICE', pageWidth / 2, y, { align: 'center' });
  y += 6;
  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  doc.text(`Category: ${enCategoryTitle}`, pageWidth / 2, y, {
    align: 'center',
  });
  y += 8;
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  // Always resolve English legal profile for jsPDF's built-in Times font
  const formattedNotice = fillLegalTemplate('notice', notice, 'en');
  doc.setFont('times', 'normal');
  doc.setFontSize(10.5);
  y = addWrappedText(doc, formattedNotice, margin, y, contentWidth, 5.8);

  doc.setFontSize(8.5);
  doc.text('Generated via Nyay Mitra Legal Aid Portal for citizen guidance and record.', margin, 284);

  doc.save(`${notice?.referenceNumber || 'NyayMitra_Legal_Notice'}.pdf`);
}

export function downloadCauseListPdf(district, scheduledCases) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  let y = 18;

  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.text(`ODISHA DISTRICT COURT — DYNAMIC LEGAL AID CAUSE LIST`, pageWidth / 2, y, {
    align: 'center',
  });
  y += 6;
  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  doc.text(
    `District Jurisdiction: ${district} | Date: ${new Date().toLocaleDateString('en-IN')}`,
    pageWidth / 2,
    y,
    { align: 'center' }
  );
  y += 8;
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  scheduledCases.forEach((item, idx) => {
    if (y > 265) {
      doc.addPage();
      y = 20;
    }
    doc.setFont('times', 'bold');
    doc.setFontSize(10.5);
    doc.text(`${idx + 1}. [${item.scheduledSlot}] ${item.caseNumber} — ${item.title}`, margin, y);
    y += 5;
    doc.setFont('times', 'normal');
    doc.setFontSize(9.5);
    doc.text(
      `Hall: ${item.courtHall} | Category: ${item.caseCategory} | Urgency: ${item.urgencyLevel.toUpperCase()} | ${item.durationMinutes} min`,
      margin + 4,
      y
    );
    y += 7;
  });

  doc.save(`Odisha_CauseList_${district.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
}
