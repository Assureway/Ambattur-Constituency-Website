// Local content. Used when Supabase is not configured, and as the fallback if it cannot be reached.
// Every text is [English, Tamil]. Newest first.

// Figures in the welcome banner (sample numbers). The percentage is worked out from these.
export const stats = { registered: 2842, resolved: 2387, events: 157 };

export const announcements = [
  { id: 'road-improvement', type: 'infra', date: '2026-12-18', image: '/assets/photo-road.jpg', focus: '50% 62%', title: ['Road improvement works in Ambattur', 'அம்பத்தூரில் சாலை மேம்பாட்டுப் பணிகள்'], text: ['New road laying and upgrades are to begin in key areas across the constituency.', 'தொகுதியின் முக்கியப் பகுதிகளில் புதிய சாலை அமைத்தல், மேம்படுத்தல் பணிகள் தொடங்குகின்றன.'] },
  { id: 'drinking-water', type: 'util', date: '2026-12-14', image: '/assets/photo-water.jpg', focus: '50% 50%', title: ['Better drinking water supply', 'மேம்படுத்தப்பட்ட குடிநீர் விநியோகம்'], text: ['More supply and pipeline improvements are planned for the Ambattur zones.', 'அம்பத்தூர் பகுதிகளில் குடிநீர் விநியோகமும் குழாய் இணைப்புகளும் மேம்படுத்தப்படுகின்றன.'] },
  { id: 'health-camp', type: 'health', date: '2026-12-10', image: '/assets/photo-health.jpg', focus: '50% 50%', title: ['Mega health camp for residents', 'மாபெரும் மருத்துவ முகாம்'], text: ['Free general check-ups and screening at the Ambattur Community Hall.', 'அம்பத்தூர் சமுதாயக் கூடத்தில் இலவசப் பொது மருத்துவப் பரிசோதனை.'] },
  { id: 'ambattur-ot-traffic', type: 'infra', date: '2026-12-04', image: '/assets/photo-junction.jpg', focus: '50% 60%', title: ['Traffic improvements at Ambattur OT', 'அம்பத்தூர் ஓ.டி. சந்திப்பில் போக்குவரத்து மேம்பாடு'], text: ['Better signals, lane markings and pedestrian crossings are planned at the junction.', 'சந்திப்பில் மேம்பட்ட சிக்னல்கள், சாலைக் குறியீடுகள், பாதசாரிக் கடவைகள் அமைக்கத் திட்டமிடப்பட்டுள்ளது.'] },
  { id: 'lake-cleanup', type: 'community', date: '2026-11-28', image: '/assets/photo-lake.jpg', focus: '50% 50%', title: ['Ambattur lake clean-up', 'அம்பத்தூர் ஏரி தூய்மைப் பணி'], text: ['Volunteers and residents are invited to help clean the lake and its banks.', 'ஏரியையும் அதன் கரைகளையும் தூய்மைப்படுத்தத் தன்னார்வலர்களும் குடியிருப்பாளர்களும் அழைக்கப்படுகிறார்கள்.'] },
  { id: 'interior-streets', type: 'infra', date: '2026-11-21', image: '/assets/photo-relay.jpg', focus: '60% 50%', title: ['Interior streets to be relaid', 'உட்புறத் தெருக்களில் புதிய சாலை'], text: ['Damaged interior streets will be relaid ward by ward.', 'சேதமடைந்த உட்புறத் தெருக்களில் வார்டு வாரியாகப் புதிய சாலை அமைக்கப்படும்.'] },
  { id: 'evening-tuition', type: 'education', date: '2026-11-14', image: '/assets/photo-books.jpg', focus: '50% 60%', title: ['Free evening tuition classes', 'இலவச மாலை நேரத் தனிப்பயிற்சி'], text: ['Evening classes for school students, with study material provided free.', 'பள்ளி மாணவர்களுக்கு மாலை நேர வகுப்புகள்; பாடக் கையேடுகள் இலவசம்.'] },
  { id: 'free-food', type: 'community', date: '2026-11-07', image: '/assets/photo-food.jpg', focus: '50% 50%', title: ['Free food for those in need', 'தேவைப்படுவோருக்கு இலவச உணவு'], text: ['Freshly cooked meals will be served at points across the constituency.', 'தொகுதியின் பல இடங்களில் புதிதாகச் சமைத்த உணவு வழங்கப்படும்.'] },
  { id: 'led-street-lights', type: 'infra', date: '2026-10-30', image: '/assets/photo-light.jpg', focus: '50% 50%', title: ['New LED street lights', 'புதிய எல்.இ.டி. தெரு விளக்குகள்'], text: ['Old street lights will be replaced to make roads safer after dark.', 'இரவில் சாலைகள் பாதுகாப்பாக இருக்கப் பழைய தெரு விளக்குகள் மாற்றப்படும்.'] },
  { id: 'tree-planting', type: 'community', date: '2026-10-17', image: '/assets/photo-trees.jpg', focus: '50% 60%', title: ['Tree planting drive', 'மரம் நடும் பணி'], text: ['Saplings will be planted along streets, in parks and around schools.', 'தெருக்கள், பூங்காக்கள், பள்ளி வளாகங்களில் மரக்கன்றுகள் நடப்படும்.'] }
];

export const noticeTypes = { infra: ['Infrastructure', 'உள்கட்டமைப்பு'], util: ['Public utilities', 'பொதுப் பயன்பாடு'], health: ['Health', 'சுகாதாரம்'], education: ['Education', 'கல்வி'], community: ['Community', 'சமூகம்'] };

export const months = [
  ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ['ஜன', 'பிப்', 'மார்', 'ஏப்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆக', 'செப்', 'அக்', 'நவ', 'டிச']
];

// type: 'speech' or 'event'. Set url to a real video link (YouTube, or a file in Supabase Storage) to make it playable.
// date and text are optional; the video page shows them when present.
export const videos = [
  { id: 'development-update', image: '/assets/mla-balamurugan.jpg', type: 'speech', title: ['Development update for Ambattur', 'அம்பத்தூர் வளர்ச்சி நிலவரம்'], url: '' },
  { id: 'civic-services', image: '/assets/mla-balamurugan.jpg', type: 'speech', title: ['Civic services and future plans', 'குடிமைச் சேவைகளும் எதிர்காலத் திட்டங்களும்'], url: '' },
  { id: 'cleanliness-drive', image: '/assets/photo-lake.jpg', type: 'event', title: ['Ambattur mega cleanliness drive', 'அம்பத்தூர் மாபெரும் தூய்மைப் பணி'], url: '' },
  { id: 'road-upgrade', image: '/assets/photo-relay.jpg', type: 'event', title: ['Road upgrade works', 'சாலை மேம்பாட்டுப் பணிகள்'], url: '' },
  { id: 'health-camp-video', image: '/assets/photo-health.jpg', type: 'event', title: ['Free health camp for residents', 'இலவச மருத்துவ முகாம்'], url: '' }
];

export const kinds = { speech: ['MLA speech', 'ச.ம.உ. உரை'], event: ['Event video', 'நிகழ்வுக் காணொளி'] };

// The seven initiatives, in display order. `aim` and `progress` are placeholders until the MLA's office supplies the real text.
// `photos` are extra pictures for the initiative page.
const soon = ['Work is under way. Detailed progress will be added here by the MLA\'s office.', 'பணிகள் நடைபெற்று வருகின்றன. விரிவான முன்னேற்றத் தகவல்களை ச.ம.உ. அலுவலகம் இங்கே சேர்க்கும்.'];
export const initiatives = [
  { id: 'blood-donation', image: '/assets/photo-blood.jpg', title: ['Blood donation', 'இரத்த தானம்'], aim: ['To keep a steady supply of donated blood available for patients in and around Ambattur.', 'அம்பத்தூர் மற்றும் அதன் சுற்றுப்பகுதி நோயாளிகளுக்குத் தேவையான இரத்தம் தொடர்ந்து கிடைக்கச் செய்வது.'], progress: soon, photos: ['/assets/photo-blood.jpg'] },
  { id: 'roads-connectivity', image: '/assets/photo-relay.jpg', open: true, title: ['Better roads and connectivity', 'சிறந்த சாலைகள், இணைப்பு'], aim: ['To relay damaged roads, improve junctions and make it easier to travel within and beyond the constituency.', 'சேதமடைந்த சாலைகளைப் புதுப்பித்து, சந்திப்புகளை மேம்படுத்தி, தொகுதிக்குள்ளும் வெளியிலும் பயணத்தை எளிதாக்குவது.'], progress: soon, photos: ['/assets/photo-relay.jpg', '/assets/photo-road.jpg', '/assets/photo-junction.jpg'] },
  { id: 'water-utilities', image: '/assets/photo-glass.jpg', title: ['Water supply and utilities', 'குடிநீர், பயன்பாடுகள்'], aim: ['To give every household reliable drinking water, street lighting and other basic services.', 'ஒவ்வொரு வீட்டிற்கும் நம்பகமான குடிநீர், தெரு விளக்கு உள்ளிட்ட அடிப்படை வசதிகளை வழங்குவது.'], progress: soon, photos: ['/assets/photo-glass.jpg', '/assets/photo-water.jpg', '/assets/photo-light.jpg'] },
  { id: 'health-wellness', image: '/assets/photo-stethoscope.jpg', title: ['Health and wellness', 'உடல்நலம், நல்வாழ்வு'], aim: ['To bring free check-ups, screening and health awareness close to residents.', 'இலவசப் பரிசோதனை, நோய்த் தடுப்புப் பரிசோதனை, சுகாதார விழிப்புணர்வை மக்களுக்கு அருகில் கொண்டு செல்வது.'], progress: soon, photos: ['/assets/photo-stethoscope.jpg', '/assets/photo-health.jpg'] },
  { id: 'education-support', image: '/assets/photo-classroom.jpg', title: ['Education support', 'கல்வி உதவி'], aim: ['To help students of the constituency continue and complete their schooling.', 'தொகுதி மாணவர்கள் தங்கள் பள்ளிக் கல்வியைத் தொடரவும் முடிக்கவும் உதவுவது.'], progress: soon, photos: ['/assets/photo-classroom.jpg'] },
  { id: 'free-food', image: '/assets/photo-food.jpg', title: ['Free food', 'இலவச உணவு'], aim: ['To make sure nobody in the constituency goes hungry.', 'தொகுதியில் யாரும் பசியோடு இருக்கக் கூடாது என்பதை உறுதி செய்வது.'], progress: soon, photos: ['/assets/photo-food.jpg'] },
  { id: 'free-tuition', image: '/assets/photo-books.jpg', title: ['Free tuition', 'இலவச தனிப்பயிற்சி'], aim: ['To offer free evening classes and study material for school students.', 'பள்ளி மாணவர்களுக்கு இலவச மாலை நேர வகுப்புகளையும் பாடக் கையேடுகளையும் வழங்குவது.'], progress: soon, photos: ['/assets/photo-books.jpg'] }
];

// Upcoming initiatives ("Digital Ambattur"), shown in the initiatives section when "Upcoming initiatives" is chosen.
export const upcoming = [
  { id: 'ai-training', image: '/assets/web-ai-training.jpg', title: ['AI Training & Career Guidance', 'செயற்கை நுண்ணறிவுப் பயிற்சி, தொழில் வழிகாட்டல்'], value: ['Industry exposure and clearer career decisions', 'தொழில்துறை அனுபவமும் தெளிவான தொழில் முடிவுகளும்'] },
  { id: 'facial-recognition', image: '/assets/web-facial-recognition.jpg', title: ['Facial Recognition & Public Safety', 'முக அடையாளம் காணுதல், பொதுப் பாதுகாப்பு'], value: ['Faster footage review and better investigation support', 'விரைவான பதிவுக்காட்சி ஆய்வு, சிறந்த விசாரணை உதவி'] },
  { id: 'drone-response', image: '/assets/web-drone-response.jpg', title: ['Automatic Drone Response', 'தானியங்கி ட்ரோன் எதிர்வினை'], value: ['Clearer information and better coordination', 'தெளிவான தகவலும் சிறந்த ஒருங்கிணைப்பும்'] },
  { id: 'public-safety-monitoring', image: '/assets/web-public-safety-monitoring.jpg', title: ['Digital Public-Safety Monitoring', 'டிஜிட்டல் பொதுப் பாதுகாப்புக் கண்காணிப்பு'], value: ['Less panic and accurate information for everyone', 'பதற்றம் குறைவு, அனைவருக்கும் துல்லியமான தகவல்'] },
  { id: 'ai-learning', image: '/assets/web-ai-learning.jpg', title: ['AI Learning for School Students', 'பள்ளி மாணவர்களுக்கான செயற்கை நுண்ணறிவுக் கற்றல்'], value: ['More learning support and future career awareness', 'கூடுதல் கற்றல் உதவியும் எதிர்காலத் தொழில் விழிப்புணர்வும்'] },
  { id: 'women-safety', image: '/assets/web-women-safety.jpg', title: ['Women Safety App & Complaint Counters', 'பெண்கள் பாதுகாப்புச் செயலி, புகார் மையங்கள்'], value: ['Help that is easier to reach, handled discreetly', 'எளிதில் அணுகக்கூடிய, ரகசியமாகக் கையாளப்படும் உதவி'] }
];
