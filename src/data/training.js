// Everything the visitor reads on the registration page for Initiative 01, as [English, Tamil].
// Not decided yet, so not on the page: start date, session time, venue, contact details, last date to register.
// Never promise jobs, certificates, free entry or a guaranteed place.
export const programme = {
  title: ['Initiative 01: AI Training & Career Guidance', 'முன்னெடுப்பு 01: செயற்கை நுண்ணறிவுப் பயிற்சி, தொழில் வழிகாட்டல்'],
  project: ['Digital Ambattur', 'டிஜிட்டல் அம்பத்தூர்'],
  by: ['By Assureway Software Services', 'வழங்குபவர்: அஷ்யூர்வே சாஃப்ட்வேர் சர்வீசஸ்'],
  intro: ['Learn how AI is used and how real technology products are built, in person, at a local coaching centre in your community.', 'செயற்கை நுண்ணறிவு (AI) எவ்வாறு பயன்படுகிறது, உண்மையான தொழில்நுட்பத் தயாரிப்புகள் எவ்வாறு உருவாகின்றன என்பதை உங்கள் பகுதியிலுள்ள பயிற்சி மையத்தில் நேரில் கற்றுக்கொள்ளுங்கள்.'],
  photo: '/assets/ai-training.jpg',
  register: ['Register now', 'பதிவு செய்க'],
  facts: [
    ['place', ['In person, at a local coaching centre', 'நேரில், உள்ளூர்ப் பயிற்சி மையத்தில்']],
    ['weeks', ['4 weeks', '4 வாரங்கள்']],
    ['sunday', ['Every Sunday', 'ஒவ்வொரு ஞாயிறும்']]
  ],
  learnTitle: ['What you will learn', 'நீங்கள் கற்பவை'],
  learn: [
    ['demo', ['Live AI demos', 'நேரடி AI செயல்விளக்கம்'], ['See AI explained and demonstrated live, and discuss it together.', 'AI பற்றிய விளக்கத்தையும் செயல்விளக்கத்தையும் நேரில் கண்டு, சேர்ந்து கலந்துரையாடலாம்.']],
    ['product', ['How a real product is built', 'ஒரு தயாரிப்பு உருவாகும் விதம்'], ['Follow a real technology product from the first idea to the market.', 'ஓர் உண்மையான தொழில்நுட்பத் தயாரிப்பை முதல் யோசனை முதல் சந்தை வரை பின்தொடரலாம்.']],
    ['career', ['Personal career guidance', 'தனிப்பட்ட தொழில் வழிகாட்டல்'], ['Explore career paths that suit your own interests.', 'உங்கள் ஆர்வத்திற்கு ஏற்ற தொழில் பாதைகளை ஆராயலாம்.']]
  ],
  stepsTitle: ['From idea to market', 'யோசனை முதல் சந்தை வரை'],
  steps: [['Understand', 'புரிதல்'], ['Plan', 'திட்டமிடல்'], ['Develop', 'உருவாக்கம்'], ['Test', 'சோதனை'], ['Product', 'தயாரிப்பு'], ['Market', 'சந்தை']],
  pathsTitle: ['Career paths we will explore', 'நாம் ஆராயும் தொழில் பாதைகள்']
};

// `value` is what the Google Sheet expects: never change or translate it
export const statuses = [
  { value: 'School student', name: ['School student', 'பள்ளி மாணவர்'] },
  { value: 'College student', name: ['College student', 'கல்லூரி மாணவர்'] },
  { value: 'Working', name: ['Working', 'பணியில் உள்ளவர்'] },
  { value: 'Looking for work', name: ['Looking for work', 'வேலை தேடுபவர்'] },
  { value: 'Other', name: ['Other', 'மற்றவை'] }
];
export const interests = [
  { value: 'AI and emerging technologies', name: ['AI and emerging technologies', 'AI மற்றும் புதிய தொழில்நுட்பங்கள்'] },
  { value: 'Software development', name: ['Software development', 'மென்பொருள் உருவாக்கம்'] },
  { value: 'Software testing', name: ['Software testing', 'மென்பொருள் சோதனை'] },
  { value: 'Business analysis', name: ['Business analysis', 'வணிகப் பகுப்பாய்வு'] },
  { value: 'Product roles', name: ['Product roles', 'தயாரிப்பு சார்ந்த பணிகள்'] },
  { value: 'Not sure yet', name: ['Not sure yet', 'இன்னும் முடிவு செய்யவில்லை'] }
];
export const paths = interests.slice(0, 5);

export const form = {
  title: ['Register your interest', 'உங்கள் ஆர்வத்தைப் பதிவு செய்யுங்கள்'],
  lead: ['It takes about 2 minutes. Fields marked Required must be filled in.', 'சுமார் 2 நிமிடங்கள் ஆகும். "கட்டாயம்" எனக் குறிக்கப்பட்டவற்றை நிரப்ப வேண்டும்.'],
  required: ['Required', 'கட்டாயம்'],
  optional: ['Optional', 'விருப்பம்'],
  you: ['Your details', 'உங்கள் விவரங்கள்'],
  guardian: ['Parent or guardian', 'பெற்றோர் அல்லது பாதுகாவலர்'],
  guardianLead: ['You are under 18, so we also need these details.', 'உங்கள் வயது 18க்குக் குறைவு என்பதால் இவ்விவரங்களும் தேவை.'],
  about: ['About you', 'உங்களைப் பற்றி'],
  labels: {
    name: ['Full name', 'முழுப் பெயர்'],
    mobile: ['Mobile number', 'கைபேசி எண்'],
    email: ['Email', 'மின்னஞ்சல்'],
    age: ['Age', 'வயது'],
    guardianName: ['Parent or guardian name', 'பெற்றோர் / பாதுகாவலர் பெயர்'],
    guardianMobile: ['Parent or guardian mobile number', 'பெற்றோர் / பாதுகாவலர் கைபேசி எண்'],
    guardianConsent: ['My parent or guardian agrees to this registration.', 'என் பெற்றோர் அல்லது பாதுகாவலர் இந்தப் பதிவுக்குச் சம்மதிக்கிறார்.'],
    area: ['Area or locality', 'பகுதி'],
    status: ['Current status', 'தற்போதைய நிலை'],
    resume: ['Latest resume', 'சமீபத்திய சுயவிவரம் (Resume)'],
    education: ['Education or occupation details', 'கல்வி அல்லது பணி விவரம்'],
    interests: ['Career interest', 'தொழில் ஆர்வம்'],
    consent: ['I agree that my details may be used to contact me about this programme.', 'இந்த நிகழ்ச்சி தொடர்பாக என்னைத் தொடர்புகொள்ள என் விவரங்களைப் பயன்படுத்தச் சம்மதிக்கிறேன்.']
  },
  hints: {
    mobile: ['10-digit Indian mobile number, for example 98765 43210', '10 இலக்க இந்தியக் கைபேசி எண், எ.கா. 98765 43210'],
    age: ['In years, from 10 to 60', 'ஆண்டுகளில், 10 முதல் 60 வரை'],
    area: ['For example: Ambattur OT, Mogappair, Padi', 'எ.கா. அம்பத்தூர் ஓ.டி., முகப்பேர், பாடி'],
    resume: ['One PDF or Word file, up to 2 MB', 'ஒரு PDF அல்லது Word கோப்பு, 2 MB வரை'],
    education: ['For example: B.Com 2nd year, or Accounts assistant', 'எ.கா. B.Com 2ஆம் ஆண்டு, கணக்கு உதவியாளர்'],
    interests: ['Choose up to 3, or “Not sure yet”', '3 வரை தேர்ந்தெடுக்கவும், அல்லது “இன்னும் முடிவு செய்யவில்லை”']
  },
  chooseFile: ['Choose resume', 'கோப்பைத் தேர்ந்தெடு'],
  changeFile: ['Choose another file', 'வேறு கோப்பைத் தேர்ந்தெடு'],
  removeFile: ['Remove file', 'கோப்பை நீக்கு'],
  note: ['Registering does not guarantee a place. Our team will contact selected participants.', 'பதிவு செய்வது இடத்தை உறுதி செய்யாது. தேர்ந்தெடுக்கப்பட்டவர்களை எங்கள் குழு தொடர்புகொள்ளும்.'],
  submit: ['Submit registration', 'பதிவைச் சமர்ப்பி'],
  sending: ['Submitting...', 'அனுப்பப்படுகிறது...'],
  done: ['Thank you, your registration is received.', 'நன்றி, உங்கள் பதிவு பெறப்பட்டது.'],
  doneNote: ['Our team will contact selected participants.', 'தேர்ந்தெடுக்கப்பட்டவர்களை எங்கள் குழு தொடர்புகொள்ளும்.'],
  home: ['Back to home', 'முகப்புக்குத் திரும்பு'],
  errors: {
    name: ['Please enter your full name, using only letters, spaces, dots, hyphens and apostrophes.', 'உங்கள் முழுப் பெயரை உள்ளிடவும். எழுத்துகள், இடைவெளி, புள்ளி, இணைப்புக்குறி, மேற்கோள் குறி மட்டும் பயன்படுத்தவும்.'],
    mobile: ['Please enter a valid 10-digit mobile number that starts with 6, 7, 8 or 9.', '6, 7, 8 அல்லது 9 இல் தொடங்கும் சரியான 10 இலக்கக் கைபேசி எண்ணை உள்ளிடவும்.'],
    duplicate: ['This number is already registered.', 'இந்த எண் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது.'],
    email: ['This email does not look right. Please check it, or leave it empty.', 'மின்னஞ்சல் சரியாக இல்லை. சரிபார்க்கவும் அல்லது காலியாக விடவும்.'],
    age: ['Please enter an age from 10 to 60.', '10 முதல் 60 வரையிலான வயதை உள்ளிடவும்.'],
    area: ['Please enter your area or locality.', 'உங்கள் பகுதியை உள்ளிடவும்.'],
    status: ['Please choose your current status.', 'உங்கள் தற்போதைய நிலையைத் தேர்ந்தெடுக்கவும்.'],
    education: ['Please keep this under 200 letters.', '200 எழுத்துகளுக்குள் எழுதவும்.'],
    interests: ['Please choose at least one career interest.', 'ஒரு தொழில் ஆர்வத்தையாவது தேர்ந்தெடுக்கவும்.'],
    guardianName: ["Please enter your parent or guardian's name, using only letters, spaces, dots, hyphens and apostrophes.", 'பெற்றோர் அல்லது பாதுகாவலரின் பெயரை உள்ளிடவும். எழுத்துகள், இடைவெளி, புள்ளி, இணைப்புக்குறி, மேற்கோள் குறி மட்டும் பயன்படுத்தவும்.'],
    guardianMobile: ['Please enter a valid 10-digit mobile number for your parent or guardian.', 'பெற்றோர் அல்லது பாதுகாவலரின் சரியான 10 இலக்கக் கைபேசி எண்ணை உள்ளிடவும்.'],
    guardianConsent: ['Please tick this box to confirm your parent or guardian agrees.', 'பெற்றோர் அல்லது பாதுகாவலர் சம்மதிக்கிறார் என்பதை உறுதிசெய்ய இதைத் தேர்வுசெய்யவும்.'],
    consent: ['Please tick this box so we can contact you about the programme.', 'நிகழ்ச்சி தொடர்பாக உங்களைத் தொடர்புகொள்ள இதைத் தேர்வுசெய்யவும்.'],
    resumeType: ['Please choose a PDF or Word file (.pdf, .doc or .docx).', 'PDF அல்லது Word கோப்பைத் தேர்ந்தெடுக்கவும் (.pdf, .doc அல்லது .docx).'],
    resumeSize: ['This file is larger than 2 MB. Please choose a smaller file.', 'இந்தக் கோப்பு 2 MBக்கு மேல் உள்ளது. சிறிய கோப்பைத் தேர்ந்தெடுக்கவும்.'],
    resume: ['We could not use this file. Please choose your resume again, or remove it.', 'இந்தக் கோப்பைப் பயன்படுத்த முடியவில்லை. மீண்டும் தேர்ந்தெடுக்கவும் அல்லது நீக்கவும்.']
  },
  notices: {
    fix: ['Please fix the items marked in red, then press Submit again.', 'சிவப்பில் குறிக்கப்பட்டவற்றைச் சரிசெய்து, மீண்டும் சமர்ப்பிக்கவும்.'],
    failed: ['Sorry, your registration could not be saved. Please check your internet connection and press Submit again. Everything you typed is still here.', 'மன்னிக்கவும், உங்கள் பதிவைச் சேமிக்க முடியவில்லை. இணைய இணைப்பைச் சரிபார்த்து மீண்டும் சமர்ப்பிக்கவும். நீங்கள் உள்ளிட்டவை அனைத்தும் இங்கேயே உள்ளன.'],
    busy: ['Many people are registering right now. Please wait a moment and press Submit again.', 'இப்போது பலர் பதிவு செய்கிறார்கள். சற்றுக் காத்திருந்து மீண்டும் சமர்ப்பிக்கவும்.'],
    duplicate: ['This number is already registered.', 'இந்த எண் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது.']
  }
};
