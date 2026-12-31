// Choices offered on the complaint page. Every text is [English, Tamil].

// Chennai Corporation wards in Ambattur Assembly constituency, from the Election Commission's
// polling station list for AC 8 (29 October 2024). Wards 91 and 92 are in the Ambattur zone but not in this constituency.
export const wards = [79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 93];

// code: the letters used in the ticket ID
export const grievances = [
  { id: 'road_maintenance', code: 'RM', name: ['Road Maintenance', 'சாலைப் பராமரிப்பு'], items: [['Pothole repair', 'சாலைப் பள்ளம் சீரமைப்பு'], ['Road flooding', 'சாலையில் வெள்ளம்'], ['Road resurfacing', 'சாலை மறுசீரமைப்பு'], ['Footpath repair', 'நடைபாதை பழுது'], ['Road marking', 'சாலைக் குறியீடுகள்']] },
  { id: 'garbage_collection', code: 'GC', name: ['Garbage Collection', 'குப்பை அகற்றுதல்'], items: [['Overflowing bin', 'நிரம்பி வழியும் குப்பைத் தொட்டி'], ['Illegal dumping', 'சட்டவிரோதமாகக் குப்பை கொட்டுதல்'], ['Missed pickup', 'குப்பை எடுக்கப்படவில்லை'], ['Bulk waste removal', 'பெருமளவு கழிவு அகற்றம்']] },
  { id: 'street_light', code: 'SL', name: ['Street Light Failure', 'தெருவிளக்குப் பழுது'], items: [['Street light not working', 'தெருவிளக்கு எரியவில்லை'], ['Broken pole / fixture', 'உடைந்த கம்பம் / விளக்கு'], ['New installation request', 'புதிய தெருவிளக்குக் கோரிக்கை']] },
  { id: 'rainwater', code: 'RW', name: ['Rainwater Stagnation', 'மழைநீர் தேக்கம்'], items: [['Severe waterlogging', 'கடுமையான நீர்த்தேக்கம்'], ['Blocked drain', 'வடிகால் அடைப்பு'], ['Manhole overflow', 'பாதாளச் சாக்கடை வழிதல்'], ['Flooding', 'வெள்ளம்'], ['Drain cleaning', 'வடிகால் சுத்தம் செய்தல்']] },
  { id: 'metro_water', code: 'MW', name: ['Metro Water', 'சென்னைக் குடிநீர் வாரியம்'], items: [['Manhole', 'பாதாளச் சாக்கடை மூடி'], ['Drain cleaning', 'கழிவுநீர்க் குழாய் சுத்தம்'], ['Blocked drain', 'கழிவுநீர் அடைப்பு']] },
  { id: 'road_safety', code: 'RS', name: ['Road Safety', 'சாலைப் பாதுகாப்பு'], items: [['Accident-prone spot', 'விபத்து நிகழும் இடம்'], ['Missing signage', 'அறிவிப்புப் பலகை இல்லை'], ['Speed breaker needed', 'வேகத்தடை தேவை'], ['Traffic signal issue', 'போக்குவரத்து சிக்னல் பிரச்சினை'], ['Road divider damage', 'சாலைத் தடுப்புச் சேதம்']] },
  { id: 'education', code: 'ED', name: ['Educational Facility', 'கல்வி வசதி'], items: [['School building damage', 'பள்ளிக் கட்டடச் சேதம்'], ['Teacher shortage', 'ஆசிரியர் பற்றாக்குறை'], ['Mid-day meal issue', 'மதிய உணவுப் பிரச்சினை'], ['Toilet facility', 'கழிப்பறை வசதி'], ['Library / resources', 'நூலகம் / கற்றல் வளங்கள்']] },
  { id: 'power_outage', code: 'EB', name: ['Power Outage', 'மின்தடை'], items: [['Transformer fault', 'மின்மாற்றிப் பழுது'], ['Unscheduled power cut', 'அறிவிக்கப்படாத மின்வெட்டு'], ['Voltage fluctuation', 'மின்னழுத்த ஏற்ற இறக்கம்'], ['Scheduled power cut', 'அறிவிக்கப்பட்ட மின்வெட்டு'], ['Billing / meter issue', 'மின்கட்டணம் / மீட்டர் பிரச்சினை']] },
  { id: 'health_sanitation', code: 'HS', name: ['Health and Sanitation', 'சுகாதாரம்'], items: [['Hospital service issue', 'மருத்துவமனைச் சேவைப் பிரச்சினை'], ['Ambulance delay', 'ஆம்புலன்ஸ் தாமதம்'], ['PHC staffing', 'ஆரம்ப சுகாதார நிலையப் பணியாளர்கள்'], ['Sanitation / sewage', 'துப்புரவு / கழிவுநீர்'], ['Medical camp request', 'மருத்துவ முகாம் கோரிக்கை']] },
  { id: 'fire_safety', code: 'FS', name: ['Fire Safety', 'தீ பாதுகாப்பு'], items: [['Active fire hazard', 'தீ விபத்து அபாயம்'], ['Fire hydrant issue', 'தீயணைப்பு நீர்க்குழாய் பிரச்சினை'], ['Fire station complaint', 'தீயணைப்பு நிலையம் பற்றிய புகார்'], ['Safety inspection request', 'பாதுகாப்பு ஆய்வுக் கோரிக்கை']] },
  { id: 'mosquito', code: 'MN', name: ['Mosquito Nuisance', 'கொசுத் தொல்லை'], items: [['Dengue / disease outbreak', 'டெங்கு / நோய்ப் பரவல்'], ['Stagnant water / breeding', 'தேங்கிய நீர் / கொசு உற்பத்தி'], ['Fogging request', 'கொசு மருந்துப் புகை கோரிக்கை'], ['Larvicide request', 'கொசுப்புழு மருந்துக் கோரிக்கை']] },
  { id: 'other', code: 'OT', name: ['Other Grievances', 'பிற குறைகள்'], items: [] }
];

// Words in a letter that point to a type of grievance, in small letters. Used to suggest the type, never to decide it
export const grievanceWords = {
  road_maintenance: ['pothole', 'road repair', 'damaged road', 'bad road', 'road condition', 'footpath', 'சாலை சீரமை', 'சாலை பழுது', 'சாலைப் பள்ள', 'குண்டும் குழியும்', 'நடைபாதை'],
  garbage_collection: ['garbage', 'waste', 'dustbin', 'rubbish', 'குப்பை'],
  street_light: ['street light', 'streetlight', 'street lamp', 'தெருவிளக்கு', 'தெரு விளக்கு', 'மின்விளக்கு'],
  rainwater: ['rainwater', 'rain water', 'waterlogging', 'water logging', 'stagnation', 'storm water', 'மழைநீர்', 'மழை நீர்'],
  metro_water: ['drinking water', 'metro water', 'water supply', 'sewage', 'sewer', 'குடிநீர்', 'கழிவுநீர்', 'சாக்கடை'],
  road_safety: ['speed breaker', 'accident', 'traffic signal', 'வேகத்தடை', 'விபத்து', 'சிக்னல்'],
  education: ['school', 'scholarship', 'college', 'teacher', 'பள்ளி', 'கல்வி உதவி', 'கல்லூரி', 'ஆசிரியர்'],
  power_outage: ['power cut', 'power failure', 'transformer', 'voltage', 'electricity', 'மின்தடை', 'மின்வெட்டு', 'மின்மாற்றி', 'மின்சார'],
  health_sanitation: ['hospital', 'ambulance', 'health centre', 'toilet', 'மருத்துவமனை', 'ஆம்புலன்ஸ்', 'சுகாதார', 'கழிப்பறை'],
  fire_safety: ['fire hazard', 'fire station', 'fire safety', 'தீயணைப்பு', 'தீ விபத்து'],
  mosquito: ['mosquito', 'dengue', 'fogging', 'கொசு', 'டெங்கு']
};

export const statuses = [
  ['received', ['Complaint Received', 'புகார் பெறப்பட்டது']],
  ['assigned', ['Assigned to Officer', 'அலுவலரிடம் ஒப்படைக்கப்பட்டது']],
  ['in_progress', ['Work in Progress', 'பணி நடைபெறுகிறது']],
  ['resolved', ['Resolved', 'தீர்க்கப்பட்டது']]
];
