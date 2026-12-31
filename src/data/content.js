// Local content. Used when Supabase is not configured, and as the fallback if it cannot be reached.
// Every text is [English, Tamil]. Newest first.

// Figures in the welcome banner, as in the Figma design. The percentage and "In progress" are worked out from these.
export const stats = { registered: 121, resolved: 112, events: 34 };

// Logos in the welcome banner. Facebook: put the page address between the quotes; until then the logo only shows a message.
export const socials = [
  { name: 'Instagram', url: 'https://www.instagram.com/ambattur_g_balamurugan_mla/' },
  { name: 'X', url: 'https://x.com/Ambatturbalatvk' },
  { name: 'Facebook', url: '' }
];

// The Namma MLA app
export const APP_URL = 'https://play.google.com/store/apps/details?id=com.engaarea.app';

// Welcome banner photos: in Cloudinary, folder "ambattur/banner" (see lib/media.js).
// tall: an upright photo. zoom: enlarges a photo to hide a white border.
const people = [
  { file: 'WhatsApp Image 2026-12-27 at 17.35.25.jpeg' },
  { file: 'WhatsApp Image 2026-12-27 at 17.42.50.jpeg' },
  { file: 'WhatsApp Image 2026-12-27 at 17.35.26.jpeg', tall: true },
  { file: 'WhatsApp Image 2026-12-27 at 17.42.51.jpeg' },
  { file: 'WhatsApp Image 2026-12-27 at 17.42.46.jpeg', tall: true },
  { file: 'WhatsApp Image 2026-12-27 at 17.42.50 (1).jpeg' },
  { file: 'WhatsApp Image 2026-12-27 at 17.42.52.jpeg', tall: true },
  { file: 'WhatsApp Image 2026-12-27 at 17.42.50 (2).jpeg' }
];
const places = [
  { file: 'ambattur-arial.jpg' },
  { file: 'photo-lake.jpg' }
];
// One photo of the MLA and Chief Minister, then one of the area, and so on. The area photos repeat when they run out.
export const slides = people.flatMap((p, k) => [p, places[k % places.length]]);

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

// smallCover: true if YouTube has no large thumbnail for the video.
// type: 'speech' (an interview) or 'event'. Set url to a real video link (YouTube, or a file in Supabase Storage) to make it playable.
// text is the description under the video (sample text for now). date is optional.
export const videos = [
  { id: 'mla-interview', image: '/assets/mla-balamurugan.jpg', type: 'speech', date: '2026-12-16', title: ['Exclusive interview with MLA G. Balamurugan', 'ச.ம.உ. ஜி. பாலமுருகன் சிறப்பு நேர்காணல்'], text: ['The MLA talks about his journey and welfare work in Ambattur. Interview by VJ Vasanth on YouTube.', 'தனது பயணம், அம்பத்தூரில் நடைபெறும் நலப்பணிகள் குறித்து ச.ம.உ. பேசுகிறார். நேர்காணல்: VJ Vasanth, YouTube.'], url: 'https://www.youtube.com/watch?v=DRmKQZcB1Go' },
  { id: 'school-childrens-day', type: 'event', date: '2026-11-17', title: ["School children's day function in Ambattur", 'அம்பத்தூரில் பள்ளிக் குழந்தைகள் தின விழா'], text: ["MLA G. Balamurugan takes part in a school children's day function in the constituency.", 'தொகுதியில் நடைபெற்ற பள்ளிக் குழந்தைகள் தின விழாவில் ச.ம.உ. ஜி. பாலமுருகன் பங்கேற்றார்.'], url: 'https://youtu.be/yAC4lQ2KPv0', smallCover: true },
  { id: 'blood-donation-mogappair', type: 'event', date: '2026-12-11', title: ['Blood donation camp in Mogappair', 'முகப்பேரில் ரத்ததான முகாம்'], text: ['The MLA joins the Health Minister, Dr K.G. Arunraj, at the 18th annual HDFC Bank blood donation camp.', 'HDFC வங்கியின் 18-வது ஆண்டு ரத்ததான முகாமில் சுகாதாரத் துறை அமைச்சர் டாக்டர் கே.ஜி. அருண்ராஜ் அவர்களுடன் ச.ம.உ. பங்கேற்றார்.'], url: 'https://youtu.be/9YN7tVfwd2A', smallCover: true },
  { id: 'dawn-of-ambattur', type: 'event', date: '2026-03-29', title: ['The dawn of Ambattur: G. Balamurugan', 'அம்பத்தூரின் விடியல்: ஜி. பாலமுருகன்'], text: ['A campaign video from the 2026 Assembly election.', '2026 சட்டமன்றத் தேர்தல் பரப்புரைக் காணொளி.'], url: 'https://youtu.be/nFA-bd806d4' },
  { id: 'loyola-mani-speech', type: 'event', date: '2025-06-23', title: ['Speech by Loyola Mani', 'லயோலா மணி உரை'], text: ['TVK\'s Loyola Mani speaks at an event with G. Balamurugan, Chennai East District Secretary at the time.', 'அப்போதைய சென்னை கிழக்கு மாவட்டச் செயலாளர் ஜி. பாலமுருகனுடன் நடந்த நிகழ்வில் த.வெ.க.வின் லயோலா மணி உரை.'], url: 'https://youtu.be/HrfrHeQz_R0', smallCover: true }
];

// Sample cards that have no video yet, so they are not shown. Add a url and move a line into `videos` above to bring it back.
export const pausedVideos = [
  { id: 'civic-services', image: '/assets/mla-balamurugan.jpg', type: 'speech', title: ['Civic services and future plans', 'குடிமைச் சேவைகளும் எதிர்காலத் திட்டங்களும்'], text: ['The MLA speaks about civic services and what is planned next.', 'குடிமைச் சேவைகள், அடுத்தகட்டத் திட்டங்கள் குறித்து ச.ம.உ. உரை.'], url: '' },
  { id: 'cleanliness-drive', image: '/assets/photo-lake.jpg', type: 'event', title: ['Ambattur mega cleanliness drive', 'அம்பத்தூர் மாபெரும் தூய்மைப் பணி'], text: ['Volunteers and residents clean up public places in Ambattur.', 'அம்பத்தூரின் பொது இடங்களைத் தூய்மைப்படுத்தும் தன்னார்வலர்களும் மக்களும்.'], url: '' },
  { id: 'road-upgrade', image: '/assets/photo-relay.jpg', type: 'event', title: ['Road upgrade works', 'சாலை மேம்பாட்டுப் பணிகள்'], text: ['A look at road upgrade works in the constituency.', 'தொகுதியில் நடைபெறும் சாலை மேம்பாட்டுப் பணிகள்.'], url: '' },
  { id: 'health-camp-video', image: '/assets/photo-health.jpg', type: 'event', title: ['Free health camp for residents', 'இலவச மருத்துவ முகாம்'], text: ['Free check-ups for residents at the health camp.', 'மருத்துவ முகாமில் மக்களுக்கு இலவசப் பரிசோதனை.'], url: '' }
];

export const kinds = { speech: ['Interview', 'நேர்காணல்'], event: ['Event', 'நிகழ்வு'] };

// The ongoing initiatives, in display order. `aim` and `progress` are placeholders until the MLA's office supplies the real text.
// `photos` slide inside the card, first one first. Add as many as you like; with only one, the arrows are hidden.
const soon = ['Work is under way. Detailed progress will be added here by the MLA\'s office.', 'பணிகள் நடைபெற்று வருகின்றன. விரிவான முன்னேற்றத் தகவல்களை ச.ம.உ. அலுவலகம் இங்கே சேர்க்கும்.'];
export const initiatives = [
  { id: 'free-food', image: '/assets/food-distribution-1.jpg', title: ['Free food distribution', 'இலவச உணவு விநியோகம்'], aim: ['To make sure nobody in the constituency goes hungry.', 'தொகுதியில் யாரும் பசியோடு இருக்கக் கூடாது என்பதை உறுதி செய்வது.'], progress: soon, photos: ['/assets/food-distribution-1.jpg', '/assets/food-distribution-2.jpg', '/assets/food-distribution-3.jpg', '/assets/food-distribution-4.jpg', '/assets/food-distribution-5.jpg', '/assets/food-distribution-6.jpg', '/assets/food-distribution-7.jpg'] },
  { id: 'free-tuition', image: '/assets/tuition-centre-1.jpg', title: ['Free education tuition centres', 'இலவசக் கல்வித் தனிப்பயிற்சி மையங்கள்'], aim: ['To offer free evening classes and study material for school students.', 'பள்ளி மாணவர்களுக்கு இலவச மாலை நேர வகுப்புகளையும் பாடக் கையேடுகளையும் வழங்குவது.'], progress: soon, photos: ['/assets/tuition-centre-1.jpg', '/assets/tuition-centre-2.jpg', '/assets/tuition-centre-3.jpg', '/assets/tuition-centre-4.jpg', '/assets/tuition-centre-5.jpg', '/assets/tuition-centre-6.jpg'] },
  { id: 'weekend-bread-milk-egg', image: '/assets/bread-milk-egg-1.jpg', title: ['Weekend bread, milk and egg scheme', 'வார இறுதி ரொட்டி, பால், முட்டை திட்டம்'], aim: ['To give out bread, milk and eggs every weekend.', 'ஒவ்வொரு வார இறுதியிலும் ரொட்டி, பால், முட்டை வழங்குவது.'], progress: soon, photos: ['/assets/bread-milk-egg-1.jpg', '/assets/bread-milk-egg-2.jpg', '/assets/bread-milk-egg-3.jpg', '/assets/bread-milk-egg-4.jpg'] },
  { id: 'blood-donation', image: '/assets/photo-blood.jpg', title: ['Blood donation camp', 'இரத்த தான முகாம்'], aim: ['To keep a steady supply of donated blood available for patients in and around Ambattur.', 'அம்பத்தூர் மற்றும் அதன் சுற்றுப்பகுதி நோயாளிகளுக்குத் தேவையான இரத்தம் தொடர்ந்து கிடைக்கச் செய்வது.'], progress: soon, photos: ['/assets/photo-blood.jpg'] },
  { id: 'medical-camp', image: '/assets/medical-camp-1.jpg', title: ['Medical camp', 'மருத்துவ முகாம்'], aim: ['To bring free check-ups, screening and health awareness close to residents.', 'இலவசப் பரிசோதனை, நோய்த் தடுப்புப் பரிசோதனை, சுகாதார விழிப்புணர்வை மக்களுக்கு அருகில் கொண்டு செல்வது.'], progress: soon, photos: ['/assets/medical-camp-1.jpg', '/assets/medical-camp-2.jpg', '/assets/medical-camp-3.jpg', '/assets/medical-camp-4.jpg', '/assets/medical-camp-5.jpg', '/assets/medical-camp-6.jpg', '/assets/medical-camp-7.jpg', '/assets/medical-camp-8.jpg'] }
];

// Not shown on the site. Move a line into `initiatives` above to bring it back.
export const pausedInitiatives = [
  { id: 'roads-connectivity', image: '/assets/photo-relay.jpg', title: ['Better roads and connectivity', 'சிறந்த சாலைகள், இணைப்பு'], aim: ['To relay damaged roads, improve junctions and make it easier to travel within and beyond the constituency.', 'சேதமடைந்த சாலைகளைப் புதுப்பித்து, சந்திப்புகளை மேம்படுத்தி, தொகுதிக்குள்ளும் வெளியிலும் பயணத்தை எளிதாக்குவது.'], progress: soon, photos: ['/assets/photo-relay.jpg', '/assets/photo-road.jpg', '/assets/photo-junction.jpg'] },
  { id: 'water-utilities', image: '/assets/photo-glass.jpg', title: ['Water supply and utilities', 'குடிநீர், பயன்பாடுகள்'], aim: ['To give every household reliable drinking water, street lighting and other basic services.', 'ஒவ்வொரு வீட்டிற்கும் நம்பகமான குடிநீர், தெரு விளக்கு உள்ளிட்ட அடிப்படை வசதிகளை வழங்குவது.'], progress: soon, photos: ['/assets/photo-glass.jpg', '/assets/photo-water.jpg', '/assets/photo-light.jpg'] },
  { id: 'education-support', image: '/assets/photo-classroom.jpg', title: ['Education support', 'கல்வி உதவி'], aim: ['To help students of the constituency continue and complete their schooling.', 'தொகுதி மாணவர்கள் தங்கள் பள்ளிக் கல்வியைத் தொடரவும் முடிக்கவும் உதவுவது.'], progress: soon, photos: ['/assets/photo-classroom.jpg'] }
];

// Upcoming initiatives ("Digital Ambattur"), shown below the ongoing ones. `photos` works the same way; `focus` is the part of a tall photo to keep in view.
export const upcoming = [
  { id: 'ai-training', register: '/training-registration', photos: ['/assets/ai-training.jpg'], focus: '50% 71%', title: ['AI Training & Career Guidance', 'செயற்கை நுண்ணறிவுப் பயிற்சி, தொழில் வழிகாட்டல்'], value: ['Industry exposure and clearer career decisions', 'தொழில்துறை அனுபவமும் தெளிவான தொழில் முடிவுகளும்'] },
  { id: 'facial-recognition', photos: ['/assets/facial recognition.jpg'], focus: '50% 70%', title: ['Facial Recognition & Public Safety', 'முக அடையாளம் காணுதல், பொதுப் பாதுகாப்பு'], value: ['Faster footage review and better investigation support', 'விரைவான பதிவுக்காட்சி ஆய்வு, சிறந்த விசாரணை உதவி'] },
  { id: 'drone-response', photos: ['/assets/automatic drone responses.jpg'], title: ['Automatic Drone Response', 'தானியங்கி ட்ரோன் எதிர்வினை'], value: ['Clearer information and better coordination', 'தெளிவான தகவலும் சிறந்த ஒருங்கிணைப்பும்'] },
  { id: 'public-safety-monitoring', photos: ['/assets/public safety.jpg'], focus: '50% 40%', title: ['Digital Public-Safety Monitoring', 'டிஜிட்டல் பொதுப் பாதுகாப்புக் கண்காணிப்பு'], value: ['Less panic and accurate information for everyone', 'பதற்றம் குறைவு, அனைவருக்கும் துல்லியமான தகவல்'] },
  { id: 'ai-learning', photos: ['/assets/web-ai-learning.jpg'], title: ['AI Learning for School Students', 'பள்ளி மாணவர்களுக்கான செயற்கை நுண்ணறிவுக் கற்றல்'], value: ['More learning support and future career awareness', 'கூடுதல் கற்றல் உதவியும் எதிர்காலத் தொழில் விழிப்புணர்வும்'] },
  { id: 'women-safety', photos: ['/assets/women safety.jpg'], title: ['Women Safety App & Complaint Counters', 'பெண்கள் பாதுகாப்புச் செயலி, புகார் மையங்கள்'], value: ['Help that is easier to reach, handled discreetly', 'எளிதில் அணுகக்கூடிய, ரகசியமாகக் கையாளப்படும் உதவி'] }
];
