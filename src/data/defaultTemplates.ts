import { ConsentTemplate, LocalizedString, TemplatePurpose, TemplateSection } from '../types';

const EFFECTIVE_DATE = '2026-01-01';

const P_TREATMENT: TemplatePurpose = {
  key: 'treatment',
  essential: true,
  label: {
    en: 'Medical Treatment & Clinical Care',
    gu: 'તબીબી સારવાર અને સંભાળ',
    hi: 'चिकित्सा उपचार और देखभाल',
  },
  description: {
    en: 'Using health and identity details to diagnose, treat, and monitor your condition safely.',
    gu: 'તમારી સુરક્ષિત તપાસ, નિદાન અને સારવાર માટે ઓળખ અને આરોગ્ય માહિતીનો ઉપયોગ.',
    hi: 'सुरक्षित जाँच, निदान और उपचार के लिए पहचान और स्वास्थ्य जानकारी का उपयोग।',
  },
};

const P_BILLING: TemplatePurpose = {
  key: 'billing',
  essential: true,
  label: {
    en: 'Hospital Billing & Statutory Records',
    gu: 'હોસ્પિટલ બિલિંગ અને કાયદેસર રેકોર્ડ',
    hi: 'अस्पताल बिलिंग और वैधानिक रिकॉर्ड',
  },
  description: {
    en: 'Preparing bills, receipts, and mandatory medical records required under Indian law.',
    gu: 'બિલ, રસીદ અને ભારતીય કાયદા મુજબ જરૂરી તબીબી રેકોર્ડ સાચવવા માટે.',
    hi: 'बिल, रसीद और भारतीय कानून के अनुसार आवश्यक मेडिकल रिकॉर्ड रखने के लिए।',
  },
};

const P_INSURANCE: TemplatePurpose = {
  key: 'insurance',
  essential: false,
  label: {
    en: 'Insurance / TPA / PMJAY Data Sharing',
    gu: 'વીમા / TPA / PMJAY માહિતી શેરિંગ',
    hi: 'बीमा / TPA / PMJAY डेटा साझाकरण',
  },
  description: {
    en: 'Sharing required medical summaries and bills with your insurer, TPA, or government scheme for cashless/claim approval.',
    gu: 'કેશલેસ અથવા ક્લેમ મંજૂરી માટે જરૂરી તબીબી સારાંશ અને બિલ વીમા કંપની, TPA અથવા સરકારી યોજનાને મોકલવા.',
    hi: 'कैशलेस या क्लेम स्वीकृति के लिए ज़रूरी रिपोर्ट और बिल बीमा कंपनी, TPA या सरकारी योजना से साझा करना।',
  },
};

const P_COMMUNICATION: TemplatePurpose = {
  key: 'communication',
  essential: false,
  label: {
    en: 'SMS / WhatsApp / Call Reminders',
    gu: 'SMS / WhatsApp / કૉલ રિમાઇન્ડર',
    hi: 'SMS / WhatsApp / कॉल रिमाइंडर',
  },
  description: {
    en: 'Appointment, follow-up, and lab report ready alerts. Optional and never blocks care.',
    gu: 'એપોઇન્ટમેન્ટ, ફોલો-અપ અને રિપોર્ટ તૈયાર થયાના સંદેશા. આ વૈકલ્પિક છે.',
    hi: 'अपॉइंटमेंट, फॉलो-अप और रिपोर्ट तैयार होने की सूचना। यह वैकल्पिक है।',
  },
};

const P_PHOTO: TemplatePurpose = {
  key: 'photo_video',
  essential: false,
  label: {
    en: 'Clinical Photo / Video Capture',
    gu: 'ક્લિનિકલ ફોટો / વીડિયો',
    hi: 'क्लिनिकल फ़ोटो / वीडियो',
  },
  description: {
    en: 'De-identified medical photography strictly for clinical record and follow-up comparison. Optional.',
    gu: 'ફક્ત તબીબી રેકોર્ડ અને સુધારાની તુલના માટે ઓળખ છુપાવીને લીધેલા ફોટા. વૈકલ્પિક.',
    hi: 'केवल मेडिकल रिकॉर्ड और सुधार की तुलना हेतु बिना पहचान वाले फ़ोटो। वैकल्पिक।',
  },
};

const P_RESEARCH: TemplatePurpose = {
  key: 'research',
  essential: false,
  label: {
    en: 'Teaching, Research & Case Study',
    gu: 'શિક્ષણ, સંશોધન અને કેસ સ્ટડી',
    hi: 'शिक्षण, शोध और केस स्टडी',
  },
  description: {
    en: 'Anonymised clinical information used strictly for medical education or approved research. Optional.',
    gu: 'ઓળખ ગુપ્ત રાખીને ફક્ત તબીબી શિક્ષણ અને મંજૂર સંશોધન માટે ઉપયોગ. વૈકલ્પિક.',
    hi: 'बिना नाम-पहचान के केवल चिकित्सा शिक्षा और स्वीकृत शोध हेतु उपयोग। वैकल्पिक।',
  },
};

function makeTemplate(params: {
  id: string;
  code: string;
  category: ConsentTemplate['category'];
  title: LocalizedString;
  shortDesc: LocalizedString;
  sections: TemplateSection[];
  purposes: TemplatePurpose[];
  mandatoryFor?: ConsentTemplate['mandatoryFor'];
  retentionDays?: number;
  requiresDoctorSignature?: boolean;
  requiresWitnessSignature?: boolean;
  isOtChecklistItem?: ConsentTemplate['isOtChecklistItem'];
}): ConsentTemplate {
  return {
    id: params.id,
    code: params.code,
    category: params.category,
    version: '1.0',
    effectiveDate: EFFECTIVE_DATE,
    title: params.title,
    shortDesc: params.shortDesc,
    sections: params.sections,
    purposes: params.purposes,
    mandatoryFor: params.mandatoryFor || [],
    retentionDays: params.retentionDays || 1095, // 3 years default (OT/IP longer)
    legalReviewStatus: 'pending',
    active: true,
    requiresDoctorSignature: params.requiresDoctorSignature ?? false,
    requiresWitnessSignature: params.requiresWitnessSignature ?? true,
    isOtChecklistItem: params.isOtChecklistItem,
    versionHistory: [
      {
        version: '1.0',
        effectiveDate: EFFECTIVE_DATE,
        editedBy: 'System Default',
        changeNote: 'Initial DPDP Act 2023 baseline template (Legal review pending)',
        sections: params.sections,
        purposes: params.purposes,
      },
    ],
    updatedAt: new Date(EFFECTIVE_DATE).toISOString(),
  };
}

export const DEFAULT_TEMPLATES: ConsentTemplate[] = [
  makeTemplate({
    id: 'tpl-01',
    code: 'TPL-01',
    category: 'DPDP',
    title: {
      en: 'DPDP Notice & Consent for Personal Data Processing (OP)',
      gu: 'વ્યક્તિગત ડેટા પ્રોસેસિંગ માટે DPDP સૂચના અને સંમતિ (OP)',
      hi: 'व्यक्तिगत डेटा प्रसंस्करण हेतु DPDP सूचना एवं सहमति (OP)',
    },
    shortDesc: {
      en: 'Mandatory privacy notice and granular consent for outpatient visits.',
      gu: 'બાહ્ય દર્દી (OP) મુલાકાત માટે ગોપનીયતા સૂચના અને અલગ-અલગ સંમતિ.',
      hi: 'बाह्य रोगी (OP) परामर्श के लिए गोपनीयता सूचना और अलग सहमति।',
    },
    mandatoryFor: ['OP'],
    retentionDays: 1095,
    purposes: [P_TREATMENT, P_BILLING, P_INSURANCE, P_COMMUNICATION],
    sections: [
      {
        id: 's1',
        heading: {
          en: '1. Personal Data Collected',
          gu: '1. એકત્ર કરવામાં આવતી વ્યક્તિગત માહિતી',
          hi: '1. एकत्र की जाने वाली व्यक्तिगत जानकारी',
        },
        body: {
          en: 'Name, age/DOB, sex, mobile number, address, UHID, nominee details, symptoms, prescriptions, test reports, and billing details.',
          gu: 'નામ, ઉંમર/જન્મતારીખ, જાતિ, મોબાઇલ નંબર, સરનામું, UHID, નોમિનીની વિગતો, લક્ષણો, દવાની ચિઠ્ઠી, રિપોર્ટ અને બિલિંગ વિગતો.',
          hi: 'नाम, उम्र/जन्मतिथि, लिंग, मोबाइल नंबर, पता, UHID, नामित व्यक्ति का विवरण, लक्षण, पर्ची, जाँच रिपोर्ट और बिलिंग विवरण।',
        },
      },
      {
        id: 's2',
        heading: {
          en: '2. Purpose & Voluntary Choices',
          gu: '2. હેતુ અને સ્વૈચ્છિક પસંદગી',
          hi: '2. उद्देश्य और स्वैच्छिक विकल्प',
        },
        body: {
          en: 'We use your data only for medical care, billing, and records required by law. Reminders and insurance sharing happen only if you explicitly choose them. Refusing optional items will never stop your consultation.',
          gu: 'અમે તમારી માહિતી ફક્ત સારવાર, બિલિંગ અને કાયદાકીય રેકોર્ડ માટે જ વાપરીએ છીએ. રિમાઇન્ડર અને વીમા શેરિંગ તમારી સ્પષ્ટ પસંદગીથી જ થશે. વૈકલ્પિક બાબતની ના પાડવાથી સારવાર નહીં રોકાય.',
          hi: 'हम आपकी जानकारी केवल इलाज, बिलिंग और कानूनी रिकॉर्ड के लिए उपयोग करते हैं। रिमाइंडर और बीमा साझाकरण केवल आपकी स्पष्ट सहमति से होगा। वैकल्पिक बातें मना करने से इलाज नहीं रुकेगा।',
        },
      },
      {
        id: 's3',
        heading: {
          en: '3. Your Rights & Withdrawal',
          gu: '3. તમારા અધિકારો અને સંમતિ પાછી ખેંચવી',
          hi: '3. आपके अधिकार और सहमति वापसी',
        },
        body: {
          en: 'You may access, correct, complete, erase non-statutory data, nominate a representative, or withdraw optional consent anytime via our Reception or Data Protection Officer (DPO).',
          gu: 'તમે ગમે ત્યારે રિસેપ્શન અથવા DPO પાસેથી તમારો ડેટા જોઈ, સુધારી, પૂર્ણ કરી, નોમિની બદલી અથવા વૈકલ્પિક સંમતિ પાછી ખેંચી શકો છો.',
          hi: 'आप कभी भी रिसेप्शन या DPO से संपर्क करके अपना डेटा देख, सुधार, पूरा कर, नामित बदल या वैकल्पिक सहमति वापस ले सकते हैं।',
        },
      },
    ],
  }),

  makeTemplate({
    id: 'tpl-02',
    code: 'TPL-02',
    category: 'DPDP',
    title: {
      en: 'DPDP Notice & Consent for Personal Data Processing (IP)',
      gu: 'વ્યક્તિગત ડેટા પ્રોસેસિંગ માટે DPDP સૂચના અને સંમતિ (IP)',
      hi: 'व्यक्तिगत डेटा प्रसंस्करण हेतु DPDP सूचना एवं सहमति (IP)',
    },
    shortDesc: {
      en: 'Mandatory inpatient privacy notice and granular purpose consents.',
      gu: 'દાખલ દર્દી (IP) માટે ગોપનીયતા સૂચના અને અલગ હેતુઓ માટે સંમતિ.',
      hi: 'भर्ती रोगी (IP) के लिए गोपनीयता सूचना और अलग उद्देश्यों हेतु सहमति।',
    },
    mandatoryFor: ['IP', 'OT'],
    retentionDays: 2555, // 7 years
    purposes: [P_TREATMENT, P_BILLING, P_INSURANCE, P_COMMUNICATION, P_PHOTO, P_RESEARCH],
    sections: [
      {
        id: 's1',
        heading: {
          en: '1. Inpatient Data Processing',
          gu: '1. દાખલ દર્દીના ડેટાનો ઉપયોગ',
          hi: '1. भर्ती रोगी डेटा का उपयोग',
        },
        body: {
          en: 'During admission, we maintain clinical notes, nursing charts, lab/radiology reports, medication records, insurance papers, and statutory inpatient registers securely on hospital systems.',
          gu: 'દાખલ દરમિયાન ક્લિનિકલ નોંધ, નર્સિંગ ચાર્ટ, લેબ/એક્સ-રે રિપોર્ટ, દવાની વિગતો, વીમા કાગળો અને કાયદેસર રજિસ્ટર સુરક્ષિત રાખવામાં આવે છે.',
          hi: 'भर्ती के दौरान क्लिनिकल नोट्स, नर्सिंग चार्ट, जाँच रिपोर्ट, दवा विवरण, बीमा कागज़ात और वैधानिक रजिस्टर सुरक्षित रखे जाते हैं।',
        },
      },
      {
        id: 's2',
        heading: {
          en: '2. Confidentiality & Storage',
          gu: '2. ગોપનીયતા અને સુરક્ષા',
          hi: '2. गोपनीयता और सुरक्षा',
        },
        body: {
          en: 'Access is restricted to authorized care team members. Records are retained for the statutory period under healthcare regulations and reviewed for erasure thereafter.',
          gu: 'ફક્ત અધિકૃત સારવાર ટીમ જ આ રેકોર્ડ જોઈ શકે છે. કાયદા મુજબ જરૂરી સમયમર્યાદા સુધી રેકોર્ડ સાચવી ત્યારબાદ નાશની સમીક્ષા થાય છે.',
          hi: 'केवल अधिकृत देखभाल टीम ही रिकॉर्ड देख सकती है। कानूनी अवधि पूरी होने के बाद रिकॉर्ड हटाने की समीक्षा की जाती है।',
        },
      },
    ],
  }),

  makeTemplate({
    id: 'tpl-03',
    code: 'TPL-03',
    category: 'IP',
    title: {
      en: 'General Treatment & Admission Consent (IP)',
      gu: 'સામાન્ય સારવાર અને દાખલ થવા માટે સંમતિ (IP)',
      hi: 'सामान्य उपचार एवं भर्ती सहमति (IP)',
    },
    shortDesc: {
      en: 'Consent for inpatient admission, routine exams, nursing care, and investigations.',
      gu: 'હોસ્પિટલમાં દાખલ થવા, નિયમિત તપાસ, નર્સિંગ સંભાળ અને દવાઓ માટે સંમતિ.',
      hi: 'भर्ती, नियमित जाँच, नर्सिंग देखभाल और दवाइयों के लिए सहमति।',
    },
    mandatoryFor: ['IP', 'OT'],
    retentionDays: 2555,
    requiresDoctorSignature: false,
    requiresWitnessSignature: true,
    purposes: [P_TREATMENT, P_BILLING],
    sections: [
      {
        id: 's1',
        heading: {
          en: '1. Admission & Routine Care',
          gu: '1. દાખલ અને નિયમિત સારવાર',
          hi: '1. भर्ती और नियमित देखभाल',
        },
        body: {
          en: 'I agree to admission under the care of my treating doctor and hospital team, including routine examinations, vital monitoring, blood/urine tests, X-ray/imaging, IV fluids, injections, and medicines.',
          gu: 'હું મારા ડૉક્ટર અને હોસ્પિટલ ટીમની દેખરેખ હેઠળ દાખલ થવા તથા નિયમિત તપાસ, બ્લડ/યુરિન ટેસ્ટ, એક્સ-રે, બાટલા/ઇન્જેક્શન અને દવાઓ આપવા માટે સંમતિ આપું છું.',
          hi: 'मैं अपने डॉक्टर और अस्पताल टीम की देखरेख में भर्ती होने तथा नियमित जाँच, रक्त/मूत्र परीक्षण, एक्स-रे, ड्रिप/इंजेक्शन और दवाइयों के लिए सहमति देता/देती हूँ।',
        },
      },
      {
        id: 's2',
        heading: {
          en: '2. Understanding Outcomes & Rules',
          gu: '2. પરિણામો અને નિયમોની સમજ',
          hi: '2. परिणाम और नियमों की समझ',
        },
        body: {
          en: 'I understand medicine is not an exact science and no guarantee of cure has been given. Separate consent will be taken for surgery, anaesthesia, blood transfusion, or high-risk procedures.',
          gu: 'હું સમજું છું કે તબીબી સારવારમાં કોઈ ચોક્કસ ગેરંટી હોતી નથી. ઓપરેશન, એનેસ્થેસિયા, બ્લડ ચડાવવું કે જોખમી પ્રક્રિયા માટે અલગથી સંમતિ લેવામાં આવશે.',
          hi: 'मैं समझता/समझती हूँ कि चिकित्सा विज्ञान में किसी निश्चित परिणाम की गारंटी नहीं होती। ऑपरेशन, एनेस्थीसिया, रक्त चढ़ाने या उच्च-जोखिम प्रक्रिया हेतु अलग सहमति ली जाएगी।',
        },
      },
    ],
  }),

  makeTemplate({
    id: 'tpl-04',
    code: 'TPL-04',
    category: 'OP',
    title: {
      en: 'OP Treatment / Minor Procedure Consent',
      gu: 'OP સારવાર / નાની પ્રક્રિયા માટે સંમતિ',
      hi: 'OP उपचार / छोटी प्रक्रिया हेतु सहमति',
    },
    shortDesc: {
      en: 'For outpatient dressings, suturing, injections, nebulisation, or minor procedures.',
      gu: 'OPD માં ડ્રેસિંગ, ટાંકા, ઇન્જેક્શન અથવા નાની પ્રક્રિયાઓ માટે સંમતિ.',
      hi: 'OPD में ड्रेसिंग, टाँके, इंजेक्शन या छोटी प्रक्रियाओं हेतु सहमति।',
    },
    retentionDays: 1095,
    requiresDoctorSignature: true,
    requiresWitnessSignature: false,
    purposes: [P_TREATMENT, P_BILLING],
    sections: [
      {
        id: 's1',
        heading: {
          en: 'Procedure Explanation',
          gu: 'પ્રક્રિયાની સમજૂતી',
          hi: 'प्रक्रिया की व्याख्या',
        },
        body: {
          en: 'The doctor has explained the proposed outpatient procedure, expected benefits, common risks (pain, swelling, bleeding, infection, allergy), and alternatives in plain language.',
          gu: 'ડૉક્ટરે આ નાની પ્રક્રિયા, તેના ફાયદા, સામાન્ય જોખમો (દુખાવો, સોજો, રક્તસ્રાવ, ઇન્ફેક્શન, એલર્જી) અને અન્ય વિકલ્પો સરળ ભાષામાં સમજાવ્યા છે.',
          hi: 'डॉक्टर ने इस प्रक्रिया, संभावित लाभ, सामान्य जोखिम (दर्द, सूजन, रक्तस्राव, संक्रमण, एलर्जी) और विकल्प सरल भाषा में समझाए हैं।',
        },
      },
    ],
  }),

  makeTemplate({
    id: 'tpl-05',
    code: 'TPL-05',
    category: 'OT',
    isOtChecklistItem: 'surgical',
    title: {
      en: 'Surgical / Operative Consent (OT)',
      gu: 'ઓપરેશન / શસ્ત્રક્રિયા માટે સંમતિ (OT)',
      hi: 'शल्य चिकित्सा / ऑपरेशन सहमति (OT)',
    },
    shortDesc: {
      en: 'Mandatory informed consent prior to any planned or emergency surgery.',
      gu: 'કોઈપણ નક્કી કરેલ કે ઇમરજન્સી ઓપરેશન પહેલા ફરજિયાત સંમતિ.',
      hi: 'किसी भी निर्धारित या आपातकालीन ऑपरेशन से पहले अनिवार्य सहमति।',
    },
    mandatoryFor: ['OT'],
    retentionDays: 3650, // 10 years
    requiresDoctorSignature: true,
    requiresWitnessSignature: true,
    purposes: [P_TREATMENT, P_BILLING],
    sections: [
      {
        id: 's1',
        heading: {
          en: '1. Nature, Benefits & Risks of Surgery',
          gu: '1. ઓપરેશનની વિગત, ફાયદા અને જોખમો',
          hi: '1. ऑपरेशन की प्रकृति, लाभ और जोखिम',
        },
        body: {
          en: 'The surgeon has explained my diagnosis, the planned operation (including side/site), expected benefits, possible complications (bleeding, infection, injury to nearby organs, delayed healing, scar, need for ICU or repeat surgery), and non-surgical alternatives.',
          gu: 'સર્જને મારું નિદાન, નક્કી કરેલ ઓપરેશન (જગ્યા/બાજુ સહિત), તેના ફાયદા, શક્ય જોખમો (રક્તસ્રાવ, ઇન્ફેક્શન, નજીકના અંગોને ઇજા, ICU અથવા ફરી ઓપરેશનની જરૂર) અને અન્ય વિકલ્પો સમજાવ્યા છે.',
          hi: 'सर्जन ने मेरा निदान, निर्धारित ऑपरेशन (साइट/पक्ष सहित), संभावित लाभ, जटिलताएँ (रक्तस्राव, संक्रमण, नजदीकी अंगों को चोट, ICU या दोबारा ऑपरेशन की आवश्यकता) और गैर-सर्जिकल विकल्प समझाए हैं।',
        },
      },
      {
        id: 's2',
        heading: {
          en: '2. Unforeseen Findings & Pathology',
          gu: '2. અણધાર્યા ફેરફારો અને તપાસ',
          hi: '2. अप्रत्याशित स्थितियाँ और जाँच',
        },
        body: {
          en: 'I authorize the surgical team to carry out necessary additional procedures if an unexpected life-threatening condition arises during surgery, and to send removed tissue for laboratory examination.',
          gu: 'ઓપરેશન દરમિયાન કોઈ અચાનક ગંભીર સ્થિતિ ઊભી થાય તો જીવ બચાવવા જરૂરી વધારાની પ્રક્રિયા કરવા અને કાઢેલા ટિશ્યુને લેબ તપાસ માટે મોકલવાની હું સંમતિ આપું છું.',
          hi: 'ऑपरेशन के दौरान कोई अप्रत्याशित गंभीर स्थिति उत्पन्न होने पर जीवन रक्षार्थ ज़रूरी अतिरिक्त प्रक्रिया करने और निकाले गए ऊतक की लैब जाँच कराने की अनुमति देता/देती हूँ।',
        },
      },
    ],
  }),

  makeTemplate({
    id: 'tpl-06',
    code: 'TPL-06',
    category: 'OT',
    isOtChecklistItem: 'anaesthesia',
    title: {
      en: 'Anaesthesia Consent (OT)',
      gu: 'એનેસ્થેસિયા (બેભાન/બહેરાશ) માટે સંમતિ (OT)',
      hi: 'एनेस्थीसिया (बेहोशी/सुन्न करने) की सहमति (OT)',
    },
    shortDesc: {
      en: 'Mandatory consent for general, spinal, epidural, regional, or sedation anaesthesia.',
      gu: 'જનરલ, સ્પાઇનલ, એપિડ્યુરલ કે લોકલ એનેસ્થેસિયા માટે ફરજિયાત સંમતિ.',
      hi: 'जनरल, स्पाइनल, एपिड्यूरल, रीजनल या सेडेशन एनेस्थीसिया हेतु अनिवार्य सहमति।',
    },
    mandatoryFor: ['OT'],
    retentionDays: 3650,
    requiresDoctorSignature: true,
    requiresWitnessSignature: true,
    purposes: [P_TREATMENT],
    sections: [
      {
        id: 's1',
        heading: {
          en: 'Anaesthesia Plan & Risks',
          gu: 'એનેસ્થેસિયાની રીત અને જોખમો',
          hi: 'एनेस्थीसिया योजना और जोखिम',
        },
        body: {
          en: 'The anaesthesiologist has explained the type of anaesthesia planned (general, spinal/epidural, nerve block, or sedation), fasting rules, and possible effects such as nausea, sore throat, headache, blood pressure changes, allergy, tooth/airway injury, breathing difficulty, or rare serious heart/brain complications.',
          gu: 'એનેસ્થેસિયા ડૉક્ટરે બેભાન કરવાની રીત, ભૂખ્યા રહેવાના નિયમો અને શક્ય આડઅસરો (ઊબકા, ગળામાં દુખાવો, માથાનો દુખાવો, બીપીમાં ફેરફાર, એલર્જી, શ્વાસની તકલીફ અથવા દુર્લભ ગંભીર જોખમો) સમજાવ્યા છે.',
          hi: 'एनेस्थेटिस्ट ने एनेस्थीसिया के प्रकार, उपवास नियमों और संभावित प्रभावों (मितली, गले में खराश, सिरदर्द, बीपी में बदलाव, एलर्जी, साँस की कठिनाई या दुर्लभ गंभीर जटिलताएँ) की जानकारी दी है।',
        },
      },
    ],
  }),

  makeTemplate({
    id: 'tpl-07',
    code: 'TPL-07',
    category: 'OT',
    isOtChecklistItem: 'blood',
    title: {
      en: 'Blood & Blood Products Transfusion Consent',
      gu: 'લોહી અને બ્લડ પ્રોડક્ટ્સ ચડાવવા માટે સંમતિ',
      hi: 'रक्त एवं रक्त उत्पादों के आधान हेतु सहमति',
    },
    shortDesc: {
      en: 'Consent for whole blood, PRBC, platelets, FFP, or cryoprecipitate transfusion.',
      gu: 'બ્લડ, પ્લેટલેટ્સ અથવા પ્લાઝ્મા ચડાવવા માટે સંમતિ.',
      hi: 'रक्त, प्लेटलेट्स या प्लाज़्मा चढ़ाने हेतु सहमति।',
    },
    mandatoryFor: ['OT'],
    retentionDays: 3650,
    requiresDoctorSignature: true,
    requiresWitnessSignature: true,
    purposes: [P_TREATMENT],
    sections: [
      {
        id: 's1',
        heading: {
          en: 'Transfusion Necessity & Risks',
          gu: 'લોહી ચડાવવાની જરૂરિયાત અને જોખમો',
          hi: 'रक्त आधान की आवश्यकता और जोखिम',
        },
        body: {
          en: 'I understand blood or blood products are tested as per government standards before use, yet rare risks exist including fever, chills, allergic reaction, fluid overload, or very rare transmission of infections. I have been told about the risks of refusing transfusion.',
          gu: 'હું સમજું છું કે લોહી સરકારી ધોરણો મુજબ તપાસવામાં આવે છે, તેમ છતાં તાવ, ધ્રુજારી, એલર્જી અથવા અત્યંત દુર્લભ ચેપનું જોખમ રહે છે. લોહી ન લેવાથી થતા જોખમો પણ મને સમજાવ્યા છે.',
          hi: 'मैं समझता/समझती हूँ कि रक्त की सरकारी मानकों के अनुसार जाँच की जाती है, फिर भी बुखार, एलर्जी, ठंड लगना या अत्यंत दुर्लभ संक्रमण का जोखिम रहता है। रक्त न लेने के जोखिम भी मुझे बताए गए हैं।',
        },
      },
    ],
  }),

  makeTemplate({
    id: 'tpl-08',
    code: 'TPL-08',
    category: 'OT',
    isOtChecklistItem: 'high_risk',
    title: {
      en: 'High-Risk Procedure / Condition Consent',
      gu: 'હાઈ-રિસ્ક (વધુ જોખમી) પ્રક્રિયા / સ્થિતિ સંમતિ',
      hi: 'उच्च-जोखिम प्रक्रिया / स्थिति सहमति',
    },
    shortDesc: {
      en: 'For critically ill patients or high-risk surgical/medical procedures.',
      gu: 'ગંભીર સ્થિતિ ધરાવતા દર્દી અથવા વધુ જોખમી ઓપરેશન/સારવાર માટે.',
      hi: 'गंभीर रोगियों या उच्च-जोखिम वाली प्रक्रिया/सर्जरी हेतु सहमति।',
    },
    mandatoryFor: ['OT'],
    retentionDays: 3650,
    requiresDoctorSignature: true,
    requiresWitnessSignature: true,
    purposes: [P_TREATMENT],
    sections: [
      {
        id: 's1',
        heading: {
          en: 'Acknowledgement of Elevated Risk',
          gu: 'વધુ જોખમની સ્વીકૃતિ',
          hi: 'बढ़े हुए जोखिम की स्वीकृति',
        },
        body: {
          en: 'The doctor has clearly explained why this patient/procedure carries a higher risk (including age, heart/lung/kidney/diabetes factors, or critical illness), the possibility of ICU/ventilator support, prolonged stay, or threat to life despite best efforts.',
          gu: 'ડૉક્ટરે સ્પષ્ટ સમજાવ્યું છે કે આ દર્દી/પ્રક્રિયામાં કેમ વધુ જોખમ છે, ICU/વેન્ટિલેટરની જરૂર પડી શકે છે, લાંબો સમય દાખલ રહેવું પડી શકે છે અને શ્રેષ્ઠ પ્રયાસો છતાં જીવનું જોખમ હોઈ શકે છે.',
          hi: 'डॉक्टर ने स्पष्ट बताया है कि इस मरीज़/प्रक्रिया में अधिक जोखिम क्यों है, ICU/वेंटिलेटर की आवश्यकता पड़ सकती है, और सर्वोत्तम प्रयासों के बावजूद जीवन का जोखिम हो सकता है।',
        },
      },
    ],
  }),

  makeTemplate({
    id: 'tpl-09',
    code: 'TPL-09',
    category: 'OT',
    isOtChecklistItem: 'site_marking',
    title: {
      en: 'Pre-operative Checklist & Site-Marking Confirmation',
      gu: 'ઓપરેશન પહેલાનું ચેકલિસ્ટ અને સાઇટ માર્કિંગ ખાતરી',
      hi: 'प्री-ऑपरेटिव चेकलिस्ट और साइट-मार्किंग पुष्टि',
    },
    shortDesc: {
      en: 'WHO Surgical Safety pre-op confirmation of identity, procedure, and marked site.',
      gu: 'દર્દીની ઓળખ, ઓપરેશન અને માર્ક કરેલી જગ્યાની ખાતરી.',
      hi: 'मरीज़ की पहचान, ऑपरेशन और चिह्नित जगह की पुष्टि।',
    },
    mandatoryFor: ['OT'],
    retentionDays: 3650,
    requiresDoctorSignature: true,
    requiresWitnessSignature: true,
    purposes: [P_TREATMENT],
    sections: [
      {
        id: 's1',
        heading: {
          en: 'Patient Safety Verification',
          gu: 'દર્દી સુરક્ષા ચકાસણી',
          hi: 'रोगी सुरक्षा सत्यापन',
        },
        body: {
          en: 'I confirm my identity, planned procedure name, allergies shared with the team, fasting status, removal of jewellery/dentures, and that the correct surgical site/side has been visibly marked in my presence.',
          gu: 'હું મારી ઓળખ, નક્કી કરેલ ઓપરેશન, એલર્જીની વિગત, ભૂખ્યા રહેવાની સ્થિતિ, ઘરેણાં/દાંતનું ચોકઠું કાઢ્યું હોવાનું અને મારી હાજરીમાં સાચી જગ્યાએ માર્કિંગ થયું હોવાની ખાતરી આપું છું.',
          hi: 'मैं अपनी पहचान, निर्धारित ऑपरेशन, एलर्जी विवरण, उपवास स्थिति, आभूषण/डेन्चर हटाने और मेरी उपस्थिति में सही जगह पर मार्किंग की पुष्टि करता/करती हूँ।',
        },
      },
    ],
  }),

  makeTemplate({
    id: 'tpl-10',
    code: 'TPL-10',
    category: 'Optional',
    title: {
      en: 'Photo / Video / Clinical Image Consent (Optional)',
      gu: 'ફોટો / વીડિયો / ક્લિનિકલ ઇમેજ સંમતિ (વૈકલ્પિક)',
      hi: 'फ़ोटो / वीडियो / क्लिनिकल इमेज सहमति (वैकल्पिक)',
    },
    shortDesc: {
      en: 'Optional permission for clinical photography or video documentation.',
      gu: 'ક્લિનિકલ ફોટા અથવા વીડિયો માટે વૈકલ્પિક સંમતિ.',
      hi: 'क्लिनिकल फ़ोटो या वीडियो के लिए वैकल्पिक अनुमति।',
    },
    retentionDays: 1095,
    requiresDoctorSignature: false,
    requiresWitnessSignature: true,
    purposes: [P_PHOTO, P_RESEARCH],
    sections: [
      {
        id: 's1',
        heading: {
          en: 'Optional Use & Privacy Safeguards',
          gu: 'વૈકલ્પિક ઉપયોગ અને ગોપનીયતા',
          hi: 'वैकल्पिक उपयोग और गोपनीयता सुरक्षा',
        },
        body: {
          en: 'This consent is completely optional and refusing it will not affect my treatment. Images will avoid showing my face/identifying marks whenever possible, and I can withdraw permission at any time.',
          gu: 'આ સંમતિ સંપૂર્ણ વૈકલ્પિક છે અને ના પાડવાથી સારવાર પર કોઈ અસર નહીં થાય. શક્ય હોય ત્યાં સુધી ચહેરો કે ઓળખ છુપાવવામાં આવશે અને હું ગમે ત્યારે સંમતિ પાછી ખેંચી શકું છું.',
          hi: 'यह सहमति पूर्णतः वैकल्पिक है और मना करने से इलाज पर कोई असर नहीं होगा। यथासंभव चेहरा व पहचान छिपाई जाएगी और मैं कभी भी सहमति वापस ले सकता/सकती हूँ।',
        },
      },
    ],
  }),

  makeTemplate({
    id: 'tpl-11',
    code: 'TPL-11',
    category: 'Optional',
    title: {
      en: 'Data Sharing Consent: Insurance / TPA / Government Scheme',
      gu: 'ડેટા શેરિંગ સંમતિ: વીમો / TPA / સરકારી યોજના',
      hi: 'डेटा साझाकरण सहमति: बीमा / TPA / सरकारी योजना',
    },
    shortDesc: {
      en: 'Explicit authorization to share records for cashless claims or PMJAY/MAA.',
      gu: 'કેશલેસ ક્લેમ અથવા PMJAY/વીમા માટે રેકોર્ડ શેર કરવાની સંમતિ.',
      hi: 'कैशलेस क्लेम या PMJAY/बीमा हेतु रिकॉर्ड साझा करने की अनुमति।',
    },
    retentionDays: 2555,
    requiresDoctorSignature: false,
    requiresWitnessSignature: false,
    purposes: [P_INSURANCE, P_BILLING],
    sections: [
      {
        id: 's1',
        heading: {
          en: 'Authorized Claim Sharing',
          gu: 'ક્લેમ માટે માહિતી શેર કરવાની મંજૂરી',
          hi: 'क्लेम हेतु जानकारी साझा करने की अनुमति',
        },
        body: {
          en: 'I authorize Haria L G Rotary Hospital to share necessary admission notes, investigation reports, discharge summary, and bills strictly with my chosen Insurance Company, TPA, or Government Health Scheme (such as PMJAY) for processing my claim.',
          gu: 'હું હરિયા એલ જી રોટરી હોસ્પિટલને મારા ક્લેમ માટે જરૂરી દાખલ નોંધો, રિપોર્ટ, ડિસ્ચાર્જ સમરી અને બિલ ફક્ત મારી વીમા કંપની, TPA અથવા સરકારી યોજના (જેમ કે PMJAY) ને મોકલવાની મંજૂરી આપું છું.',
          hi: 'मैं हरिया एल जी रोटरी अस्पताल को मेरे क्लेम के लिए ज़रूरी नोट्स, जाँच रिपोर्ट, डिस्चार्ज समरी और बिल केवल मेरी बीमा कंपनी, TPA या सरकारी योजना (जैसे PMJAY) से साझा करने की अनुमति देता/देती हूँ।',
        },
      },
    ],
  }),

  makeTemplate({
    id: 'tpl-12',
    code: 'TPL-12',
    category: 'Optional',
    title: {
      en: 'Communication Consent: SMS / WhatsApp / Call Reminders (Optional)',
      gu: 'સંચાર સંમતિ: SMS / WhatsApp / કૉલ રિમાઇન્ડર (વૈકલ્પિક)',
      hi: 'संचार सहमति: SMS / WhatsApp / कॉल रिमाइंडर (वैकल्पिक)',
    },
    shortDesc: {
      en: 'Opt-in only reminders for appointments, follow-ups, and reports. Never sent to minors.',
      gu: 'એપોઇન્ટમેન્ટ, ફોલો-અપ અને રિપોર્ટના સંદેશા. સગીર દર્દીઓ માટે બંધ.',
      hi: 'अपॉइंटमेंट, फॉलो-अप और रिपोर्ट सूचनाएँ। नाबालिगों के लिए बंद।',
    },
    retentionDays: 1095,
    requiresDoctorSignature: false,
    requiresWitnessSignature: false,
    purposes: [P_COMMUNICATION],
    sections: [
      {
        id: 's1',
        heading: {
          en: 'Service Messages Only',
          gu: 'ફક્ત સેવા સંબંધિત સંદેશા',
          hi: 'केवल सेवा संबंधी संदेश',
        },
        body: {
          en: 'Messages are limited to appointment reminders, follow-up dates, and lab report notifications. No marketing or tracking messages are sent. Not applicable to patients under 18 years.',
          gu: 'સંદેશા ફક્ત એપોઇન્ટમેન્ટ, ફોલો-અપ અને રિપોર્ટ માટે જ હશે. કોઈ જાહેરાત મોકલવામાં આવશે નહીં. 18 વર્ષથી નાના દર્દીઓને લાગુ પડતું નથી.',
          hi: 'संदेश केवल अपॉइंटमेंट, फॉलो-अप और रिपोर्ट सूचना तक सीमित होंगे। कोई विज्ञापन नहीं भेजा जाएगा। 18 वर्ष से कम उम्र के मरीज़ों पर लागू नहीं।',
        },
      },
    ],
  }),

  makeTemplate({
    id: 'tpl-13',
    code: 'TPL-13',
    category: 'Optional',
    title: {
      en: 'Teaching / Research / Case-Study Consent (Optional)',
      gu: 'શિક્ષણ / સંશોધન / કેસ-સ્ટડી સંમતિ (વૈકલ્પિક)',
      hi: 'शिक्षण / शोध / केस-स्टडी सहमति (वैकल्पिक)',
    },
    shortDesc: {
      en: 'Permission to use anonymised case data for academic medical education.',
      gu: 'ઓળખ છુપાવીને તબીબી શિક્ષણ અને સંશોધન માટે ડેટા વાપરવાની મંજૂરી.',
      hi: 'पहचान गोपनीय रखकर चिकित्सा शिक्षा एवं शोध हेतु डेटा उपयोग की अनुमति।',
    },
    retentionDays: 1825,
    requiresDoctorSignature: true,
    requiresWitnessSignature: true,
    purposes: [P_RESEARCH],
    sections: [
      {
        id: 's1',
        heading: {
          en: 'Anonymisation Guarantee',
          gu: 'ઓળખ ગુપ્ત રાખવાની ખાતરી',
          hi: 'गोपनीयता की गारंटी',
        },
        body: {
          en: 'My name, mobile number, address, and UHID will be removed before any academic presentation or ethics-approved study. Refusing will have zero effect on my care.',
          gu: 'કોઈપણ અભ્યાસ કે પ્રેઝન્ટેશન પહેલા મારું નામ, મોબાઇલ, સરનામું અને UHID દૂર કરવામાં આવશે. ના પાડવાથી સારવાર પર કોઈ અસર નહીં થાય.',
          hi: 'किसी भी अध्ययन या प्रस्तुति से पहले मेरा नाम, मोबाइल, पता और UHID हटा दिया जाएगा। मना करने का इलाज पर कोई प्रभाव नहीं होगा।',
        },
      },
    ],
  }),

  makeTemplate({
    id: 'tpl-14',
    code: 'TPL-14',
    category: 'Legal',
    title: {
      en: 'Refusal of Treatment / LAMA / DAMA Form',
      gu: 'સારવારનો ઇનકાર / LAMA / DAMA ફોર્મ',
      hi: 'उपचार से इनकार / LAMA / DAMA फ़ॉर्म',
    },
    shortDesc: {
      en: 'Documentation when a patient leaves against medical advice or refuses treatment.',
      gu: 'ડૉક્ટરની સલાહ વિરુદ્ધ રજા લેવા કે સારવારની ના પાડવા માટેનું ફોર્મ.',
      hi: 'चिकित्सकीय सलाह के विरुद्ध छुट्टी लेने या उपचार से इनकार का फ़ॉर्म।',
    },
    retentionDays: 3650,
    requiresDoctorSignature: true,
    requiresWitnessSignature: true,
    purposes: [P_TREATMENT, P_BILLING],
    sections: [
      {
        id: 's1',
        heading: {
          en: 'Acknowledgement of Medical Advice & Risks',
          gu: 'તબીબી સલાહ અને જોખમની સ્વીકૃતિ',
          hi: 'चिकित्सकीय सलाह और जोखिम की स्वीकृति',
        },
        body: {
          en: 'Despite clear explanation by the treating doctor about my condition, the recommended treatment, and the serious risks of refusing/leaving early (including worsening illness, disability, or death), I voluntarily choose to refuse treatment / leave against medical advice and take full responsibility.',
          gu: 'ડૉક્ટરે મારી તબિયત, જરૂરી સારવાર અને અધવચ્ચે જતા રહેવાના ગંભીર જોખમો (તબિયત બગડવી, કાયમી નુકસાન કે જીવનું જોખમ) સ્પષ્ટ સમજાવ્યા હોવા છતાં હું સ્વેચ્છાએ મારી જવાબદારી પર સારવાર લેવાની ના પાડું છું / રજા લઉં છું.',
          hi: 'डॉक्टर द्वारा मेरी स्थिति, आवश्यक उपचार और इलाज छोड़ने के गंभीर जोखिम (तबीयत बिगड़ना, अक्षमता या मृत्यु) स्पष्ट बताने के बावजूद मैं स्वेच्छा से और अपनी ज़िम्मेदारी पर उपचार से इनकार / छुट्टी ले रहा/रही हूँ।',
        },
      },
    ],
  }),

  makeTemplate({
    id: 'tpl-15',
    code: 'TPL-15',
    category: 'DPDP',
    title: {
      en: 'Information Disclosure Preferences',
      gu: 'માહિતી આપવા અંગેની પસંદગી (પરિવાર/સંબંધી)',
      hi: 'जानकारी साझा करने की प्राथमिकताएँ (परिवार/परिचित)',
    },
    shortDesc: {
      en: 'Patient specifies which family members may receive medical status updates.',
      gu: 'દર્દીની તબિયત અંગેની માહિતી પરિવારના કયા સભ્યોને આપવી તે નક્કી કરો.',
      hi: 'तय करें कि मरीज़ के स्वास्थ्य की जानकारी परिवार के किन सदस्यों को दी जा सकती है।',
    },
    retentionDays: 1095,
    requiresDoctorSignature: false,
    requiresWitnessSignature: true,
    purposes: [P_TREATMENT],
    sections: [
      {
        id: 's1',
        heading: {
          en: 'Authorized Family Contacts',
          gu: 'અધિકૃત પરિવારના સભ્યો',
          hi: 'अधिकृत पारिवारिक संपर्क',
        },
        body: {
          en: 'To protect your privacy, hospital staff will share clinical updates only with the named persons listed below (plus authorized legal guardians or emergency responders if required).',
          gu: 'તમારી ગોપનીયતા જાળવવા માટે હોસ્પિટલ સ્ટાફ ફક્ત નીચે લખેલા પરિવારના સભ્યોને જ તબિયતની માહિતી આપશે.',
          hi: 'आपकी गोपनीयता बनाए रखने हेतु अस्पताल स्टाफ़ केवल नीचे दर्ज व्यक्तियों के साथ ही स्वास्थ्य जानकारी साझा करेगा।',
        },
      },
    ],
  }),

  makeTemplate({
    id: 'tpl-16',
    code: 'TPL-16',
    category: 'Legal',
    title: {
      en: 'Guardian / Parent Consent (Minors & Persons Lacking Capacity)',
      gu: 'વાલી / માતા-પિતાની સંમતિ (સગીર અને અસમર્થ દર્દી માટે)',
      hi: 'अभिभावक / माता-पिता की सहमति (नाबालिग एवं असमर्थ मरीज़)',
    },
    shortDesc: {
      en: 'Mandatory parental/legal guardian consent under DPDP Act 2023 Section 9.',
      gu: '18 વર્ષથી નાના દર્દી અથવા સંમતિ આપવા અસમર્થ દર્દી માટે ફરજિયાત વાલી સંમતિ.',
      hi: '18 वर्ष से कम के मरीज़ या असमर्थ व्यक्ति हेतु अनिवार्य अभिभावक सहमति।',
    },
    retentionDays: 3650,
    requiresDoctorSignature: false,
    requiresWitnessSignature: true,
    purposes: [P_TREATMENT, P_BILLING, P_INSURANCE],
    sections: [
      {
        id: 's1',
        heading: {
          en: 'Child & Incapacity Protection (DPDP Act 2023)',
          gu: 'બાળકો અને અસમર્થ વ્યક્તિઓનું રક્ષણ',
          hi: 'बाल एवं असमर्थ व्यक्ति संरक्षण (DPDP अधिनियम 2023)',
        },
        body: {
          en: 'As lawful parent or guardian, I provide verifiable consent for medical care and essential data processing. No behavioral tracking, profiling, or marketing messages will be used for this patient.',
          gu: 'કાયદેસર માતા-પિતા અથવા વાલી તરીકે હું સારવાર અને જરૂરી ડેટા પ્રોસેસિંગ માટે સંમતિ આપું છું. આ દર્દી માટે કોઈ ટ્રેકિંગ કે માર્કેટિંગ સંદેશાનો ઉપયોગ નહીં થાય.',
          hi: 'कानूनी माता-पिता या अभिभावक के रूप में मैं उपचार और आवश्यक डेटा प्रसंस्करण हेतु सहमति देता/देती हूँ। इस मरीज़ हेतु कोई ट्रैकिंग या मार्केटिंग संदेश नहीं भेजा जाएगा।',
        },
      },
    ],
  }),

  makeTemplate({
    id: 'tpl-17',
    code: 'TPL-17',
    category: 'Emergency',
    title: {
      en: 'Emergency Treatment Declaration with Deferred Consent',
      gu: 'ઇમરજન્સી સારવાર જાહેરાત (પછી લેવાની સંમતિ સાથે)',
      hi: 'आपातकालीन उपचार घोषणा (विलंबित सहमति सहित)',
    },
    shortDesc: {
      en: 'Used when life-saving emergency care starts before formal consent can be signed.',
      gu: 'જીવ બચાવતી ઇમરજન્સી સારવાર સંમતિ પહેલા શરૂ કરવાની હોય ત્યારે વપરાતું ફોર્મ.',
      hi: 'जब औपचारिक सहमति से पहले जीवन-रक्षक आपातकालीन इलाज शुरू करना पड़े।',
    },
    mandatoryFor: ['Emergency'],
    retentionDays: 3650,
    requiresDoctorSignature: true,
    requiresWitnessSignature: true,
    purposes: [P_TREATMENT, P_BILLING],
    sections: [
      {
        id: 's1',
        heading: {
          en: 'Immediate Life-Saving Care',
          gu: 'તાત્કાલિક જીવ-રક્ષક સારવાર',
          hi: 'तत्काल जीवन-रक्षक उपचार',
        },
        body: {
          en: 'Because the patient requires immediate emergency medical intervention to save life or prevent serious harm and cannot provide timely consent, treatment has commenced. Formal consent from the patient or guardian will be collected as soon as stabilized.',
          gu: 'દર્દીનો જીવ બચાવવા અથવા ગંભીર નુકસાન ટાળવા તાત્કાલિક સારવાર શરૂ કરવી જરૂરી હોવાથી આ જાહેરાત નોંધાય છે. દર્દી સ્થિર થતા જ અથવા વાલી આવતા જ ઔપચારિક સંમતિ લેવામાં આવશે.',
          hi: 'जीवन बचाने या गंभीर क्षति रोकने के लिए तत्काल उपचार शुरू करना ज़रूरी था, इसलिए यह घोषणा दर्ज की जा रही है। स्थिति स्थिर होने या अभिभावक आने पर औपचारिक सहमति ली जाएगी।',
        },
      },
    ],
  }),
];
