// Official fees for the "Total Cost to Get Licensed" calculator on /resources/bar-exam-cost-by-state/.
// Every amount comes from the source named on its line (checked Dec 1, 2026; key exam, laptop,
// character and fitness, and MPRE figures re-checked Dec 3, 2026). A fee we could not confirm is
// null and renders as "Not verified", never as $0. Do not fill a null without an official source.

export type Applicant = 'first' | 'repeater' | 'attorney';
export type Amount = number | { low: number; high: number; note: string } | null;
export type Src = { label: string; url: string };
export type FeeLine = {
  label: string;
  amount: Amount;
  /** Amount when the applicant used the state's early or timely registration (see earlyLabel). */
  early?: Amount;
  /** Lines that only apply to some applicants. Default: everyone. */
  only?: Applicant[];
  note?: string;
  source: Src;
};
export type StateCosts = {
  abbr: string;
  name: string;
  trackerSlug: string;
  /** Character and fitness lines charged separately from the exam application. */
  characterFitness: FeeLine[];
  /** Text shown when character and fitness is bundled or could not be priced. */
  characterFitnessNote?: string;
  characterFitnessUnverified?: boolean;
  exam: Record<Applicant, Amount>;
  examNote?: string;
  examSource: Src;
  /** Extra lines charged with the exam application for some paths (Florida student registration). */
  earlyLabel?: string;
  examEarly?: FeeLine[];
  /** add: late fee is added to the timely fee. replace: the late tier is the whole exam fee. */
  late: { mode: 'add' | 'replace'; tier1: number; tier2: number | null; source: Src } | 'none' | 'unverified';
  laptop: number | null;
  laptopNote?: string;
  laptopSource: Src;
  /** First license, registration, or dues after admission, by calendar month 1 to 12 (index 0 = January). */
  firstLicense: { byMonth: number[]; note: string; source: Src } | { range: { low: number; high: number }; note: string; source: Src } | null;
  firstLicenseNote?: string;
  cardPct?: number;
  paymentNote?: string;
};

const NCBE = (abbr: string): Src => ({ label: `NCBE, ${abbr} jurisdiction profile`, url: `https://www.ncbex.org/print/pdf/jurisdiction/${abbr}` });
const TRACKER: Src = { label: 'LegalGrads post-bar licensing tracker (each state page cites its official source)', url: '/resources/post-bar-licensing-tracker/' };
const months = (fn: (m: number) => number) => Array.from({ length: 12 }, (_, i) => fn(i + 1));

export const MPRE = { fee: 185, reschedule: 25, source: { label: 'NCBE, MPRE registration', url: 'https://www.ncbex.org/exams/mpre/registering-mpre' } };
export const COSTS_LAST_VERIFIED = 'December 1, 2026';

const CA_A: Src = { label: 'State Bar of California, Rules Appendix A, Schedule of Charges and Deadlines', url: 'https://www.calbar.ca.gov/sites/default/files/2026-03/Rules_Appendix_A_Sched-Chgs-Deadlines.pdf' };
const TX_BLE: Src = { label: 'Texas Board of Law Examiners, fee chart', url: 'https://ble.texas.gov/faq.action' };
const FL_BBE: Src = { label: 'Florida Board of Bar Examiners, FAQ and Rule 2-23', url: 'https://www.floridabarexam.org/web/website.nsf/faq.xsp' };
const IL_BOARD: Src = { label: 'Illinois Board of Admissions to the Bar, Information for Bar Exam Applicants', url: 'https://www.ilbaradmissions.org/appinfo.action?id=1' };
const PA_BOARD: Src = { label: 'Pennsylvania Board of Law Examiners, fees', url: 'https://www.pabarexam.org/bar_exam_information/fees.htm' };
const NJ_COURTS: Src = { label: 'New Jersey Courts, attorney registration', url: 'https://www.njcourts.gov/attorneys/attorney-registration' };
const OH_FEES: Src = { label: 'Supreme Court of Ohio, Admissions Fee Schedule', url: 'https://www.supremecourt.ohio.gov/attorneys/admission-to-the-practice-of-law-in-ohio/admissions-fee-schedule/' };
const OH_NCBE_CF: Src = { label: 'NCBE, Ohio character and fitness fee schedule', url: 'https://www.ncbex.org/character-fitness/OH/fee-schedule' };
const GA_OBA: Src = { label: 'Georgia Office of Bar Admissions, Deadlines and Fees', url: 'https://www.gabaradmissions.org/getpdfform.action?id=841' };
const NY_118: Src = { label: 'New York Courts, 22 NYCRR Part 118', url: 'https://www.nycourts.gov/rules/part-118-registration-attorneys-house-counsel-and-foreign-legal-consultants' };
const MN_CEREMONY: Src = { label: 'Minnesota Board of Law Examiners, ceremony information (Oct 2026)', url: 'https://ble.mn.gov/wp-content/uploads/2026/10/Ceremony-Info-10-26.pdf' };

export const STATE_COSTS: StateCosts[] = [
  {
    abbr: 'CA', name: 'California', trackerSlug: 'california',
    characterFitness: [
      { label: 'Application for registration, general applicant', amount: 155, source: CA_A },
      { label: 'Moral character application, general applicant', amount: 900, source: CA_A },
    ],
    exam: { first: 878, repeater: 878, attorney: 1650 }, examSource: CA_A,
    late: { mode: 'add', tier1: 50, tier2: 250, source: CA_A },
    laptop: 153, laptopSource: CA_A,
    firstLicense: { byMonth: months((m) => (m <= 5 ? 598 : m <= 11 ? 299 : 0)), note: 'First license fee: $598 if admitted Jan 1 to May 31, $299 if admitted Jun 1 to Nov 30, $0 in December.', source: CA_A },
    cardPct: 2.5, paymentNote: 'The State Bar adds 2.5 percent to card payments. ACH has no processing fee.',
  },
  {
    abbr: 'NY', name: 'New York', trackerSlug: 'new-york',
    characterFitness: [], characterFitnessUnverified: true,
    characterFitnessNote: 'We did not find a separate, published character and fitness fee to cite.',
    exam: { first: { low: 250, high: 750, note: '$250 or $750 by applicant category' }, repeater: { low: 250, high: 750, note: '$250 or $750 by applicant category' }, attorney: { low: 250, high: 750, note: '$250 or $750 by applicant category' } },
    examNote: 'Confirm your applicant category with the New York State Board of Law Examiners.', examSource: NCBE('NY'),
    late: 'none',
    laptop: 100, laptopSource: NCBE('NY'),
    firstLicense: { byMonth: months(() => 375), note: 'Attorney registration fee of $375, due before the oath.', source: NY_118 },
  },
  {
    abbr: 'TX', name: 'Texas', trackerSlug: 'texas',
    characterFitness: [{ label: 'Declaration of Intention to Study Law', amount: 340, early: 190, only: ['first', 'repeater'], note: '$190 if filed on time, $340 if late.', source: TX_BLE }],
    earlyLabel: 'Filed the Declaration of Intention on time',
    exam: { first: { low: 450, high: 640, note: '$450 in-state law student, $640 out-of-state law student' }, repeater: 545, attorney: 1190 }, examSource: TX_BLE,
    late: { mode: 'add', tier1: 150, tier2: 300, source: TX_BLE },
    laptop: 140, laptopNote: '$50 board fee plus ILG Exam360 software bought separately. NCBE lists $140 combined.', laptopSource: { label: 'NCBE, Texas exam fees chart', url: 'https://www.ncbex.org/jurisdictions/TX/chart/7' },
    firstLicense: { byMonth: months((m) => (m === 5 ? 201 : m >= 6 && m <= 11 ? 164 : 127)), note: 'State Bar dues by licensing month ($74, $37, or $111) plus a $25 license fee and a $65 legal services fee.', source: TRACKER },
  },
  {
    abbr: 'FL', name: 'Florida', trackerSlug: 'florida',
    characterFitness: [], characterFitnessNote: 'Included in the bar application fee, which covers the background investigation.',
    exam: { first: 1000, repeater: 450, attorney: null }, examSource: FL_BBE,
    examNote: 'The $1,000 figure is for applicants with no prior student registration.',
    earlyLabel: 'Registered as a law student by the early deadline ($100)',
    examEarly: [
      { label: 'Student registration, early deadline', amount: 100, only: ['first'], source: FL_BBE },
      { label: 'Converting a student registration to a bar application', amount: 600, only: ['first'], source: FL_BBE },
    ],
    late: 'unverified',
    laptop: 125, laptopSource: NCBE('FL'),
    firstLicense: { byMonth: months((m) => (m >= 4 && m <= 6 ? 0 : 265)), note: 'New member fee: $0 if admitted Apr 1 to Jun 30, otherwise $265 (Rule 1-7.3).', source: TRACKER },
    paymentNote: 'The Board does not take credit cards. It accepts ACH or eCheck.',
  },
  {
    abbr: 'IL', name: 'Illinois', trackerSlug: 'illinois',
    characterFitness: [], characterFitnessUnverified: true,
    characterFitnessNote: 'Rule 706(a) sets a $450 character and fitness registration fee ($100 if filed with a timely first-year Law Student Registration). We could not confirm whether the posted $1,200 exam figure already includes it, so it is not added here. Ask the Board.',
    exam: { first: 1200, repeater: 650, attorney: null }, examSource: IL_BOARD,
    examNote: 'Posted total for applicants who have not registered for an Illinois exam before.',
    late: { mode: 'replace', tier1: 1475, tier2: 1875, source: IL_BOARD },
    laptop: 135, laptopSource: { label: 'NCBE, Illinois exam fees chart', url: 'https://www.ncbex.org/jurisdictions/IL/chart/7' },
    firstLicense: { byMonth: months(() => 0), note: 'No fee for the first ARDC registration.', source: TRACKER },
  },
  {
    abbr: 'PA', name: 'Pennsylvania', trackerSlug: 'pennsylvania',
    characterFitness: [], characterFitnessNote: 'Included: Pennsylvania uses one combined application for the exam and the character and fitness determination.',
    exam: { first: 750, repeater: 750, attorney: 750 }, examSource: NCBE('PA'),
    late: 'unverified',
    laptop: 115, laptopSource: NCBE('PA'),
    firstLicense: { byMonth: months(() => 0), note: 'License fee waived for the registration year of admission.', source: TRACKER },
    cardPct: 2.75, paymentNote: 'Online payments carry a 2.75 percent convenience fee.',
  },
  {
    abbr: 'NJ', name: 'New Jersey', trackerSlug: 'new-jersey',
    characterFitness: [], characterFitnessUnverified: true,
    characterFitnessNote: 'We did not find a separate, published character and fitness fee to cite.',
    exam: { first: 675, repeater: 675, attorney: 675 }, examSource: NCBE('NJ'),
    late: 'unverified',
    laptop: null, laptopNote: 'NCBE lists the laptop fee as "varies."', laptopSource: NCBE('NJ'),
    firstLicense: { byMonth: months(() => 0), note: 'No registration payment is due for an attorney\u2019s first calendar year.', source: NJ_COURTS },
  },
  {
    abbr: 'OH', name: 'Ohio', trackerSlug: 'ohio',
    characterFitness: [
      { label: 'Application to register as a candidate for admission', amount: 275, early: 75, only: ['first', 'repeater'], note: '$75 by November 15 of your second year of law school, $275 after.', source: OH_FEES },
      { label: 'NCBE character and fitness report', amount: { low: 300, high: 435, note: '$300 (Category I) or $435 (Category II)' }, source: OH_NCBE_CF },
    ],
    earlyLabel: 'Registered as a candidate by November 15 of your second year',
    exam: { first: 462, repeater: null, attorney: null }, examSource: OH_FEES,
    late: { mode: 'replace', tier1: 562, tier2: null, source: OH_FEES },
    laptop: 121, laptopSource: NCBE('OH'),
    firstLicense: null, firstLicenseNote: 'Not published on the sources we checked.',
  },
  {
    abbr: 'VA', name: 'Virginia', trackerSlug: 'virginia',
    characterFitness: [], characterFitnessUnverified: true,
    characterFitnessNote: 'We did not find a separate, published character and fitness fee to cite.',
    exam: { first: 1150, repeater: { low: 850, high: 1150, note: '$850 or $1,150 for repeaters' }, attorney: 1150 }, examSource: NCBE('VA'),
    late: 'none',
    laptop: 175, laptopSource: NCBE('VA'),
    firstLicense: { byMonth: months((m) => (m >= 4 && m <= 6 ? 0 : 160)), note: 'Prorated active dues of $160, waived for April, May, or June admissions.', source: TRACKER },
  },
  {
    abbr: 'MN', name: 'Minnesota', trackerSlug: 'minnesota',
    characterFitness: [], characterFitnessUnverified: true,
    characterFitnessNote: 'We did not find a separate, published character and fitness fee to cite.',
    exam: { first: 600, repeater: 600, attorney: 1050 }, examSource: NCBE('MN'),
    late: 'unverified',
    laptop: 100, laptopSource: NCBE('MN'),
    firstLicense: { byMonth: months(() => 40), note: 'Initial lawyer registration payment of $40 at the oath.', source: MN_CEREMONY },
  },
  {
    abbr: 'GA', name: 'Georgia', trackerSlug: 'georgia',
    characterFitness: [{ label: 'Fitness application', amount: 750, early: 450, only: ['first', 'repeater'], note: '$450 if filed before your law degree is awarded, $750 after.', source: GA_OBA }],
    earlyLabel: 'Filed the fitness application before your law degree was awarded',
    exam: { first: { low: 507, high: 657, note: '$400 board fee for current law students or $550 for graduates, plus $107 to NCBE' }, repeater: null, attorney: null }, examSource: GA_OBA,
    late: { mode: 'add', tier1: 500, tier2: null, source: GA_OBA },
    laptop: 105, laptopNote: 'ExamSoft registration. Handwriters pay the same $105.', laptopSource: GA_OBA,
    firstLicense: { range: { low: 211, high: 260 }, note: 'Active license fee prorated by swearing-in month, including $15 in mandatory assessments.', source: TRACKER },
    paymentNote: 'Card payments add a $17 convenience fee for the fitness application and $7 for the exam application.',
  },
  {
    abbr: 'WA', name: 'Washington', trackerSlug: 'washington',
    characterFitness: [], characterFitnessNote: 'Included for non-attorney applicants. Attorney applicants pay a separate NCBE character and fitness fee that is not priced here.',
    exam: { first: 595, repeater: 595, attorney: 645 }, examSource: NCBE('WA'),
    late: 'unverified',
    laptop: null, laptopNote: 'NCBE lists an "NCBE tech. fee" without an amount.', laptopSource: NCBE('WA'),
    firstLicense: { byMonth: months((m) => (m <= 6 ? 234 : 117)), note: 'License fee of $234 if admitted Jan 1 to Jun 30, $117 if admitted Jul 1 to Dec 31.', source: TRACKER },
  },
];

export type Inputs = {
  state: string;
  applicant: Applicant;
  filing: 'timely' | 'late1' | 'late2';
  early: boolean;
  laptop: boolean;
  mpre: number;
  month: number; // 1 to 12
  payment: 'ach' | 'card';
};
export type Row = { label: string; low: number | null; high: number | null; note?: string; source?: Src };
export type Result = { rows: Row[]; unverified: string[]; low: number; high: number };

const lo = (a: Amount) => (a === null ? null : typeof a === 'number' ? a : a.low);
const hi = (a: Amount) => (a === null ? null : typeof a === 'number' ? a : a.high);
const noteOf = (a: Amount) => (a && typeof a === 'object' ? a.note : undefined);

export function lateTiers(s: StateCosts): ('timely' | 'late1' | 'late2')[] {
  if (typeof s.late === 'string') return ['timely'];
  return s.late.tier2 === null ? ['timely', 'late1'] : ['timely', 'late1', 'late2'];
}

export function hasEarlyOption(s: StateCosts, applicant: Applicant): boolean {
  if (!s.earlyLabel) return false;
  const lines = [...s.characterFitness.filter((l) => l.early !== undefined), ...(s.examEarly ?? [])];
  return lines.some((l) => !l.only || l.only.includes(applicant));
}

export function calculate(input: Inputs): Result {
  const s = STATE_COSTS.find((x) => x.abbr === input.state) ?? STATE_COSTS[0];
  const rows: Row[] = [];
  const unverified: string[] = [];
  const push = (label: string, amount: Amount, source?: Src, note?: string) => {
    if (amount === null) {
      unverified.push(label);
      rows.push({ label, low: null, high: null, note: note ?? 'Not verified, confirm with the board', source });
      return;
    }
    rows.push({ label, low: lo(amount), high: hi(amount), note: note ?? noteOf(amount), source });
  };
  for (const line of s.characterFitness) {
    if (line.only && !line.only.includes(input.applicant)) continue;
    const amount = input.early && line.early !== undefined ? line.early : line.amount;
    push(line.label, amount, line.source, line.note);
  }
  if (s.characterFitnessUnverified) {
    unverified.push('Character and fitness');
    rows.push({ label: 'Character and fitness', low: null, high: null, note: s.characterFitnessNote ?? 'Not verified, confirm with the board', source: undefined });
  }
  const tiers = lateTiers(s);
  const filing = tiers.includes(input.filing) ? input.filing : 'timely';
  const useEarlyExam = input.early && input.applicant === 'first' && s.examEarly?.length;
  if (useEarlyExam) {
    for (const line of s.examEarly!) push(line.label, line.amount, line.source, line.note);
  } else {
    let exam = s.exam[input.applicant];
    if (exam !== null && typeof s.late === 'object' && filing !== 'timely' && s.late.mode === 'replace') {
      const tier = filing === 'late1' ? s.late.tier1 : s.late.tier2;
      if (tier !== null && input.applicant === 'first') exam = tier;
    }
    push('Bar exam application', exam, s.examSource, s.examNote && exam !== null ? s.examNote : undefined);
  }
  if (typeof s.late === 'object' && filing !== 'timely' && s.late.mode === 'add') {
    const tier = filing === 'late1' ? s.late.tier1 : s.late.tier2;
    if (tier !== null) push(filing === 'late1' ? 'Late filing fee' : 'Late filing fee, final period', tier, s.late.source);
  }
  if (input.laptop) push('Laptop or exam software', s.laptop, s.laptopSource, s.laptop === null ? s.laptopNote : s.laptopNote);
  if (input.mpre > 0) push(`MPRE, ${input.mpre} sitting${input.mpre === 1 ? '' : 's'} at $${MPRE.fee}`, MPRE.fee * input.mpre, MPRE.source);
  if (s.firstLicense && 'byMonth' in s.firstLicense) {
    push('First license, registration, or dues', s.firstLicense.byMonth[input.month - 1], s.firstLicense.source, s.firstLicense.note);
  } else if (s.firstLicense) {
    push('First license, registration, or dues', { ...s.firstLicense.range, note: s.firstLicense.note }, s.firstLicense.source);
  } else {
    push('First license, registration, or dues', null, undefined, s.firstLicenseNote);
  }
  let low = rows.reduce((n, r) => n + (r.low ?? 0), 0);
  let high = rows.reduce((n, r) => n + (r.high ?? 0), 0);
  if (input.payment === 'card' && s.cardPct) {
    const fee = (v: number) => Math.round(v * s.cardPct! / 100);
    // The MPRE is paid to Pearson, not the board, so the card fee does not apply to it.
    const mpre = input.mpre > 0 ? MPRE.fee * input.mpre : 0;
    const license = rows.find((r) => r.label === 'First license, registration, or dues');
    const boardLow = low - mpre - (license?.low ?? 0);
    const boardHigh = high - mpre - (license?.high ?? 0);
    rows.push({ label: `Card processing, ${s.cardPct} percent of board fees`, low: fee(boardLow), high: fee(boardHigh), note: s.paymentNote });
    low += fee(boardLow);
    high += fee(boardHigh);
  }
  return { rows, unverified, low, high };
}

export const money = (n: number) => `$${n.toLocaleString('en-US')}`;
export const span = (low: number | null, high: number | null) =>
  low === null || high === null ? 'Not verified' : low === high ? money(low) : `${money(low)} to ${money(high)}`;
