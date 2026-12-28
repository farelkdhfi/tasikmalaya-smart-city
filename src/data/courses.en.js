const q = (ask, options, answer, why) => ({ ask, options, answer, why })

export const COURSES_EN = [
  {
    id: 'warga', title: 'Being a digital citizen', desc: 'Manners, digital footprints and checking the news.',
    lessons: [
      { title: 'Digital footprints', body: [
        'Every post, comment and search leaves a trace. You create some of it yourself, such as photos and status updates. Some is recorded automatically, such as your location and browsing history.',
        'These traces are hard to erase because others can keep screenshots. Before you post, imagine a teacher, a future boss or your family reading it five years from now.',
        'Try searching for your own name. If you find old accounts you no longer use, close them.',
      ] },
      { title: 'Checking the news', body: [
        'False news usually stirs up anger or fear, asks you to spread it quickly and gives no clear source.',
        'Check three things: who published it first, when it was published, and whether other outlets report the same thing. You can check photos with an image search.',
        'If in doubt, do not forward it. You can look the claim up on fact-checking sites such as cekfakta.com or turnbackhoax.id.',
      ] },
      { title: 'Arguing well', body: [
        'Respond to the point, not the person. Read your message again before sending it, especially when you are annoyed.',
        'Do not share other people\'s personal data, such as addresses, phone numbers or photos without permission. It hurts them and can break the law.',
        'If you are bullied, keep the evidence, block the account and report it to the platform. Tell someone you trust.',
      ] },
    ],
    quiz: [
      q('A message in the family group says "share before it gets deleted". What do you do first?', ['Forward it with a note saying "not verified"', 'Look for the original source and other coverage', 'Ask the other members of the group'], 1, 'Finding the original source breaks the chain. Forwarding it with a note still spreads it.'),
      q('Why can a deleted post still hurt you?', ['Someone may already have saved a copy', 'The platform always shows it again', 'Deleting takes a full year'], 0, 'Screenshots and copies are out of your control.'),
      q('Which of these is someone else\'s personal data?', ['A friend\'s home address', 'The name of a provincial capital', 'A public train timetable'], 0, 'A home address can be used to find or bother someone.'),
    ],
  },
  {
    id: 'aman', title: 'Keeping accounts safe from scams', desc: 'Passwords, two-step verification and common tricks.',
    lessons: [
      { title: 'Strong passwords', body: [
        'Length matters more than complexity. Four random words together are stronger and easier to remember than one word with numbers at the end.',
        'Use a different password for every account. If one site leaks, scammers will try the same password on your email and mobile banking.',
        'To avoid memorising them all, use the password manager built into your phone or browser.',
      ] },
      { title: 'Two-step verification', body: [
        'With two-step verification, a thief who knows your password still cannot get in without the second code.',
        'Turn it on for your main email first, because email is used to reset every other account. Then do WhatsApp, social media and mobile banking.',
        'Never give an OTP code to anyone, including people who say they are bank staff or couriers.',
      ] },
      { title: 'Common tricks', body: [
        'Wedding invitations, parcel receipts or traffic tickets sent as APK files. These are apps that can read your SMS and OTP codes.',
        'Links that look official but use a different domain. Read a domain from the right: in bank.co.id.promo-hadiah.xyz, the real domain is promo-hadiah.xyz.',
        'If you have already fallen for it, call the bank on the number on your card, change your passwords from another device and keep the evidence for a police report.',
      ] },
    ],
    quiz: [
      q('Which account should you secure first?', ['Your main email', 'Your game account', 'Your shopping account'], 0, 'Email is used to reset the password of almost every other account.'),
      q('A courier sends "See parcel photo.apk" on WhatsApp. What do you do?', ['Open the file because you are expecting a parcel', 'Leave the file alone and check the tracking number in the official app', 'Forward it to your family'], 1, 'An APK file is an app, not a photo. You can check a tracking number on the official site or app.'),
      q('What is the real domain of bank.co.id.hadiah-akhir.xyz?', ['bank.co.id', 'co.id', 'hadiah-akhir.xyz'], 2, 'Domains are read from the right. The owner can put anything on the left.'),
      q('Bank staff call and ask for your OTP code. What does that mean?', ['It is a scam', 'It is normal procedure', 'It depends on the phone number'], 0, 'Banks never ask for an OTP, and caller numbers can be faked.'),
    ],
  },
  {
    id: 'usaha', title: 'Taking a small business online', desc: 'Product photos, prices and serving customers by phone.',
    lessons: [
      { title: 'Photos and descriptions', body: [
        'Take photos near a window in the morning or late afternoon. Use a plain background and shoot the front, the side and a close-up of the material.',
        'Write down what buyers ask about: size, material, weight, available colours and how long it takes to make. For crafts such as payung geulis, embroidery or mendong weaving, also say who made them.',
        'Do not use another shop\'s photos. Buyers are disappointed when the item looks different, and the owner of the photo can take legal action.',
      ] },
      { title: 'Working out a price', body: [
        'Add up materials, labour, packaging and a share of fixed costs such as electricity. The result is your cost per item.',
        'Add your profit, then the marketplace fee. For example: your cost is Rp40,000 and you want Rp15,000 profit. If the fee is 10 percent, the price is Rp55,000 divided by 0.9, or about Rp61,000.',
        'Record all income and spending, and keep business money separate from household money.',
      ] },
      { title: 'Serving customers', body: [
        'Use WhatsApp Business to set up a catalogue, opening hours and automatic replies.',
        'Make sure the money has arrived by checking your own balance. Do not trust a screenshot of a transfer.',
        'Pack safely and photograph the parcel before you send it. If there is a complaint, ask for a photo and offer a clear solution.',
      ] },
    ],
    quiz: [
      q('Your cost is Rp90,000, you want Rp18,000 profit and the marketplace fee is 10 percent. What is the price?', ['Rp108,000', 'Rp118,800', 'Rp120,000'], 2, 'Rp108,000 divided by 0.9 is Rp120,000. Ten percent of Rp120,000 is Rp12,000, so you receive exactly Rp108,000.'),
      q('A buyer sends a screenshot of a transfer. What is the next step?', ['Send the item', 'Check your own balance or bank statement', 'Ask for a second screenshot'], 1, 'Screenshots are easy to fake. Your bank statement is not.'),
      q('What does a product description need most?', ['Size, material and production time', 'The words "cheapest" and "best"', 'Lots of emoji'], 0, 'Buyers decide based on what they cannot touch themselves.'),
    ],
  },
  {
    id: 'layanan', title: 'Documents without the back and forth', desc: 'Civil documents and reporting problems well.',
    lessons: [
      { title: 'Civil documents', body: [
        'You get an electronic ID card (KTP) at age 17, or when you marry, with a copy of your family card. Civil documents are free of charge.',
        'If your ID card is lost, ask for a loss statement at a police station, then take it with a copy of your family card to the civil registry (Disdukcapil).',
        'Before you go, ask Disdukcapil Tasikmalaya for the latest requirements and opening hours, because the rules can change.',
      ] },
      { title: 'Reports that get results', body: [
        'A good report says what, where, since when and with what effect. Include a photo and the location.',
        'Write facts, not accusations. "The street light in front of the school has been out since Monday and two motorbikes have crashed" is more useful than "The government does not care".',
        'Keep the date of the report and the name of the officer who took it so you can follow up.',
      ] },
      { title: 'When to call 112', body: [
        'Call 112 for anything that threatens life or property right now: a fire, an accident, a crime in progress or a disaster. The service is free and open 24 hours.',
        'Give the location first, then what happened, then how many people are hurt. Do not hang up until the operator tells you to.',
        'For potholes or piles of rubbish, use the normal reporting channels so the emergency line stays free. Prank calls can delay help for someone else.',
      ] },
    ],
    quiz: [
      q('When you call 112, what do you say first?', ['Your full name', 'Where it happened', 'The whole story from the start'], 1, 'If the call drops, the officers still know where to go.'),
      q('Which of these should you report to 112?', ['A neighbour\'s house on fire', 'A pothole that has been there since last month', 'A change in rubbish pick-up times'], 0, '112 is for situations that need help right now.'),
      q('Your ID card is lost. Which document do you get first?', ['A loss statement from the police', 'A new birth certificate', 'A proof of residence'], 0, 'You need the loss statement to have a replacement ID card printed.'),
    ],
  },
]
