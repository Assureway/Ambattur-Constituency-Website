// Everything on the Contact page, and the office details in the footer. Every text is [English, Tamil].
// Numbers were checked on 30 December 2026; `from` is where each one was found.

// The address was confirmed on 30 December 2026 and the phone on 31 December 2026. The email is from the public MLA lists tnmla.in and
// tamilnadudata.org, not from the office itself. Once the office has confirmed it, set emailConfirmed to true: "(to be confirmed)" then goes away.
export const office = {
  emailConfirmed: false,
  address: [
    'Villivakkam Panchayat Union Office, 4, Chennai - Thiruvallur High Road, Dobhi Colony, Kamarajapuram, Ambattur, Chennai, Tamil Nadu 600053',
    'வில்லிவாக்கம் ஊராட்சி ஒன்றிய அலுவலகம், 4, சென்னை - திருவள்ளூர் நெடுஞ்சாலை, டோபி காலனி, காமராஜபுரம், அம்பத்தூர், சென்னை, தமிழ்நாடு 600053'
  ],
  phone: '90030 40304',
  email: 'mlaambattur@tn.gov.in',
  hours: ['Monday to Friday, 10 am to 5.30 pm', 'திங்கள் – வெள்ளி, காலை 10 – மாலை 5.30']
};

export const helplines = [
  {
    title: ['Emergency', 'அவசர உதவி'], urgent: true,
    items: [
      { name: ['All emergencies', 'அனைத்து அவசர உதவி'], phone: '112' },
      { name: ['Ambulance', 'ஆம்புலன்ஸ்'], phone: '108', from: 'chennai.nic.in' },
      { name: ['Police', 'காவல்துறை'], phone: '100' },
      { name: ['Fire and rescue', 'தீயணைப்பு, மீட்பு'], phone: '101' },
      { name: ['Women helpline', 'பெண்கள் உதவி எண்'], phone: '181', from: 'chennai.nic.in' },
      { name: ['Child helpline', 'குழந்தைகள் உதவி எண்'], phone: '1098', from: 'chennai.nic.in' },
      { name: ['Disaster helpline', 'பேரிடர் உதவி எண்'], phone: '1077', from: 'chennai.nic.in' }
    ]
  },
  {
    title: ['Hospitals', 'மருத்துவமனைகள்'],
    items: [
      { name: ['Sir Ivan Stedeford Hospital', 'சர் ஐவன் ஸ்டெட்ஃபோர்ட் மருத்துவமனை'], note: ['Emergency. CTH Road, Ambattur', 'அவசரப் பிரிவு. சி.டி.எச். சாலை, அம்பத்தூர்'], phone: '78456 71944', from: 'stedefordhospital.org' },
      { name: ['Ambattur Rotary Hospital', 'அம்பத்தூர் ரோட்டரி மருத்துவமனை'], note: ['24 hours. First Main Road, Industrial Estate', '24 மணி நேரம். முதல் பிரதான சாலை, தொழிற்பேட்டை'], phone: '94458 41289', from: 'ambatturrotaryhospital.com' },
      { name: ['Apollo Hospital, Vanagaram', 'அப்போலோ மருத்துவமனை, வானகரம்'], note: ['Apollo emergency line. Vanagaram–Ambattur Road', 'அப்போலோ அவசர எண். வானகரம்–அம்பத்தூர் சாலை'], phone: '1066', from: 'apollohospitals.com' },
      { name: ['Government Kilpauk Hospital', 'அரசு கீழ்ப்பாக்கம் மருத்துவமனை'], note: ['Government hospital. Kilpauk', 'அரசு மருத்துவமனை. கீழ்ப்பாக்கம்'], phone: '044 2836 4951', from: 'chennai.nic.in' }
    ]
  },
  {
    title: ['Public services', 'பொதுச் சேவைகள்'],
    items: [
      { name: ['Chennai Corporation (GCC)', 'சென்னை மாநகராட்சி'], note: ['Roads, garbage, drains', 'சாலை, குப்பை, வடிகால்'], phone: '1913', from: 'chennaicorporation.gov.in' },
      { name: ['Power failure: Minnagam', 'மின்தடை: மின்னகம்'], note: ['Electricity board (TNPDCL), 24 hours', 'மின் பகிர்மானக் கழகம், 24 மணி நேரம்'], phone: '94987 94987', from: 'tnpdcl.org' },
      { name: ['Metro Water and sewage', 'குடிநீர், கழிவுநீர்'], note: ['Toll-free, 24 hours', 'கட்டணமில்லா எண், 24 மணி நேரம்'], phone: '1916', from: 'cmwssb.tn.gov.in' },
      { name: ['Chennai Metro Rail (CMRL)', 'சென்னை மெட்ரோ ரயில்'], note: ['24 hours', '24 மணி நேரம்'], phone: '1860 425 1515', from: 'chennaimetrorail.org' },
      { name: ['Drug tip line: MANAS', 'போதைப்பொருள் தகவல்: மானஸ்'], note: ['Toll-free. What you tell stays confidential', 'கட்டணமில்லா எண். தகவல் இரகசியமாக வைக்கப்படும்'], phone: '1933', from: 'ncbmanas.gov.in' }
    ]
  }
];

// SAMPLE NAMES AND NUMBERS, invented to show the layout. Replace each line with the real person,
// then set samplePeople to false: the notice goes away and the numbers can be tapped to call.
export const samplePeople = true;
export const people = [
  { ward: 79, name: ['K. Senthil', 'கே. செந்தில்'], phone: '00000 00079' },
  { ward: 80, name: ['R. Kavitha', 'ஆர். கவிதா'], phone: '00000 00080' },
  { ward: 81, name: ['M. Arun', 'எம். அருண்'], phone: '00000 00081' },
  { ward: 82, name: ['S. Meena', 'எஸ். மீனா'], phone: '00000 00082' },
  { ward: 83, name: ['P. Karthik', 'பி. கார்த்திக்'], phone: '00000 00083' },
  { ward: 84, name: ['V. Lakshmi', 'வி. லட்சுமி'], phone: '00000 00084' },
  { ward: 85, name: ['D. Prakash', 'டி. பிரகாஷ்'], phone: '00000 00085' },
  { ward: 86, name: ['A. Selvi', 'ஏ. செல்வி'], phone: '00000 00086' },
  { ward: 87, name: ['N. Ramesh', 'என். ரமேஷ்'], phone: '00000 00087' },
  { ward: 88, name: ['J. Divya', 'ஜே. திவ்யா'], phone: '00000 00088' },
  { ward: 89, name: ['T. Mohan', 'டி. மோகன்'], phone: '00000 00089' },
  { ward: 90, name: ['B. Revathi', 'பி. ரேவதி'], phone: '00000 00090' },
  { ward: 93, name: ['G. Vignesh', 'ஜி. விக்னேஷ்'], phone: '00000 00093' }
];

// '1860 425 1515' -> 'tel:18604251515'; ten-digit mobile numbers and Chennai numbers get the country code
export const tel = phone => { const n = phone.replace(/\D/g, ''); return 'tel:' + (/^[6-9]\d{9}$/.test(n) ? '+91' + n : /^044\d{8}$/.test(n) ? '+91' + n.slice(1) : n); };
