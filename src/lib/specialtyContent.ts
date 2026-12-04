// Long-form copy for /specialties/{slug}/. General information only, not legal advice.
// House rules: no em or en dashes, no rankings, matching, or endorsements, and no fee or rule
// figure without an official source (figures live in the /resources/ guides, which cite them).

export type SpecialtySection = { heading: string; paragraphs?: string[]; bullets?: string[] };
export type SpecialtyCopy = {
  seoTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  sections: SpecialtySection[];
  faq: { q: string; a: string }[];
  related: { href: string; label: string }[];
};

const SMALL_BIZ_GUIDE = { href: '/resources/small-business-legal-work-outside-court/', label: 'Small business legal work outside court: tasks, official fees, and how to verify a license' };
const CHECK_LICENSE = 'Before you hire anyone, search their name on the official attorney lookup for the state where they say they are licensed. Confirm the status is active and look for public discipline. Every LegalGrads profile links to the official record it came from.';
const HOW_LEGALGRADS: SpecialtySection = {
  heading: 'How LegalGrads fits in',
  paragraphs: [
    'LegalGrads is a browse-only directory of attorneys admitted in 2024 or later. We do not rank, recommend, or match attorneys, and we take no referral fee. Claimed profiles can list practice areas after the attorney confirms their details with an email code and we check the bar record. Unclaimed profiles come from official licensing records, are grouped by office city, and do not list practice areas yet.',
    CHECK_LICENSE,
  ],
};

export const SPECIALTY_COPY: Record<string, SpecialtyCopy> = {
  contracts: {
    seoTitle: 'Contract Lawyers for Small Businesses: Review and Drafting',
    metaDescription: 'What a contract lawyer does for a small business, which agreements are worth a review, what to send before the first call, and how to check an attorney license. Browse newly licensed attorneys.',
    h1: 'Contract lawyers for small businesses',
    intro: 'Most small business legal work happens on paper, not in a courtroom. A contract lawyer drafts the agreements you send out and reviews the ones other people ask you to sign, so the terms match the deal you think you are making.',
    sections: [
      {
        heading: 'What a contract lawyer can help with',
        bullets: [
          'Customer terms, service agreements, and statements of work',
          'Reviewing a large customer\u2019s or vendor\u2019s paper before you sign it',
          'Master services agreements (MSAs) that set payment, warranties, liability limits, and IP ownership once for many projects',
          'Nondisclosure agreements (NDAs) for hiring, fundraising, or partnerships',
          'Independent contractor and freelance agreements',
          'Amendments, renewals, and termination letters for agreements already in place',
        ],
      },
      {
        heading: 'When a review is worth paying for',
        paragraphs: [
          'A review makes the most sense when the contract is large compared with your business, runs for a long time, renews automatically, or asks you to take on open-ended risk. Clauses that often deserve a second look are indemnity (who pays if a third party sues), limitation of liability, IP ownership, exclusivity, non-compete or non-solicit terms, and how either side can end the deal.',
          'For routine, low-value agreements, many owners use one reviewed template and only call a lawyer when the other side proposes changes. Ask an attorney whether a limited-scope review of just the risky clauses fits your budget.',
        ],
      },
      {
        heading: 'What to send before your first call',
        bullets: [
          'The full contract or the other side\u2019s draft, including every exhibit and linked policy',
          'A one-paragraph summary of the deal: who does what, for how much, and by when',
          'Your deadline to sign and anything you already agreed to by email',
          'The two or three terms that worry you most',
        ],
      },
      {
        heading: 'Questions to ask the attorney',
        bullets: [
          'Is this hourly, a flat fee, or limited scope, and what exactly is included?',
          'How many rounds of revisions are covered?',
          'Which clauses would you push back on first, and why?',
          'Are you licensed in the state whose law governs this contract?',
        ],
      },
      HOW_LEGALGRADS,
    ],
    faq: [
      { q: 'Can a newly licensed attorney review my business contract?', a: 'Yes. An attorney with an active license may practice law in that state. Professional conduct rules require every lawyer to provide competent representation, so ask how often they have handled this kind of agreement.' },
      { q: 'Do I need a lawyer to sign a contract?', a: 'No law requires one for most business contracts. A lawyer helps you understand what you are agreeing to and negotiate terms before you are bound by them.' },
      { q: 'What should a contract review cost?', a: 'Lawyers set their own fees. Ask for a flat fee or a written estimate before work starts, and confirm what is included. Our small business guide explains hourly, flat, and limited-scope billing.' },
    ],
    related: [SMALL_BIZ_GUIDE, { href: '/specialties/start-a-business/', label: 'Business formation and LLCs' }, { href: '/specialties/employment/', label: 'Employment' }],
  },
  'start-a-business': {
    seoTitle: 'LLC and Business Formation Lawyers for Small Businesses',
    metaDescription: 'How a business formation lawyer helps you choose an entity, file an LLC, and write an operating agreement, what to prepare, and how to check an attorney license. Browse newly licensed attorneys.',
    h1: 'Business formation and LLC lawyers',
    intro: 'Forming a company is a state filing plus a set of decisions about ownership, control, and what happens when things change. A business formation lawyer handles the paperwork and helps you make those decisions in writing while everyone still agrees.',
    sections: [
      {
        heading: 'What a formation lawyer can help with',
        bullets: [
          'Comparing an LLC, a corporation, and other structures alongside your tax adviser',
          'Preparing and filing formation documents with the secretary of state',
          'Drafting an LLC operating agreement or corporate bylaws and shareholder agreements',
          'Founder agreements that cover ownership percentages, vesting, contributions, and roles',
          'Registering to do business in another state when you expand',
          'Assigning IP that founders created before the company existed',
        ],
      },
      {
        heading: 'Why the operating agreement matters',
        paragraphs: [
          'State filing creates the company. The operating agreement decides how it runs: who owns what, how votes work, how profits are paid out, what happens if a member leaves, becomes disabled, or dies, and how disputes are resolved. Without one, your state\u2019s default rules fill the gaps, and those defaults may not match what the owners intended.',
          'State filing fees and annual report requirements differ by state. Our small business guide lists the official LLC filing fees for several states with links to each secretary of state.',
        ],
      },
      {
        heading: 'What to prepare',
        bullets: [
          'The proposed business name and a backup, plus the states where you will operate',
          'Each owner\u2019s name, ownership share, and what they are contributing (cash, equipment, work)',
          'Who will manage day-to-day decisions and which decisions need everyone\u2019s vote',
          'Any outside investors, loans, or licenses the business needs',
        ],
      },
      {
        heading: 'Questions to ask the attorney',
        bullets: [
          'Is the filing fee included in your price or billed separately?',
          'Will you draft a custom operating agreement or adapt a template?',
          'What ongoing filings will we owe each year, and will you remind us?',
          'Should we speak with a tax adviser before choosing the entity type?',
        ],
      },
      HOW_LEGALGRADS,
    ],
    faq: [
      { q: 'Do I need a lawyer to form an LLC?', a: 'No. Most states let owners file online. A lawyer adds value on the operating agreement, multi-owner deals, and questions about liability, licenses, or investors.' },
      { q: 'How much does it cost to form an LLC?', a: 'The state filing fee depends on the state, and some states add annual reports or taxes. Our small business guide lists official fees for several states. Attorney fees are separate and set by each lawyer.' },
      { q: 'Should co-founders each have their own lawyer?', a: 'A lawyer who forms the company usually represents the company, not each founder. If founders have different interests, ask whether separate advice makes sense before signing.' },
    ],
    related: [SMALL_BIZ_GUIDE, { href: '/specialties/contracts/', label: 'Contracts' }, { href: '/specialties/intellectual-property/', label: 'Trademarks and intellectual property' }],
  },
  'real-estate': {
    seoTitle: 'Real Estate and Lease Lawyers: Commercial and Residential Leases',
    metaDescription: 'How a real estate lawyer helps with commercial lease review, residential leases, and purchase paperwork, what to send first, and how to check an attorney license. Browse newly licensed attorneys.',
    h1: 'Real estate and lease lawyers',
    intro: 'A lease or purchase agreement can commit you to years of payments and obligations. A real estate lawyer reads the document before you sign, explains who pays for what, and proposes changes while you still have leverage.',
    sections: [
      {
        heading: 'What a real estate lawyer can help with',
        bullets: [
          'Commercial lease review for an office, shop, restaurant, or warehouse',
          'Letters of intent before a commercial lease is drafted',
          'Residential leases for landlords and tenants',
          'Purchase agreements, disclosures, and closing documents',
          'Lease amendments, renewals, assignments, and subleases',
          'Personal guarantees attached to a business lease',
        ],
      },
      {
        heading: 'Commercial lease terms worth a close look',
        paragraphs: [
          'A commercial lease is a negotiated contract, and the landlord\u2019s first draft is written for the landlord. Terms that often shift cost or risk to the tenant include operating expense pass-throughs (sometimes called CAM charges), repair and maintenance duties, who pays for build-out, permitted use, assignment and subletting limits, renewal options, and personal guarantees.',
          'Zoning, permits, and accessibility requirements can also affect whether the space works for your use. Ask the attorney which of these to check before you sign.',
        ],
      },
      {
        heading: 'What to send before your first call',
        bullets: [
          'The full lease or purchase draft, any letter of intent, and all exhibits',
          'Your budget, planned use, and any build-out you need',
          'Your timeline and any deposits already paid',
          'Questions the landlord or seller has not answered',
        ],
      },
      {
        heading: 'Questions to ask the attorney',
        bullets: [
          'Which three terms would you push back on first?',
          'What could this lease cost me beyond base rent?',
          'Is the review a flat fee or hourly, and does it include negotiating with the other side?',
          'If there is already a dispute or eviction notice, do you handle that kind of matter?',
        ],
      },
      HOW_LEGALGRADS,
    ],
    faq: [
      { q: 'Do I need a lawyer to review a commercial lease?', a: 'No law requires one, but commercial leases are long, negotiated contracts with fewer consumer protections than residential leases. A review before signing is when changes are easiest to get.' },
      { q: 'Can a lawyer help after I already signed?', a: 'Yes. A lawyer can explain your obligations, help you negotiate an amendment, or advise on a dispute. Options are usually narrower after signing.' },
      { q: 'Is a real estate agent the same as a real estate lawyer?', a: 'No. Agents help find and negotiate property. Only a licensed attorney can give legal advice about the documents.' },
    ],
    related: [SMALL_BIZ_GUIDE, { href: '/specialties/contracts/', label: 'Contracts' }, { href: '/specialties/start-a-business/', label: 'Business formation and LLCs' }],
  },
  employment: {
    seoTitle: 'Employment Lawyers for Small Business Employers and Workers',
    metaDescription: 'How an employment lawyer helps small business employers and workers with offer letters, handbooks, contractor classification, severance, and wage questions. Browse newly licensed attorneys.',
    h1: 'Employment lawyers',
    intro: 'Hiring your first employee or contractor brings new paperwork and new rules. An employment lawyer helps employers set up hiring documents and policies, and helps workers understand offers, severance, and pay questions.',
    sections: [
      {
        heading: 'What an employment lawyer can help with',
        bullets: [
          'Offer letters and employment agreements',
          'Employee handbooks and workplace policies',
          'Deciding whether a worker is an employee or an independent contractor',
          'Independent contractor agreements',
          'Severance agreements and separation terms',
          'Wage and hour questions, such as overtime and final pay',
        ],
      },
      {
        heading: 'Employee or independent contractor',
        paragraphs: [
          'Calling someone a contractor in a contract does not settle the question. Federal and state agencies look at how the work is actually done, including who controls the work and the financial relationship. The IRS explains its approach in its guide on independent contractors and employees, and states can apply different tests for wage, tax, and unemployment purposes.',
          'Misclassification can lead to back taxes, penalties, and wage claims, so it is worth asking an attorney to review how each role is set up.',
        ],
      },
      {
        heading: 'What to prepare',
        bullets: [
          'The job description, pay, schedule, and where the work happens',
          'Any offer letter, contract, or handbook already in use',
          'The states where your workers live and work',
          'For a separation, the proposed agreement and the deadline to sign',
        ],
      },
      {
        heading: 'Questions to ask the attorney',
        bullets: [
          'Do you usually represent employers, workers, or both?',
          'Which state and local rules apply to this role?',
          'Is this a flat-fee document review or hourly advice?',
          'If a claim or agency charge is already filed, do you handle that kind of matter?',
        ],
      },
      HOW_LEGALGRADS,
    ],
    faq: [
      { q: 'Do small businesses need an employee handbook?', a: 'Not always, but written policies help set expectations. Some states require specific written notices to employees. Ask an attorney which apply where your workers are.' },
      { q: 'Can I hire everyone as a contractor?', a: 'Only if the work actually fits the legal tests for independent contractors. Agencies look at how the work is done, not just the contract label.' },
      { q: 'Should I sign a severance agreement right away?', a: 'Read the deadline first. Many agreements ask you to give up legal claims in exchange for pay, so a short review by a lawyer before signing can be worthwhile.' },
    ],
    related: [SMALL_BIZ_GUIDE, { href: '/specialties/contracts/', label: 'Contracts' }, { href: 'https://www.irs.gov/businesses/small-businesses-self-employed/independent-contractor-self-employed-or-employee', label: 'IRS: independent contractor or employee?' }],
  },
  'intellectual-property': {
    seoTitle: 'Trademark and IP Lawyers for Small Businesses',
    metaDescription: 'How a trademark and IP lawyer helps a small business clear a brand name, file with the USPTO, and handle IP in contracts. What to prepare and how to check a license. Browse newly licensed attorneys.',
    h1: 'Trademark and intellectual property lawyers',
    intro: 'Your business name, logo, and the work your team creates are assets. An IP lawyer helps you check whether a brand is available, file a federal trademark application, and make sure your contracts give the business the rights it paid for.',
    sections: [
      {
        heading: 'What a trademark and IP lawyer can help with',
        bullets: [
          'Clearance searches before you commit to a brand name or logo',
          'Federal trademark applications with the USPTO and responses to office actions',
          'Choosing the classes of goods and services to file in',
          'IP assignment clauses in contractor, employee, and founder agreements',
          'Cease-and-desist letters and responses',
          'Licensing your brand or content to others',
        ],
      },
      {
        heading: 'Who can file a trademark for you',
        paragraphs: [
          'For trademark matters before the USPTO, an attorney in good standing with the bar of any U.S. state can represent you, so a lawyer licensed in another state can still help with a federal filing. Applicants whose home or principal place of business is outside the United States must be represented by a U.S.-licensed attorney. Patents are different and require a registered patent practitioner.',
          'USPTO filing fees are charged per class of goods or services. Our small business guide lists the current official fees with a link to the USPTO fee schedule.',
        ],
      },
      {
        heading: 'What to prepare',
        bullets: [
          'The exact name, logo, or slogan, and when you first used it in business',
          'A plain list of the goods or services you sell or plan to sell under it',
          'Similar names you have already seen in your market',
          'Any contracts with designers, developers, or contractors who created brand assets',
        ],
      },
      {
        heading: 'Questions to ask the attorney',
        bullets: [
          'Does your fee include a clearance search, and how deep is it?',
          'How many classes do you recommend, and why?',
          'Are USPTO fees included or billed separately?',
          'Will you handle office actions, and how are they billed?',
        ],
      },
      HOW_LEGALGRADS,
    ],
    faq: [
      { q: 'Do I need a lawyer to file a trademark?', a: 'U.S.-based applicants may file on their own. Applicants based outside the United States must use a U.S.-licensed attorney. A lawyer helps with clearance, class selection, and office action responses.' },
      { q: 'Can an attorney licensed in another state file my trademark?', a: 'Yes. For trademark matters before the USPTO, an attorney in good standing with any U.S. state bar may represent applicants.' },
      { q: 'How much does a trademark application cost?', a: 'The USPTO charges a fee per class of goods or services, plus surcharges in some cases. Our small business guide lists the current official fees. Attorney fees are separate.' },
    ],
    related: [SMALL_BIZ_GUIDE, { href: '/specialties/start-a-business/', label: 'Business formation and LLCs' }, { href: '/specialties/contracts/', label: 'Contracts' }],
  },
  'estate-planning': {
    seoTitle: 'Estate Planning Lawyers: Wills, Powers of Attorney, and Directives',
    metaDescription: 'How an estate planning lawyer helps with wills, powers of attorney, and health care directives, what to gather first, and how to check an attorney license. Browse newly licensed attorneys.',
    h1: 'Estate planning lawyers',
    intro: 'Estate planning puts your wishes in writing: who receives your property, who can act for you if you cannot, and who makes medical decisions. A lawyer prepares documents that meet your state\u2019s signing requirements so they work when they are needed.',
    sections: [
      {
        heading: 'What an estate planning lawyer can help with',
        bullets: [
          'Wills, including naming guardians for minor children',
          'Durable financial powers of attorney',
          'Health care directives and health care powers of attorney',
          'Beneficiary designations on accounts and policies',
          'Simple trusts, when they fit your goals',
          'Updating documents after a marriage, divorce, birth, move, or new business',
        ],
      },
      {
        heading: 'Why state rules matter',
        paragraphs: [
          'Each state sets its own requirements for signing a valid will or power of attorney, such as the number of witnesses and whether a notary is needed. A document that works in one state may need updating after a move. Accounts with a named beneficiary usually pass by that designation rather than by your will, so the two should be reviewed together.',
          'Small business owners should also plan for the business: who can sign checks or run operations if the owner is unavailable, and what the operating agreement says happens to an owner\u2019s share.',
        ],
      },
      {
        heading: 'What to gather',
        bullets: [
          'A list of major assets and how each is titled',
          'Current beneficiary designations for retirement accounts and life insurance',
          'Names of the people you want to serve as executor, agent, and guardian',
          'Any existing will, trust, or business agreements',
        ],
      },
      {
        heading: 'Questions to ask the attorney',
        bullets: [
          'Is this a flat fee for a package of documents, and what is included?',
          'How do you handle signing, witnesses, and notarization?',
          'When should I update these documents?',
          'Do I need a trust, or will a will and beneficiary designations do?',
        ],
      },
      HOW_LEGALGRADS,
    ],
    faq: [
      { q: 'Do I need a lawyer to write a will?', a: 'Not always, but a will that does not meet your state\u2019s signing rules may not be valid. A lawyer makes sure the document is signed and witnessed correctly.' },
      { q: 'What is a power of attorney?', a: 'A document that lets someone you choose act for you, for example to manage finances or make health care decisions, if you cannot. Rules and forms vary by state.' },
      { q: 'How often should I review my estate plan?', a: 'After major life events such as marriage, divorce, a new child, a move to another state, or starting or selling a business.' },
    ],
    related: [{ href: '/specialties/family-law/', label: 'Family law' }, { href: '/specialties/start-a-business/', label: 'Business formation and LLCs' }, { href: '/find-lawyer/', label: 'Browse attorneys' }],
  },
  'family-law': {
    seoTitle: 'Family Law Attorneys: Agreements, Consultations, and Court Forms',
    metaDescription: 'How a family law attorney helps with consultations, agreements, and court forms, what to bring to a first meeting, and how to check an attorney license. Browse newly licensed attorneys.',
    h1: 'Family law attorneys',
    intro: 'Family law covers some of the most personal legal questions: marriage and divorce, custody and parenting time, support, and agreements between partners. A family law attorney explains your options under your state\u2019s rules and helps you prepare the right documents.',
    sections: [
      {
        heading: 'What a family law attorney can help with',
        bullets: [
          'An initial consultation to understand your options',
          'Prenuptial and postnuptial agreements',
          'Divorce and legal separation paperwork',
          'Parenting plans, custody, and support questions',
          'Reviewing settlement agreements before you sign',
          'Help completing court forms, including limited-scope help if you represent yourself',
        ],
      },
      {
        heading: 'Limited-scope help and court self-help',
        paragraphs: [
          'Many people handle part of a family matter themselves. Most states allow limited-scope representation, where a lawyer helps with one defined part, such as reviewing forms or a proposed agreement, while you handle the rest. Get the scope in writing.',
          'Many state courts run self-help centers with forms and instructions. A lawyer can explain how the forms apply to your situation. For agreements between partners, many states expect or encourage each person to have their own lawyer.',
        ],
      },
      {
        heading: 'What to bring to a first meeting',
        bullets: [
          'Any court papers you have received or filed, with their deadlines',
          'A short timeline of key dates',
          'A list of income, major assets, and debts',
          'Your goals and the questions that matter most to you',
        ],
      },
      {
        heading: 'Questions to ask the attorney',
        bullets: [
          'Do you offer limited-scope help, and what would it cover?',
          'How do you bill, and what retainer do you require?',
          'Which court handles this, and what are the next deadlines?',
          'Do you regularly handle matters like mine?',
        ],
      },
      HOW_LEGALGRADS,
    ],
    faq: [
      { q: 'Can I hire a lawyer for just part of my family case?', a: 'Often yes. Most states allow limited-scope representation for defined tasks such as reviewing forms or an agreement. Confirm the scope in writing.' },
      { q: 'Should both partners use the same lawyer for a prenup?', a: 'A lawyer can only represent one side. Many states expect or encourage each person to have independent advice. Ask a lawyer about your state.' },
      { q: 'What if I have a court deadline soon?', a: 'Contact an attorney or your court\u2019s self-help center right away, and bring the papers that show the deadline.' },
    ],
    related: [{ href: '/specialties/estate-planning/', label: 'Estate planning' }, { href: '/find-lawyer/', label: 'Browse attorneys' }, { href: '/how-it-works/', label: 'How LegalGrads works' }],
  },
  'consumer-rights': {
    seoTitle: 'Consumer Rights Lawyers: Billing Disputes, Refunds, and Demand Letters',
    metaDescription: 'How a consumer rights lawyer helps with billing disputes, refunds, debt collection questions, and demand letters, what to gather, and how to check an attorney license. Browse newly licensed attorneys.',
    h1: 'Consumer rights lawyers',
    intro: 'When a company overcharges you, refuses a refund, or a collector contacts you about a debt, the right letter at the right time can resolve it. A consumer rights lawyer explains the rules that apply and helps you put your claim in writing.',
    sections: [
      {
        heading: 'What a consumer rights lawyer can help with',
        bullets: [
          'Billing disputes and refund requests',
          'Credit card billing errors',
          'Debt collection letters and calls',
          'Demand letters that set out what you are owed and by when',
          'Defective products and repair disputes',
          'Deciding whether small claims court fits your dispute',
        ],
      },
      {
        heading: 'Rules that often apply',
        paragraphs: [
          'For credit card billing errors, federal law gives you a window to dispute the charge in writing with your card issuer. The Consumer Financial Protection Bureau explains the steps and deadlines. Federal law also limits what third-party debt collectors may do, and many states add their own protections.',
          'For smaller disputes, small claims court is designed for people without lawyers, and dollar limits vary by state. A lawyer can help you decide whether a demand letter, a complaint to a regulator, or small claims is the best next step.',
        ],
      },
      {
        heading: 'What to gather',
        bullets: [
          'Receipts, contracts, statements, and screenshots of the charge or listing',
          'A timeline of what happened and who you spoke with',
          'Copies of every letter or email you sent or received',
          'What you want: a refund, a repair, a corrected bill, or something else',
        ],
      },
      {
        heading: 'Questions to ask the attorney',
        bullets: [
          'Is a demand letter likely to help here, and what does it cost?',
          'What deadlines apply to my dispute?',
          'Would small claims court or a regulator complaint be faster?',
          'Do you charge a flat fee for a letter or bill by the hour?',
        ],
      },
      HOW_LEGALGRADS,
    ],
    faq: [
      { q: 'Do I need a lawyer to send a demand letter?', a: 'No, but a lawyer can make sure the letter is accurate, cites the right rules, and does not overstate your claim. Some disputes resolve after a lawyer\u2019s letter.' },
      { q: 'How do I dispute a credit card charge?', a: 'Contact your card issuer in writing within the dispute window. The Consumer Financial Protection Bureau publishes step-by-step instructions.' },
      { q: 'Can a lawyer help with small claims court?', a: 'Rules vary by state. Some small claims courts limit lawyers in the courtroom, but a lawyer can usually help you prepare.' },
    ],
    related: [SMALL_BIZ_GUIDE, { href: 'https://www.consumerfinance.gov/ask-cfpb/how-do-i-dispute-a-charge-on-my-credit-card-bill-en-61/', label: 'CFPB: how to dispute a credit card charge' }, { href: '/specialties/contracts/', label: 'Contracts' }],
  },
};
