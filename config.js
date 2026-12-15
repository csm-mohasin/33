/* ===== এই ফাইলটা ফোন থেকেই এডিট করা যায় — লেখা বদলে সেভ করলেই হবে ===== */
window.CHITHI = {
  fromName: 'CSM Mohasin Alam',
  toName: '',

  title: 'চিঠির যাত্রা',
  subtitle: 'একটা কাগজের বিমান, কিছু স্মৃতি,<br>আর একটা চিঠি।',
  startText: 'শুরু করি',

  // পাঁচটা chapter (জায়গা + স্মৃতি)
  chapters: [
    { title: 'প্রথম পার্ট',    text: '।' },
    { title: 'দ্বিতীয় পার্',   text: '♡' },
    { title: 'নদীর ধারে',     text: '।' },
    { title: 'সন্ধ্যার', text: '' },
    { title: 'তারার রাত',     text: '।' },
  ],

  // শেষের চিঠি (৪–৬ লাইন)
  letter: {
    greeting: ',',
    lines: [
      '',
    ],
    closing: 'ইতি,',
  },
  endLine: '।',
  replyText: 'উত্তর লিখো',
  replyPlaceholder: '',
  replyWhatsApp: '',   // চাইলে নম্বর দিতে পারো, যেমন: 8801XXXXXXXXX (না দিলে WhatsApp নিজেই চ্যাট বেছে নিতে বলবে)
};
