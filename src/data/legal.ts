// Legal and policy pages: Terms, Privacy, Refunds, Shipping. Written 2026-12-22.
// Business name, grievance officer, the 48-hour damage window, the 7 to 21 working
// day refund time and the coupon rule come from the old site's terms PDF
// (rahulmalkan.com/wp-content/uploads/2020/10/terms-of-service.pdf). Validity, views,
// delivery modes, GST and CFA attempt windows come from catalog.ts. Everything else
// is a conservative default the owner still has to confirm.
//
// Inline markup inside any string: [label](href) for a link, **text** for bold.
// Never use em or en dashes in this file.

import { CONTACT, RM_ATOM } from './catalog';

export type LegalSlug = 'terms' | 'privacy' | 'refunds' | 'shipping';

export type Block =
  | string
  | { ul: string[] }
  | { rows: [string, string][] }
  | { note: string };

export type LegalSection = { id: string; title: string; body: Block[] };

export type LegalDoc = { slug: LegalSlug; title: string; label: string; intro: string; sections: LegalSection[] };

export const LEGAL_UPDATED = '22 December 2026';

export const BUSINESS = {
  name: 'SnehVishal Edunext Private Limited',
  brand: 'Prof. Rahul Malkan',
  site: 'rahulmalkan.com',
};

export const GRIEVANCE = {
  name: 'Ms. Nisha',
  role: 'Grievance Officer',
};

/** The four policies, in footer order. */
export const LEGAL_PAGES: { slug: LegalSlug; title: string; label: string }[] = [
  { slug: 'terms', title: 'Terms and Conditions', label: 'Terms' },
  { slug: 'privacy', title: 'Privacy Policy', label: 'Privacy' },
  { slug: 'refunds', title: 'Cancellation and Refund Policy', label: 'Refunds' },
  { slug: 'shipping', title: 'Shipping and Delivery Policy', label: 'Shipping' },
];

const mail = `[${CONTACT.email}](mailto:${CONTACT.email})`;
const phone = `[${CONTACT.phone}](${CONTACT.tel})`;
const wa = `[WhatsApp](${CONTACT.whatsapp})`;
const atom = `[RM Atom](${RM_ATOM})`;

const TERMS: LegalDoc = {
  slug: 'terms',
  title: 'Terms and Conditions',
  label: 'Terms',
  intro: `These terms apply when you visit ${BUSINESS.site} or buy a course, live batch or book from us. Please read them before you pay. By placing an order you agree to them.`,
  sections: [
    {
      id: 'who-we-are',
      title: 'Who we are',
      body: [
        `This website is run by **${BUSINESS.name}** ("we", "us", "our"), which offers the courses and books of ${BUSINESS.brand}. "You" means the person visiting the site or buying from it.`,
        `Our office and classroom: ${CONTACT.address}.`,
        `You can reach us on ${phone}, on ${wa}, or at ${mail}.`,
      ],
    },
    {
      id: 'what-we-sell',
      title: 'What we sell',
      body: [
        'Every product page states what is included, the price, and the validity. The main types are:',
        {
          ul: [
            '**Recorded video courses** for CA Final, CA Inter and CA Foundation, delivered on Google Drive, with PDF notes or printed notes. You pick the mode at checkout.',
            '**CFA® Level I recorded lectures**, sold for one exam window: February, May, August or November 2027.',
            '**Live batches**, taught face to face in our Kandivali classroom and live online at the same time.',
            '**Printed books**, such as pocket books and compilers.',
            '**Free material**, such as PDFs and revision videos, for personal study.',
          ],
        },
        `Some CFA® and NISM products are sold on ${atom}, our separate study platform. Those purchases are governed by the terms on rmatom.com, not by these terms.`,
      ],
    },
    {
      id: 'orders',
      title: 'Placing an order',
      body: [
        'You sign in to the site with your email address before you pay. Give your correct name and phone number and, for anything we ship, a full postal address with PIN code. We share Google Drive access with the Google account you name at checkout, or with your sign-in email if you leave it as it is, so it must be one you can sign in to.',
        'Your orders, course access links and PDF copies, and the delivery status of anything we ship are shown under My courses when you are signed in. We also send them to your email.',
        'If you are under 18, a parent or guardian must place the order or agree to it.',
        'An order is confirmed only when your payment succeeds and you receive our confirmation by email or WhatsApp. We may cancel an order and refund it in full if a product is unavailable, if the price was shown wrongly, or if we suspect fraud.',
      ],
    },
    {
      id: 'prices',
      title: 'Prices, GST and payment',
      body: [
        {
          ul: [
            'Prices are in Indian Rupees.',
            'Prices shown on the site do not include GST. GST at 18% is added at checkout, and the total you pay is shown before you pay.',
            'Any shipping charge is shown at checkout before you pay.',
            'Payments are processed by Razorpay. You can pay by UPI, debit or credit card, net banking or wallet, as Razorpay offers. We never see or store your card or bank details.',
            'We send a GST invoice to your email address.',
            'Prices and offers can change at any time. The price you pay is the one shown when you placed the order.',
          ],
        },
      ],
    },
    {
      id: 'access',
      title: 'Course access, validity and views',
      body: [
        'When you buy a recorded course you get a personal licence to watch it. You do not buy the content itself.',
        {
          ul: [
            '**Validity.** Full courses are valid for 1 year. The 4-month versions are valid for 4 months. Validity runs from the day we share access.',
            '**Views.** Where a course page states a view limit, such as 2 views per lecture for CA Final Financial Reporting, each lecture can be played that many times within the validity.',
            '**CFA® recorded lectures.** Access lasts until the end of the exam window you bought, for example the February 2027 window.',
            '**Devices.** Access is for you alone, on your own devices. Lectures may stop playing once the validity or the views run out.',
          ],
        },
        'Unused validity or views cannot be carried forward, transferred or exchanged for money. If you need more time, ask us. Any extension is at our discretion and may carry a fee.',
      ],
    },
    {
      id: 'live-batches',
      title: 'Live batches',
      body: [
        'Live batches run in our Kandivali classroom and live online at the same time. The start date, timetable and duration are on the batch page and in the details we send you.',
        {
          ul: [
            'We may change a lecture date or time, or the faculty for a session, when needed. We will tell you on WhatsApp or email.',
            'Live online links are for the enrolled student only. Do not share them.',
            'In the classroom, please follow the timings and the instructions of the staff. We may remove anyone who disturbs the class, without a refund.',
          ],
        },
      ],
    },
    {
      id: 'content',
      title: 'Using our content',
      body: [
        'All lectures, notes, books, logos, names and other material on this site belong to us or are used with permission.',
        'You may use them only for your own study. You may not:',
        {
          ul: [
            'share, sell, rent or lend your access, login, links or notes to anyone else;',
            'download, copy, screen record, photograph or re-upload any lecture or page of the notes;',
            'post our material on Telegram, YouTube, social media, file-sharing sites or anywhere else;',
            'use our material for coaching, teaching or any commercial purpose without our written permission.',
          ],
        },
        'If we find that a course has been shared or copied, we will end access at once without a refund, and we may take legal action under the Copyright Act, 1957 and the Information Technology Act, 2000.',
      ],
    },
    {
      id: 'website-use',
      title: 'Using the website',
      body: [
        'Do not misuse the site. In particular, do not:',
        {
          ul: [
            'try to access data, accounts or servers you are not allowed to access;',
            'probe, scan or test the security of the site, or try to get past its security;',
            'interfere with the site, for example by sending viruses or by overloading it;',
            'send spam or unsolicited promotions through the site;',
            'post or send anything unlawful, defamatory, obscene, abusive or hateful, or anything that infringes the rights of others.',
          ],
        },
        'Breaking these rules may lead to civil or criminal liability. We may investigate and work with the police and other authorities.',
      ],
    },
    {
      id: 'results',
      title: 'No guarantee of results',
      body: [
        'We teach to help you pass, but your result depends on your own preparation and on the examining body. We do not promise any marks, rank or pass. Exam dates, syllabus and rules are set by ICAI and CFA Institute and can change. Please check them on their official websites.',
      ],
    },
    {
      id: 'trademarks',
      title: 'Trademarks and other bodies',
      body: [
        'CFA® is a registered trademark owned by CFA Institute, which does not endorse this site.',
        'We are not part of, or endorsed by, the Institute of Chartered Accountants of India (ICAI), CFA Institute, GARP or NISM. Any reference to them, or to their exams, is only to describe what our courses prepare you for.',
      ],
    },
    {
      id: 'rm-atom',
      title: 'RM Atom',
      body: [
        `${atom} (rmatom.com) is a separate online study platform. It has its own sign-up, terms, privacy policy and refund rules. When you buy or use anything on rmatom.com, its terms apply, not these.`,
      ],
    },
    {
      id: 'liability',
      title: 'Limits on our liability',
      body: [
        'We work hard to keep the site, the lectures and the notes accurate and available, but we cannot promise that they will always be error free or uninterrupted.',
        {
          ul: [
            'We are not liable for indirect or consequential loss, such as lost time, lost data, lost income or damage to your device, arising from your use of the site or our products.',
            'We are not liable for delays or failures caused by events outside our control, such as courier delays, internet or power outages, or Google Drive or other third-party services being down.',
            'Our total liability to you for any claim is limited to the amount you paid us for the product the claim relates to.',
          ],
        },
        'Nothing in these terms limits any right you have under the Consumer Protection Act, 2019 that cannot be limited by contract.',
      ],
    },
    {
      id: 'indemnity',
      title: 'Indemnity',
      body: [
        'If someone brings a claim against us because you broke these terms or misused our content, you agree to cover our reasonable losses and costs arising from it.',
      ],
    },
    {
      id: 'law',
      title: 'Governing law and disputes',
      body: [
        `These terms are governed by the laws of India. If you have a complaint, please contact us first at ${mail} so we can try to settle it. Any dispute that cannot be settled will be decided by the courts in Mumbai, Maharashtra.`,
      ],
    },
    {
      id: 'changes',
      title: 'Changes to these terms',
      body: [
        'We may update these terms from time to time. The date at the top of this page shows the latest version. The terms in force when you placed your order apply to that order.',
      ],
    },
  ],
};

const PRIVACY: LegalDoc = {
  slug: 'privacy',
  title: 'Privacy Policy',
  label: 'Privacy',
  intro: `This policy explains what personal data ${BUSINESS.name} collects through ${BUSINESS.site}, why we collect it, who we share it with, and the rights you have under the Digital Personal Data Protection Act, 2023.`,
  sections: [
    {
      id: 'summary',
      title: 'In short',
      body: [
        {
          ul: [
            'We collect only what we need to sell you a course, deliver it and support you.',
            'Payments are handled by Razorpay. We never see or store your card or bank details.',
            'We do not sell your personal data.',
            `You can ask us to show, correct or delete your data at any time by writing to ${mail}.`,
          ],
        },
      ],
    },
    {
      id: 'collect',
      title: 'What we collect',
      body: [
        {
          rows: [
            ['When you buy', 'Name, phone number, email address, the course and mode you chose, and your exam attempt. For anything we ship, your postal address and PIN code.'],
            ['When you pay', 'Razorpay tells us whether the payment succeeded, the amount and a payment reference. Card, UPI and bank details stay with Razorpay.'],
            ['When you contact us', 'What you write to us by WhatsApp, email or phone. Our enquiry form opens WhatsApp with your message filled in; the form itself stores nothing on our side.'],
            ['When you browse', 'Basic technical data such as your browser, device, IP address and the pages you visit, collected through cookies and similar tools.'],
          ],
        },
        'You can browse the site without telling us who you are.',
      ],
    },
    {
      id: 'use',
      title: 'How we use it',
      body: [
        {
          ul: [
            'to process your order and send your invoice;',
            'to share Google Drive access and PDF copies, show your courses and orders under My courses, dispatch your printed notes or books, and send you tracking details;',
            'to send batch timetables, live class links and course updates;',
            'to answer your questions and handle complaints, refunds and returns;',
            'to prevent fraud and protect our content from piracy;',
            'to keep the accounting and tax records the law requires;',
            'to improve the site and understand which pages are useful;',
            'to tell you about new courses and offers, only if you have not opted out.',
          ],
        },
        'We rely on your consent, which you give when you place an order or contact us, and on the legitimate uses the law allows, such as meeting our legal duties.',
      ],
    },
    {
      id: 'share',
      title: 'Who we share it with',
      body: [
        'We share personal data only with the service providers who help us run the business, and only as much as they need:',
        {
          ul: [
            '**Razorpay**, to process payments and refunds;',
            '**Courier partners**, who receive your name, phone number and address to deliver your parcel;',
            '**Google**, because sharing Google Drive access uses your email address;',
            '**WhatsApp and our email provider**, to send you messages;',
            '**Website hosting and analytics providers**, to run the site and measure its use.',
          ],
        },
        'We may also disclose data if the law requires it, for example in response to a court order or a request from a government authority, or to protect our rights against fraud or piracy. If our business is merged or transferred, your data may pass to the new owner, who must follow this policy.',
      ],
    },
    {
      id: 'cookies',
      title: 'Cookies and analytics',
      body: [
        'We use cookies to keep the site working and to understand how it is used. We may also use advertising tools, such as those from Google and Meta, to measure whether our ads work. These tools do not receive your name, phone number or address from us.',
        'You can block or delete cookies in your browser settings. The site will still work, though some features may not.',
      ],
    },
    {
      id: 'keep',
      title: 'How long we keep it',
      body: [
        {
          ul: [
            'Order, invoice and payment records: for as long as tax and company law require, currently up to 8 years.',
            'Course access details: for the validity of your course and 1 year after, so we can help with any query.',
            'Enquiries and messages: for up to 2 years, unless you become a student.',
          ],
        },
        'After that we delete the data or make it anonymous.',
      ],
    },
    {
      id: 'security',
      title: 'How we protect it',
      body: [
        'The site is served over HTTPS. Only the staff who need your data to serve you can see it. We use reasonable security safeguards, as the law requires. No system is perfectly secure, so if a breach ever affects your data, we will tell you and the Data Protection Board of India as the law requires.',
      ],
    },
    {
      id: 'rights',
      title: 'Your rights',
      body: [
        'Under the Digital Personal Data Protection Act, 2023 you have the right to:',
        {
          ul: [
            'ask what personal data we hold about you and how we use it;',
            'ask us to correct, complete or update it;',
            'ask us to delete it, unless the law requires us to keep it;',
            'withdraw your consent at any time, though we may then be unable to provide a course you have bought;',
            'nominate someone to act for you in case of death or incapacity;',
            'raise a grievance with us, and then with the Data Protection Board of India if you are not satisfied.',
          ],
        },
        `To stop marketing messages, reply STOP on WhatsApp or write to ${mail}.`,
      ],
    },
    {
      id: 'children',
      title: 'Students under 18',
      body: [
        'Many CA Foundation students are under 18. If you are under 18, a parent or guardian must place the order or give consent for us to use your data. We do not track or target ads at anyone we know to be under 18.',
      ],
    },
    {
      id: 'links',
      title: 'Other websites',
      body: [
        `Our site links to other sites, such as YouTube, Telegram, WhatsApp and ${atom}. They have their own privacy policies, and we are not responsible for how they handle your data. RM Atom is a separate platform with its own privacy policy on rmatom.com.`,
      ],
    },
    {
      id: 'grievance',
      title: 'Grievance Officer',
      body: [
        'For any question or complaint about your personal data, contact our Grievance Officer:',
        {
          rows: [
            ['Name', `${GRIEVANCE.name}, ${GRIEVANCE.role}, ${BUSINESS.name}`],
            ['Email', mail],
            ['Phone', phone],
            ['Address', CONTACT.address],
            ['Hours', CONTACT.hours],
          ],
        },
        'We will acknowledge your request within 2 working days and aim to resolve it within 30 days.',
      ],
    },
    {
      id: 'changes',
      title: 'Changes to this policy',
      body: [
        'We may update this policy. The date at the top of this page shows the latest version. If a change is significant, we will tell students by email or WhatsApp.',
      ],
    },
  ],
};

const REFUNDS: LegalDoc = {
  slug: 'refunds',
  title: 'Cancellation and Refund Policy',
  label: 'Refunds',
  intro: 'Most of what we sell is digital, and digital content cannot be returned once you have it. This page sets out exactly when you can cancel, when you get your money back, and how long it takes.',
  sections: [
    {
      id: 'at-a-glance',
      title: 'At a glance',
      body: [
        {
          rows: [
            ['Recorded courses, CFA® lectures', 'Full refund if you cancel before we share access. No refund after that.'],
            ['Live batches', 'Full refund if you cancel at least 7 days before the batch starts. No refund after that, but you may move to a later batch once.'],
            ['Books and printed notes', 'Full refund if you cancel before dispatch. After delivery, replacement or refund only if the item is damaged, defective or wrong, reported within 48 hours.'],
            ['Failed or double payments', 'Refunded in full.'],
            ['Refund time', 'Credited to your original payment method within 7 to 21 working days of approval.'],
          ],
        },
      ],
    },
    {
      id: 'recorded',
      title: 'Recorded video courses',
      body: [
        'This covers CA Final, CA Inter and CA Foundation recorded courses on Google Drive, with PDF or printed notes.',
        {
          ul: [
            '**Before access.** If you cancel before we share Google Drive access, we refund the full amount you paid.',
            '**After access.** Once access is shared, the course cannot be returned and the fee is not refundable, because digital content cannot be taken back.',
            '**Changing mode.** If you want a different mode, for example printed notes in place of PDF notes, ask us before dispatch. You pay or receive the difference in price.',
            '**Technical problems.** If a lecture will not play or a link does not open, tell us. We will fix it or share the file again at no cost. If we cannot fix it within 7 working days, we will refund the fee for that course.',
          ],
        },
      ],
    },
    {
      id: 'cfa',
      title: 'CFA® Level I recorded lectures',
      body: [
        'The CFA® lectures are sold for one exam window: February, May, August or November 2027.',
        {
          ul: [
            'You can cancel for a full refund before we share access. After access is shared, the fee is not refundable.',
            'You can move to a later exam window once by paying the difference between the two fees. Moving to an earlier window does not earn a refund of the difference.',
            'If CFA Institute changes or cancels your exam window, tell us and we will extend your access to the next available window at no cost.',
          ],
        },
        `CFA® products bought on ${atom} follow the refund policy on rmatom.com, not this one.`,
      ],
    },
    {
      id: 'live',
      title: 'Live batches',
      body: [
        {
          ul: [
            '**7 or more days before the start date.** Cancel by email or WhatsApp and we refund the full fee, less the price of any printed material already sent to you.',
            '**Less than 7 days before, or after the batch starts.** The fee is not refundable. You may instead move to the next batch of the same course once, if seats are available.',
            '**If we cancel or postpone a batch.** You choose: a full refund, or a seat in the new batch.',
            '**Switching between classroom and live online.** Allowed at any time during the batch, at no cost, by telling us.',
          ],
        },
      ],
    },
    {
      id: 'physical',
      title: 'Books and printed notes',
      body: [
        {
          ul: [
            'You can cancel for a full refund until the order is dispatched.',
            'After delivery, we do not accept returns for change of mind.',
            'If a book or set of notes arrives damaged, defective, with missing pages, or is not what you ordered, see the next section.',
          ],
        },
      ],
    },
    {
      id: 'damaged',
      title: 'Damaged, defective or wrong items',
      body: [
        'This applies to printed notes and books.',
        {
          ul: [
            'Before you accept a parcel, check that the packaging is not damaged or tampered with. If it is, refuse the delivery and tell us.',
            `Tell us within **48 hours of delivery** on ${wa} or at ${mail}, with your order number and clear photos of the item and the packaging. An unboxing video helps.`,
            'The item must be unused and returned in its original packaging, with the invoice.',
            'Where we can, we arrange a pickup through our courier. If we cannot, we will ask you to send it with a reliable courier, and we will reimburse the reasonable courier charge.',
            'Once we have checked the complaint, we send a replacement, or a refund if a replacement is not available.',
          ],
        },
        'Complaints made after 48 hours may not be accepted. We may refuse claims that turn out to be false.',
      ],
    },
    {
      id: 'payments',
      title: 'Failed and duplicate payments',
      body: [
        'If money left your account but the payment failed, Razorpay or your bank usually reverses it on its own within 5 to 7 working days. If you were charged twice for the same order, tell us and we refund the extra payment in full.',
      ],
    },
    {
      id: 'how-refunds-work',
      title: 'How refunds are paid',
      body: [
        {
          ul: [
            'Approved refunds go back to the original payment method, through Razorpay, within 7 to 21 working days. The exact time depends on your bank.',
            'The refund includes the GST you paid on the refunded amount.',
            'Shipping charges are not refunded, unless the item was damaged, defective or wrong.',
            'A discount coupon used on an order is not refunded or reissued if the order is cancelled.',
          ],
        },
      ],
    },
    {
      id: 'how-to-ask',
      title: 'How to cancel or ask for a refund',
      body: [
        `Email ${mail} or message us on ${wa} with your name, phone number, order number and the reason. We reply within 2 working days.`,
      ],
    },
  ],
};

const SHIPPING: LegalDoc = {
  slug: 'shipping',
  title: 'Shipping and Delivery Policy',
  label: 'Shipping',
  intro: 'How and when you receive what you bought: Google Drive access and PDF copies by email and under My courses, printed notes and books by courier with tracking under My courses, and live class links by WhatsApp or email.',
  sections: [
    {
      id: 'at-a-glance',
      title: 'At a glance',
      body: [
        {
          rows: [
            ['Google Drive courses and PDF notes', 'Access and PDF copies sent to your email and shown under My courses, within 2 working days of payment.'],
            ['Printed notes and books', 'Dispatched within 2 to 4 working days of payment, by courier, anywhere in India.'],
            ['Tracking', 'Shown under My courses on this site, with every update, and sent to you by email as the parcel moves.'],
            ['Live batches', 'Timetable and links sent on WhatsApp and email before the batch starts.'],
            ['Shipping area', 'India only.'],
          ],
        },
      ],
    },
    {
      id: 'digital',
      title: 'Google Drive courses and PDF notes',
      body: [
        {
          ul: [
            'We share the course with the Google account you gave at checkout, or your sign-in email, within 2 working days of a successful payment. Orders paid on a Sunday or public holiday are processed the next working day.',
            'Use a Google account you can sign in to. If the email you gave is wrong, tell us at once so we can share access again.',
            'PDF notes are shared in the same way. The links to the Drive folder and the PDF copies are emailed to you and also shown under My courses when you sign in to this site.',
            'Your validity starts on the day access is shared.',
            'If you have not received access within 2 working days, check your spam folder, then contact us.',
          ],
        },
        'No physical item is sent for these courses, so there is no shipping charge.',
      ],
    },
    {
      id: 'physical',
      title: 'Printed notes and books',
      body: [
        {
          ul: [
            'We dispatch within 2 to 4 working days of a successful payment.',
            'We use reliable courier services that deliver across India.',
            'Once dispatched, the courier name and tracking number appear under My courses on this site, with each update as the parcel moves, from packed to delivered. We also email you the updates.',
            'Delivery usually takes 3 to 7 working days after dispatch, depending on your location. Remote areas can take longer.',
            'If your order has both digital and printed parts, we share the digital part first and do not wait for the parcel.',
          ],
        },
      ],
    },
    {
      id: 'charges',
      title: 'Shipping charges',
      body: [
        'Any shipping charge is shown at checkout before you pay. Where no charge is shown, shipping is included in the price.',
      ],
    },
    {
      id: 'address',
      title: 'Your address and failed deliveries',
      body: [
        {
          ul: [
            'Give a full address with landmark, PIN code and a phone number that the courier can reach.',
            'We cannot change the address once the parcel is dispatched.',
            'If a parcel comes back to us because the address was wrong or incomplete, or because nobody accepted it, we will contact you. We can send it again once you pay the courier charge for the second delivery.',
          ],
        },
      ],
    },
    {
      id: 'damaged',
      title: 'Damaged or tampered parcels',
      body: [
        `Check the parcel before you accept it. If the packaging is damaged or tampered with, refuse it and tell us. If you find a problem after opening, tell us within 48 hours of delivery with photos. Replacements and refunds are covered in our [Cancellation and Refund Policy](/legal/refunds).`,
      ],
    },
    {
      id: 'live',
      title: 'Live batches',
      body: [
        'Nothing is shipped for a live batch unless the batch includes printed material, which follows the dispatch times above.',
        {
          ul: [
            '**Classroom.** Lectures are held at our Kandivali classroom. The address is below.',
            '**Live online.** We send the joining link and timetable on WhatsApp and email before the batch starts, and before any rescheduled lecture.',
          ],
        },
      ],
    },
    {
      id: 'outside-india',
      title: 'Students outside India',
      body: [
        'We ship only within India. If you live outside India, you can choose a Google Drive mode with PDF notes, which needs no shipping.',
      ],
    },
    {
      id: 'delays',
      title: 'Delays',
      body: [
        `Courier delays caused by weather, strikes, holidays or other events outside our control can happen. We will help you track the parcel and chase the courier. If a parcel has not arrived 10 working days after dispatch, contact us on ${wa} or at ${mail} and we will look into it.`,
      ],
    },
  ],
};

export const LEGAL: Record<LegalSlug, LegalDoc> = { terms: TERMS, privacy: PRIVACY, refunds: REFUNDS, shipping: SHIPPING };

export const legalBySlug = (slug?: string): LegalDoc | undefined => (slug && slug in LEGAL ? LEGAL[slug as LegalSlug] : undefined);
