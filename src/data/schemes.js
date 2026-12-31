// The scheme finder: its questions and its list of schemes. Every text is [English, Tamil].
// No amounts are written here: they change and have not been confirmed with the departments. The buttons lead to the official details.

export const people = [
  { id: 'woman', name: ['Woman or girl', 'பெண்'], said: /\b(wom[ae]n|female|lady|girl|wife|mother|mom|mum|amma|daughter|sister|aunt|grandmother|grandma|paa?tti)\b|பெண்|அம்மா|மனைவி|மகள்|மகளு|தங்கை|அக்கா|பாட்டி|சகோதரி|சிறுமி/i },
  { id: 'man', name: ['Man or boy', 'ஆண்'], said: /\b(m[ae]n|male|boy|husband|father|dad|appa|son|brother|uncle|grandfather|grandpa|thatha)\b|ஆண்(?!டு)|அப்பா|கணவ|மகன்|மகனு|தம்பி|அண்ண|தாத்தா|சகோதரன்|சிறுவன்/i }
];

export const ages = [
  { id: 'child', name: ['Under 18', '18 வயதுக்குக் கீழ்'] },
  { id: 'young', name: ['18 to 29', '18 முதல் 29'] },
  { id: 'adult', name: ['30 to 59', '30 முதல் 59'] },
  { id: 'senior', name: ['60 and above', '60க்கு மேல்'] }
];

// who, ages: shown only to these people. said: words that choose it when answering by voice
export const situations = [
  { id: 'working', ages: ['young', 'adult', 'senior'], name: ['Working professional or employee', 'பணிபுரிபவர் / ஊழியர்'], said: /working|professional|employe[ed]|salar|office|\b(have|has|got) a job|வேலை செய்|வேலை பார்|பணிபுரி|பணியில்|ஊழிய|சம்பள/i },
  { id: 'student', ages: ['child', 'young'], name: ['Studying', 'படிக்கிறார்'], said: /stud(y|ent)|school|college|படிக்கி|படிப்|மாணவ|கல்லூரி|பள்ளி/i },
  { id: 'jobless', ages: ['young', 'adult'], name: ['Looking for work', 'வேலை தேடுகிறார்'], said: /(look|search)ing for (a )?(work|job)|unemployed|jobless|no job|வேலை தேடு|வேலை இல்லை|வேலையில்லா/i },
  { id: 'business', ages: ['young', 'adult', 'senior'], name: ['Own business or shop', 'சொந்தத் தொழில் / கடை'], said: /business|\bshop|self.?employed|entrepreneur|தொழில்|கடை|வியாபார/i },
  { id: 'vendor', ages: ['young', 'adult', 'senior'], name: ['Street vendor', 'சாலையோர வியாபாரி'], said: /vendor|hawker|push ?cart|சாலையோர|தள்ளுவண்டி/i },
  { id: 'craft', ages: ['young', 'adult', 'senior'], name: ['Craft or tool work', 'கைவினைத் தொழில்'], said: /craft|artisan|carpenter|tailor|weaver|potter|mason|கைவினை|தச்ச|தையல்|நெசவ/i },
  { id: 'daily', ages: ['young', 'adult'], name: ['Daily wage or gig work', 'தினக்கூலி / பகுதிநேரப் பணி'], said: /daily wage|labour|gig|delivery|driver|domestic|கூலி|ஓட்டுநர்|டெலிவரி/i },
  { id: 'farmer', ages: ['young', 'adult', 'senior'], name: ['Farming on own land', 'சொந்த நிலத்தில் விவசாயம்'], said: /farm|agricultur|விவசாய/i },
  { id: 'pregnant', who: 'woman', ages: ['young', 'adult'], name: ['Expecting a baby or a new mother', 'கர்ப்பிணி / புதிய தாய்'], said: /pregnan|expecting|new mother|கர்ப்ப|குழந்தை பிறக்க/i },
  { id: 'disabled', name: ['Living with a disability', 'மாற்றுத்திறனாளி'], said: /disab|differently.?abled|handicap|wheelchair|மாற்றுத்திறன/i },
  { id: 'nohome', ages: ['young', 'adult', 'senior'], name: ['Family has no house of its own', 'சொந்த வீடு இல்லை'], said: /no (own )?(house|home)|rent|don.?t (have|own) a (house|home)|சொந்த வீடு இல்லை|வாடகை/i }
];

const aadhaar = ['Aadhaar card', 'ஆதார் அட்டை'], bank = ['Bank passbook', 'வங்கிக் கணக்குப் புத்தகம்'], ration = ['Ration card', 'குடும்ப அட்டை'], photo = ['Passport-size photo', 'புகைப்படம்'];
const income = ['Income certificate', 'வருமானச் சான்றிதழ்'], study = ['Study certificate', 'கல்விச் சான்றிதழ்'], marks = ['Mark sheets', 'மதிப்பெண் பட்டியல்'], ageProof = ['Proof of age', 'வயதுச் சான்று'], phone = ['Mobile number linked to Aadhaar', 'ஆதாருடன் இணைந்த கைபேசி எண்'];

// url: the official website, as near to the scheme itself as possible. my: the scheme's own page on myScheme (myscheme.gov.in/schemes/...), if it has one.
// Do not link to a myScheme search: it ignores the words in the link and shows every scheme.
// magalir: it is not on myScheme, and the security certificate of its own website, kmut.tn.gov.in, ran out in July 2026, so it leads to e-Sevai.
// who, ages: who it is for (left out: anyone). any: at least one of these situations. all: true puts it in the list for everyone.
export const schemes = [
  { id: 'magalir', kind: 'money', who: 'woman', ages: ['young', 'adult', 'senior'], url: 'https://www.tnesevai.tn.gov.in',
    name: ['Magalir Urimai Thogai', 'மகளிர் உரிமைத் தொகை'], gives: ['Monthly support for women', 'மகளிருக்கு மாதாந்திர உதவி'],
    text: ['Monthly payment to the bank account of eligible women who head a family, from age 21. Income and other limits apply.', '21 வயது நிறைந்த, தகுதியுள்ள குடும்பத் தலைவிகளின் வங்கிக் கணக்கில் மாதந்தோறும் செலுத்தப்படும். வருமான வரம்பு உள்ளிட்ட நிபந்தனைகள் உண்டு.'], papers: [aadhaar, ration, bank] },
  { id: 'bus', kind: 'travel', who: 'woman', url: 'https://mtcbus.tn.gov.in',
    name: ['Free bus travel for women', 'மகளிருக்கு இலவசப் பேருந்துப் பயணம்'], gives: ['Free travel', 'இலவசப் பயணம்'],
    text: ['Travel without a fare on the government buses covered by the scheme.', 'திட்டத்தில் அடங்கும் அரசுப் பேருந்துகளில் கட்டணமின்றிப் பயணம்.'], papers: [['No papers needed', 'ஆவணங்கள் தேவையில்லை']] },
  { id: 'hostel', kind: 'home', who: 'woman', ages: ['young', 'adult'], any: ['working'], url: 'https://www.tnwwhcl.in',
    name: ['Thozhi hostels for working women', 'தோழி மகளிர் விடுதிகள்'], gives: ['Safe, low-cost stay', 'பாதுகாப்பான, குறைந்த கட்டணத் தங்குமிடம்'],
    text: ['Government-run hostels for women working away from home.', 'வெளியூரில் பணிபுரியும் பெண்களுக்கான அரசு விடுதிகள்.'], papers: [aadhaar, ['Proof of employment', 'பணிச் சான்று'], photo] },
  { id: 'epf', kind: 'money', ages: ['young', 'adult'], any: ['working'], url: 'https://www.epfo.gov.in',
    name: ['Employees\' Provident Fund and Pension', 'தொழிலாளர் வருங்கால வைப்பு நிதி, ஓய்வூதியம்'], gives: ['Savings, pension and life cover', 'சேமிப்பு, ஓய்வூதியம், ஆயுள் காப்பீடு'],
    text: ['For employees of covered workplaces. You and your employer both pay in each month. Check your balance and claims online.', 'திட்டத்தில் உள்ள நிறுவன ஊழியர்களுக்கு. நீங்களும் நிறுவனமும் மாதந்தோறும் செலுத்துவீர்கள். இருப்பை இணையத்தில் பார்க்கலாம்.'], papers: [aadhaar, ['PAN card', 'பான் அட்டை'], ['UAN number', 'UAN எண்'], bank] },
  { id: 'esi', kind: 'health', ages: ['young', 'adult'], any: ['working'], url: 'https://www.esic.gov.in',
    name: ['Employees\' State Insurance', 'தொழிலாளர் அரசுக் காப்பீடு'], gives: ['Medical care and sick pay', 'மருத்துவம், நோய்க்கால ஊதியம்'],
    text: ['For employees of covered workplaces whose salary is within the limit. The family is covered for medical care too.', 'ஊதிய வரம்பிற்குள் உள்ள ஊழியர்களுக்கு. குடும்பத்தினருக்கும் மருத்துவ வசதி உண்டு.'], papers: [aadhaar, ['ESI number from your employer', 'நிறுவனம் வழங்கிய ESI எண்'], ['Family details', 'குடும்ப விவரங்கள்']] },
  { id: 'apy', kind: 'money', ages: ['young', 'adult'], any: ['working', 'business', 'vendor', 'craft', 'daily', 'farmer'], url: 'https://www.npstrust.org.in', my: 'apy',
    name: ['Atal Pension Yojana', 'அடல் ஓய்வூதியத் திட்டம்'], gives: ['Monthly pension after 60', '60 வயதுக்குப் பின் மாதாந்திர ஓய்வூதியம்'],
    text: ['Join between 18 and 40 and pay a small amount regularly. People who pay income tax cannot join.', '18 முதல் 40 வயதுக்குள் சேர்ந்து சிறு தொகையைத் தொடர்ந்து செலுத்த வேண்டும். வருமான வரி செலுத்துவோர் சேர முடியாது.'], papers: [aadhaar, bank, phone] },
  { id: 'pudhumai', kind: 'study', who: 'woman', ages: ['young'], any: ['student'], url: 'https://tnsocialwelfare.tn.gov.in/en/specilisationswoman-welfare/pudhumai-penn', my: 'pudhumai-penn-scheme',
    name: ['Pudhumai Penn', 'புதுமைப் பெண்'], gives: ['Monthly support for students', 'மாணவிகளுக்கு மாதாந்திர உதவி'],
    text: ['For young women in higher education who studied in government or Tamil-medium aided schools.', 'அரசு அல்லது அரசு உதவிபெறும் தமிழ்வழிப் பள்ளிகளில் படித்து உயர்கல்வி பயிலும் மாணவிகளுக்கு.'], papers: [aadhaar, bank, study] },
  { id: 'pudhalvan', kind: 'study', who: 'man', ages: ['young'], any: ['student'], url: 'https://tnsocialwelfare.tn.gov.in/en/specilisationswoman-welfare/tamil-pudhalvan',
    name: ['Tamil Pudhalvan', 'தமிழ்ப் புதல்வன்'], gives: ['Monthly support for students', 'மாணவர்களுக்கு மாதாந்திர உதவி'],
    text: ['For young men in higher education who studied in government or Tamil-medium aided schools.', 'அரசு அல்லது அரசு உதவிபெறும் தமிழ்வழிப் பள்ளிகளில் படித்து உயர்கல்வி பயிலும் மாணவர்களுக்கு.'], papers: [aadhaar, bank, study] },
  { id: 'eduloan', kind: 'study', ages: ['young'], any: ['student'], url: 'https://pmvidyalaxmi.co.in', my: 'pmvs',
    name: ['PM Vidyalaxmi education loan', 'பி.எம். வித்யாலட்சுமி கல்விக் கடன்'], gives: ['Loan without security', 'பிணையில்லாக் கடன்'],
    text: ['Loans for study at listed higher education institutions. Families within the income limit get help with interest.', 'பட்டியலிடப்பட்ட உயர்கல்வி நிறுவனங்களில் பயில கடன். வருமான வரம்பிற்குள் உள்ளோருக்கு வட்டிச் சலுகை.'], papers: [aadhaar, marks, ['Admission letter', 'சேர்க்கைக் கடிதம்'], income] },
  { id: 'scholarship', kind: 'study', ages: ['child', 'young'], any: ['student'], url: 'https://scholarships.gov.in',
    name: ['National Scholarship Portal', 'தேசியக் கல்வி உதவித்தொகை'], gives: ['Scholarships', 'கல்வி உதவித்தொகை'],
    text: ['One place to apply for many central scholarships, for school and college students.', 'பள்ளி, கல்லூரி மாணவர்கள் பல மத்திய அரசு உதவித்தொகைகளுக்கு ஒரே இடத்தில் விண்ணப்பிக்கலாம்.'], papers: [aadhaar, marks, income, bank] },
  { id: 'sukanya', kind: 'money', who: 'woman', ages: ['child'], url: 'https://www.indiapost.gov.in',
    name: ['Sukanya Samriddhi account', 'செல்வமகள் சேமிப்புத் திட்டம்'], gives: ['Savings with interest', 'வட்டியுடன் கூடிய சேமிப்பு'],
    text: ['A parent can open the account at a post office or bank before the girl turns 10.', 'பெண் குழந்தைக்கு 10 வயதாகும் முன் பெற்றோர் அஞ்சலகத்திலோ வங்கியிலோ தொடங்கலாம்.'], papers: [['Girl\'s birth certificate', 'குழந்தையின் பிறப்புச் சான்றிதழ்'], ['Parent\'s Aadhaar card', 'பெற்றோரின் ஆதார் அட்டை'], photo] },
  { id: 'skill', kind: 'work', ages: ['young', 'adult'], any: ['jobless'], url: 'https://www.skillindiadigital.gov.in/home',
    name: ['Skill India training', 'ஸ்கில் இந்தியா பயிற்சி'], gives: ['Free training and certificate', 'இலவசப் பயிற்சி, சான்றிதழ்'],
    text: ['Short courses in job skills. Search for a centre near Ambattur.', 'வேலைக்கான திறன் பயிற்சிகள். அம்பத்தூர் அருகிலுள்ள மையத்தைத் தேடலாம்.'], papers: [aadhaar, marks, bank] },
  { id: 'uyegp', kind: 'work', ages: ['young', 'adult'], any: ['jobless'], url: 'https://www.msmeonline.tn.gov.in/uyegp/', my: 'uyegp',
    name: ['Unemployed Youth Employment Generation Programme', 'படித்த வேலையற்ற இளைஞர் வேலைவாய்ப்புத் திட்டம்'], gives: ['Business loan, part paid by the State', 'அரசு மானியத்துடன் தொழில் கடன்'],
    text: ['For unemployed people starting a small business. Age, education and family income limits apply.', 'சிறுதொழில் தொடங்கும் வேலையற்றோருக்கு. வயது, கல்வி, வருமான வரம்புகள் உண்டு.'], papers: [aadhaar, marks, income, ['Project report', 'திட்ட அறிக்கை']] },
  { id: 'mudra', kind: 'work', ages: ['young', 'adult', 'senior'], any: ['business', 'jobless'], url: 'https://www.mudra.org.in', my: 'pmmy',
    name: ['PM Mudra loan', 'முத்ரா கடன்'], gives: ['Business loan without security', 'பிணையில்லாத் தொழில் கடன்'],
    text: ['Bank loan without security to start or grow a small business. The highest amount is for those who repaid an earlier Mudra loan.', 'சிறுதொழில் தொடங்க அல்லது விரிவாக்கப் பிணையில்லா வங்கிக் கடன். முந்தைய முத்ரா கடனைத் திருப்பிச் செலுத்தியோருக்கே அதிகபட்சத் தொகை.'], papers: [aadhaar, ['PAN card', 'பான் அட்டை'], bank, ['Business details', 'தொழில் விவரங்கள்']] },
  { id: 'svanidhi', kind: 'work', ages: ['young', 'adult', 'senior'], any: ['vendor'], url: 'https://pmsvanidhi.mohua.gov.in', my: 'pm-svanidhi',
    name: ['PM SVANidhi', 'பி.எம். ஸ்வநிதி'], gives: ['Small loan without security', 'பிணையில்லாச் சிறுகடன்'],
    text: ['For street vendors in towns and cities. Repay on time and you can take a larger loan next.', 'நகர்ப்புறச் சாலையோர வியாபாரிகளுக்கு. உரிய நேரத்தில் செலுத்தினால் அடுத்து கூடுதல் கடன் பெறலாம்.'], papers: [aadhaar, ['Vending certificate or letter', 'வியாபாரச் சான்று'], bank] },
  { id: 'vishwakarma', kind: 'work', ages: ['young', 'adult', 'senior'], any: ['craft'], url: 'https://pmvishwakarma.gov.in', my: 'pmv',
    name: ['PM Vishwakarma', 'பி.எம். விஸ்வகர்மா'], gives: ['Training, tools and a low-interest loan', 'பயிற்சி, கருவிகள், குறைந்த வட்டிக் கடன்'],
    text: ['For people in listed traditional trades who work with their hands and tools.', 'பட்டியலிடப்பட்ட பாரம்பரியக் கைவினைத் தொழில் செய்வோருக்கு.'], papers: [aadhaar, ration, bank, phone] },
  { id: 'eshram', kind: 'work', ages: ['young', 'adult'], any: ['daily', 'vendor', 'craft'], url: 'https://eshram.gov.in',
    name: ['e-Shram card', 'இ-ஷ்ரம் அட்டை'], gives: ['Worker registration', 'தொழிலாளர் பதிவு'],
    text: ['A national record for workers without EPF or ESI. It helps link you to other schemes.', 'EPF, ESI இல்லாத தொழிலாளர்களுக்கான தேசியப் பதிவு. பிற திட்டங்களுடன் இணைய உதவும்.'], papers: [aadhaar, phone, bank] },
  { id: 'pmkisan', kind: 'money', ages: ['young', 'adult', 'senior'], any: ['farmer'], url: 'https://pmkisan.gov.in',
    name: ['PM-KISAN', 'பி.எம். கிசான்'], gives: ['Yearly support for farmers', 'விவசாயிகளுக்கு ஆண்டு உதவித்தொகை'],
    text: ['Paid in three parts to farming families that own cultivable land.', 'விளைநிலம் உள்ள விவசாயக் குடும்பங்களுக்கு மூன்று தவணைகளில் வழங்கப்படும்.'], papers: [aadhaar, ['Land records (patta)', 'நில ஆவணம் (பட்டா)'], bank] },
  { id: 'pmmvy', kind: 'health', who: 'woman', ages: ['young', 'adult'], any: ['pregnant'], url: 'https://pmmvy.wcd.gov.in', my: 'pmmvy',
    name: ['PM Matru Vandana Yojana', 'பிரதமர் மாத்ரு வந்தனா திட்டம்'], gives: ['Cash support for mothers', 'தாய்மார்களுக்கு நிதியுதவி'],
    text: ['Paid to the mother\'s bank account during and after pregnancy. Register at a government health centre or anganwadi.', 'கர்ப்ப காலத்திலும் பிறகும் தாயின் வங்கிக் கணக்கில் செலுத்தப்படும். அரசு சுகாதார நிலையம் அல்லது அங்கன்வாடியில் பதிவு செய்யவும்.'], papers: [aadhaar, ['Mother and child health card', 'தாய்-சேய் நல அட்டை'], bank] },
  { id: 'udid', kind: 'health', any: ['disabled'], url: 'https://swavlambancard.gov.in',
    name: ['Unique Disability ID card', 'மாற்றுத்திறனாளி அடையாள அட்டை (UDID)'], gives: ['One card for disability benefits', 'சலுகைகளுக்கான ஒரே அட்டை'],
    text: ['Needed for most disability pensions, travel concessions and aids. Apply online, then attend an assessment.', 'ஓய்வூதியம், பயணச் சலுகை, உதவி உபகரணங்கள் பெறத் தேவை. இணையத்தில் விண்ணப்பித்து மருத்துவ மதிப்பீட்டில் கலந்துகொள்ளவும்.'], papers: [aadhaar, photo, ['Medical records', 'மருத்துவ ஆவணங்கள்']] },
  { id: 'oldage', kind: 'money', ages: ['senior'], url: 'https://www.tnesevai.tn.gov.in', my: 'ignoapstn',
    name: ['Old age pension', 'முதியோர் ஓய்வூதியம்'], gives: ['Monthly pension', 'மாதாந்திர ஓய்வூதியம்'],
    text: ['For people aged 60 and above with little or no income or support. Apply through an e-Sevai centre.', 'வருமானமோ ஆதரவோ இல்லாத 60 வயது நிறைந்தோருக்கு. இ-சேவை மையம் வழியாக விண்ணப்பிக்கவும்.'], papers: [aadhaar, ration, ageProof, bank] },
  { id: 'vayvandana', kind: 'health', ages: ['senior'], url: 'https://beneficiary.nha.gov.in',
    name: ['Ayushman Vay Vandana card', 'ஆயுஷ்மான் வய வந்தனா அட்டை'], gives: ['Yearly health cover', 'ஆண்டு மருத்துவக் காப்பீடு'],
    text: ['For everyone aged 70 and above, whatever their income.', '70 வயது நிறைந்த அனைவருக்கும், வருமானம் எதுவாயினும்.'], papers: [aadhaar, phone] },
  { id: 'pmay', kind: 'home', ages: ['young', 'adult', 'senior'], any: ['nohome'], url: 'https://pmaymis.gov.in/PMAYMIS2_2024/PmayUrban.aspx',
    name: ['PM Awas Yojana (Urban)', 'பிரதமர் வீட்டுவசதித் திட்டம் (நகர்ப்புறம்)'], gives: ['Help to buy, build or rent a home', 'வீடு வாங்க, கட்ட, வாடகைக்கு உதவி'],
    text: ['For city families within the income limit who do not own a permanent house anywhere in India.', 'இந்தியாவில் எங்கும் நிரந்தர வீடு இல்லாத, வருமான வரம்பிற்குள் உள்ள நகர்ப்புறக் குடும்பங்களுக்கு.'], papers: [aadhaar, income, bank] },
  { id: 'cmchis', kind: 'health', all: true, url: 'https://www.cmchistn.com',
    name: ['Chief Minister\'s health insurance', 'முதலமைச்சரின் மருத்துவக் காப்பீடு'], gives: ['Cashless hospital treatment', 'கட்டணமில்லா மருத்துவமனைச் சிகிச்சை'],
    text: ['For families within the income limit, at listed government and private hospitals.', 'வருமான வரம்பிற்குள் உள்ள குடும்பங்களுக்கு, பட்டியலிடப்பட்ட மருத்துவமனைகளில்.'], papers: [aadhaar, ration, income] },
  { id: 'esevai', kind: 'papers', all: true, url: 'https://www.tnesevai.tn.gov.in',
    name: ['e-Sevai certificates', 'இ-சேவை சான்றிதழ்கள்'], gives: ['Income, community and other certificates', 'வருமானம், சாதி உள்ளிட்ட சான்றிதழ்கள்'],
    text: ['Most schemes ask for a certificate. Apply online or at an e-Sevai centre.', 'பெரும்பாலான திட்டங்களுக்குச் சான்றிதழ் தேவை. இணையத்திலோ இ-சேவை மையத்திலோ விண்ணப்பிக்கலாம்.'], papers: [aadhaar, ration, photo] }
];

// Where a card's button leads: the scheme's page on myScheme, or the official website when it has none
export const link = s => s.my ? 'https://www.myscheme.gov.in/schemes/' + s.my : s.url;
// The official website as a second link, next to myScheme
export const own = s => s.my ? s.url : null;

// a: { who, age, is: [situations] }
export const fits = (s, a) => !s.all && (!s.who || s.who === a.who) && (!s.ages || s.ages.includes(a.age)) && (!s.any || s.any.some(x => a.is.includes(x)));
export const situationsFor = a => situations.filter(s => (!s.who || s.who === a.who) && (!s.ages || s.ages.includes(a.age)));
