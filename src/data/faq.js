// Questions and answers on the FAQ page. Every text is [English, Tamil]. link: [address, text] shown under the answer.
// `id` is the last part of the web address, such as /faq#lost-ticket
export const faqs = [
  { id: 'raise', q: ['How do I raise a complaint?', 'புகார் அளிப்பது எப்படி?'],
    a: ['Open the Complaint page. You can type your complaint, speak it in Tamil or English, or send a photo of a letter. When you submit it you get a ticket ID.', '“புகார்” பக்கத்தைத் திறக்கவும். புகாரை எழுதலாம், தமிழிலோ ஆங்கிலத்திலோ பேசலாம், அல்லது கடிதத்தின் புகைப்படத்தை அனுப்பலாம். சமர்ப்பித்ததும் புகார் எண் வழங்கப்படும்.'],
    link: ['/complaint', ['Raise a complaint', 'புகார் அளிக்க']] },
  { id: 'track', q: ['How do I check the status of my complaint?', 'என் புகாரின் நிலையை அறிவது எப்படி?'],
    a: ['Open Track complaint, type your ticket ID and press Track. A ticket ID looks like AMB-RM-2026-7K4M9QX2.', '“புகார் நிலை” பகுதியைத் திறந்து, புகார் எண்ணை உள்ளிட்டு “கண்காணி” என்பதை அழுத்தவும். புகார் எண் AMB-RM-2026-7K4M9QX2 போல இருக்கும்.'],
    link: ['/complaint?tab=track', ['Track complaint', 'புகார் நிலை']] },
  { id: 'lost-ticket', q: ['I lost my ticket ID. How can I get it back?', 'புகார் எண்ணைத் தொலைத்துவிட்டேன். அதை மீண்டும் பெறுவது எப்படி?'],
    a: ['Open Track complaint on the same phone or computer, in the same browser, that you used to send the complaint. Your ticket IDs are listed there under My complaints. If they are not there, contact the MLA office with the name and mobile number you gave. The office can find your ticket ID.', 'புகார் அனுப்பிய அதே கைபேசி அல்லது கணினியில், அதே உலாவியில் “புகார் நிலை” பகுதியைத் திறக்கவும். “என் புகார்கள்” என்பதன் கீழ் உங்கள் புகார் எண்கள் இருக்கும். அங்கே இல்லையென்றால், புகாரில் கொடுத்த பெயர், கைபேசி எண்ணுடன் ச.ம.உ. அலுவலகத்தைத் தொடர்புகொள்ளவும். அலுவலகம் உங்கள் புகார் எண்ணைக் கண்டறிந்து தரும்.'],
    link: ['/complaint?tab=track', ['See my complaints', 'என் புகார்களைக் காண்க']] },
  { id: 'previous', q: ['Can I see the complaints I sent earlier?', 'முன்பு அனுப்பிய புகார்களைப் பார்க்க முடியுமா?'],
    a: ['Yes. Track complaint lists the complaints sent from this phone or computer. Choose one to see its details and status. Complaints sent from another device can be opened with their ticket ID. The list starts with complaints sent from January 2027.', 'முடியும். இந்தக் கைபேசி அல்லது கணினியிலிருந்து அனுப்பிய புகார்கள் “புகார் நிலை” பகுதியில் பட்டியலிடப்படும். விவரத்தையும் நிலையையும் காண ஒன்றைத் தேர்ந்தெடுக்கவும். வேறு சாதனத்திலிருந்து அனுப்பியவற்றை அவற்றின் புகார் எண் மூலம் பார்க்கலாம். ஜனவரி 2027 முதல் அனுப்பிய புகார்கள் மட்டுமே பட்டியலில் இருக்கும்.'],
    link: ['/complaint?tab=track', ['See my complaints', 'என் புகார்களைக் காண்க']] },
  { id: 'change-complaint', q: ['My mobile number has changed after I sent a complaint. What should I do?', 'புகார் அனுப்பிய பிறகு என் கைபேசி எண் மாறிவிட்டது. என்ன செய்வது?'],
    a: ['Contact the MLA office with your ticket ID, your old number and your new number. The office will update it. Complaints do not ask for an email address, so there is no email to change.', 'புகார் எண், பழைய கைபேசி எண், புதிய கைபேசி எண் ஆகியவற்றுடன் ச.ம.உ. அலுவலகத்தைத் தொடர்புகொள்ளவும். அலுவலகம் அதை மாற்றும். புகாரில் மின்னஞ்சல் கேட்கப்படுவதில்லை; எனவே அதை மாற்றத் தேவையில்லை.'],
    link: ['/contact', ['Contact the office', 'அலுவலகத்தைத் தொடர்புகொள்ள']] },
  { id: 'change-training', q: ['How do I change my mobile number or email after registering for a training programme?', 'பயிற்சிக்குப் பதிவு செய்த பிறகு கைபேசி எண்ணையோ மின்னஞ்சலையோ மாற்றுவது எப்படி?'],
    a: ['Contact the MLA office with your full name, the mobile number you registered with and the new details. Please do not register again.', 'முழுப் பெயர், பதிவு செய்த கைபேசி எண், புதிய விவரங்கள் ஆகியவற்றுடன் ச.ம.உ. அலுவலகத்தைத் தொடர்புகொள்ளவும். மீண்டும் பதிவு செய்ய வேண்டாம்.'],
    link: ['/contact', ['Contact the office', 'அலுவலகத்தைத் தொடர்புகொள்ள']] },
  { id: 'who-sees', q: ['Who can see my complaint?', 'என் புகாரை யார் பார்க்க முடியும்?'],
    a: ['The office sees everything you send. Anyone who has your ticket ID can see the complaint text, street, ward and status, but not your name, mobile number, address or files. Keep your ticket ID to yourself.', 'நீங்கள் அனுப்பும் அனைத்தையும் அலுவலகம் பார்க்கும். உங்கள் புகார் எண் தெரிந்தவர்கள் புகார் விவரம், தெரு, வார்டு, நிலை ஆகியவற்றை மட்டுமே பார்க்க முடியும்; பெயர், கைபேசி எண், முகவரி, கோப்புகள் தெரியாது. புகார் எண்ணைப் பிறருடன் பகிர வேண்டாம்.'],
    link: ['/privacy', ['Privacy', 'தனியுரிமை']] }
];
