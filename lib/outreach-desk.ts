export const channels = {
  email: ["Email", "Write a subject line and a short personal email."],
  call: ["Phone call", "Give a spoken opener, one discovery question and a close."],
  voicemail: ["Voicemail", "Write a voicemail that takes under 25 seconds to speak."],
  sms: ["SMS", "Write one brief, conversational text message."],
  linkedin: ["LinkedIn", "Write a short professional direct message."],
  instagram: ["Instagram", "Write a conversational direct message without hashtags."],
  facebook: ["Facebook Messenger", "Write a short one-to-one Messenger message."],
  whatsapp: ["WhatsApp", "Write a short conversational message for an existing WhatsApp conversation."],
  video: ["Personal video", "Write a 45-second personal video outline and a short accompanying note."],
  referral: ["Referral introduction", "Draft a forwardable introduction request. Never imply an introduction already happened."],
  partner: ["Partner outreach", "Draft a concise note exploring a specific mutually relevant collaboration."],
  event: ["Event follow-up", "Draft an event follow-up. Only mention a meeting or event if the records or user supply it."],
  letter: ["Direct mail", "Write a short personal business letter suitable for printing."],
} as const;
export type Channel = keyof typeof channels;
export const goals = ["Start a conversation", "Follow up", "Book a discovery call", "Move a proposal forward", "Check in with a client", "Request an introduction"] as const;

export const outcomes = {
  completed: "Outreach completed", reply_received: "Reply received", no_answer: "No answer",
  callback_requested: "Callback requested", meeting_booked: "Meeting booked", do_not_contact: "Opted out",
} as const;
