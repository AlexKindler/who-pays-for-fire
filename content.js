/* Who Pays for Fire? The real rules behind each step, the economics ideas, the model's assumptions and the works cited.
   [[key]] in a rule points to a source below. game.js sorts the sources alphabetically and numbers them.
   MLA 9: when the organization that wrote a page also publishes the site, the entry starts with the title. */
(function () {
  'use strict';
  const SEEN = 'Accessed 26 Nov. 2026.';
  const link = url => `<a href="https://${url}" target="_blank" rel="noopener noreferrer">${url}</a>`;
  /* a section of the California Insurance Code, on the Legislature's own site */
  const ins = (key, sec) => ({ key, mla: `<i>California Insurance Code</i>. Section ${sec}. <i>California Legislative Information</i>, ${link('leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=INS&amp;sectionNum=' + sec)}. ${SEEN}` });
  /* a section of title 10 of the California Code of Regulations */
  const ccr = (key, sec) => ({ key, mla: `<i>California Code of Regulations</i>. Title 10, section ${sec}. <i>Legal Information Institute</i>, Cornell Law School, ${link('www.law.cornell.edu/regulations/california/10-CCR-' + sec)}. ${SEEN}` });
  const cdi = (key, title, date, path) => ({ key, mla: `“${title}” <i>California Department of Insurance</i>, ${date ? date + ', ' : ''}${link('www.insurance.ca.gov/' + path)}. ${SEEN}` });
  const ij = (key, author, title, date, path) => ({ key, mla: `${author ? author + ' ' : ''}“${title}” <i>Insurance Journal</i>, ${date}, ${link('www.insurancejournal.com/news/' + path)}. ${SEEN}` });
  /* one fire season on CAL FIRE's site. MLA files a title that starts with a number as if the number were spelled out. */
  const season = year => ({ key: 'cf' + year, sort: 'twenty twenty ' + year, mla: `“${year} Incident Archive.” <i>CAL FIRE</i>, California Department of Forestry and Fire Protection, ${link('www.fire.ca.gov/incidents/' + year)}. ${SEEN}` });
  const blaze = (key, name, date, slug) => ({ key, mla: `“${name}.” <i>CAL FIRE</i>, California Department of Forestry and Fire Protection, ${date}, ${link('www.fire.ca.gov/incidents/2025/1/7/' + slug)}. ${SEEN}` });

  const SOURCES = [
    ins('ins675-1', '675.1'), ins('ins678', '678'), ins('ins700', '700'), ins('ins790-035', '790.035'),
    ins('ins1063', '1063'), ins('ins1063-1', '1063.1'), ins('ins1070', '1070'), ins('ins1071-5', '1071.5'),
    ins('ins1763', '1763'), ins('ins1764-1', '1764.1'), ins('ins1765-1', '1765.1'),
    ins('ins1861-01', '1861.01'), ins('ins1861-05', '1861.05'),
    ins('ins2070', '2070'), ins('ins2071', '2071'), ins('ins10081', '10081'), ins('ins10094', '10094'), ins('ins10103-6', '10103.6'),
    ccr('ccr2644-4-8', '2644.4.8'), ccr('ccr2644-5', '2644.5'), ccr('ccr2644-9', '2644.9'), ccr('ccr2644-25-1', '2644.25.1'),
    ccr('ccr2695-5', '2695.5'), ccr('ccr2695-7', '2695.7'),

    cdi('cdicert', 'Certificate of Authority: California-Specific Instructions.', '', '0250-insurers/0300-insurers/0100-applications/certificate-of-authority/cert-of-authority-instructions/ca-specific-instruc.cfm'),
    cdi('cdireins', 'Commissioner Lara Issues Landmark Regulation to Expand Insurance Access for Californians amid Growing Climate Risks.', '30 Dec. 2024', '0400-news/0100-press-releases/2024/release065-2024.cfm'),
    cdi('sf17', 'Commissioner Lara Adopts Judge’s Ruling on State Farm Emergency Rates, Balancing Consumer Protections and Financial Solvency.', '13 May 2025', '0400-news/0100-press-releases/2025/release038-2025.cfm'),
    cdi('cdisf2026', 'California Takes Legal Action against State Farm after Investigation Finds Widespread Mishandling of LA Wildfire Claims.', '4 May 2026', '0400-news/0100-press-releases/2026/release019-2026.cfm'),
    cdi('safer2022', 'Commissioner Lara Enforces Nation’s First Wildfire Safety Regulation to Help Drive Down Cost of Insurance.', '17 Oct. 2022', '0400-news/0100-press-releases/2022/release076-2022.cfm'),
    cdi('cdi2026', 'Commissioner Lara Defeats Attempt to Undermine California Insurance Market.', '1 July 2026', '0400-news/0100-press-releases/2026/release022-2026.cfm'),
    cdi('eqdata', 'Earthquake Premium and Policy Count Data Call: Summary of 2025 Residential Totals.', '3 July 2026', '0400-news/0200-studies-reports/0300-earthquake-study/upload/EQEXP2025Summary.pdf'),
    cdi('fairfaq', 'FAQ: Recoupment of FAIR Plan Assessment by Admitted Insurers.', '11 Sept. 2025', '0250-insurers/0800-rate-filings/0200-prior-approval-factors/upload/FAQ-Recoupment-of-FAIR-Plan-Assessment-by-Admitted-Insurers.pdf'),
    cdi('sisgroups', 'FAIR Plan Growth Slows below 2% as California’s Insurance Market Continues to Show Signs of Recovery.', '3 Aug. 2026', '0200-industry/0105-alert/upload/FAIR-Plan-growth-slows-below-2-as-Californias-insurance-market-continues-to-show-signs-of-recovery.pdf'),
    cdi('cdiguide', 'Residential Insurance Guide for Homeowners and Renters.', 'Jan. 2026', '01-consumers/105-type/95-guides/03-res/res-ins-guide.cfm'),
    cdi('tracker', 'LA County Wildfire Claims Tracker.', '6 July 2026', '01-consumers/180-climate-change/Wildfire-Claims-Tracker.cfm'),

    ij('assess', 'Jergler, Don.', 'California Approves FAIR Plan Request to Assess Insurers $1B for Wildfire Claims.', '11 Feb. 2025', 'west/2025/02/11/811676.htm'),
    /* MLA starts a second work by the same author with three hyphens. The sort key keeps it filed under the author's name. */
    Object.assign(ij('kim', '---.', 'Incoming California Commissioner Kim to Review Lara’s Insurance Reforms.', '16 Nov. 2026', 'west/2026/11/16/892633.htm'), { sort: 'jergler, don. “incoming california commissioner kim to review' }),
    ij('moratorium', '', 'California Orders Insurance Nonrenewal Moratorium for 50,000 Following Dove Fire.', '13 Nov. 2026', 'west/2026/11/13/892491.htm'),
    ij('tokio', 'Lopez, Nadia.', 'California Sees Two More Property Insurers Withdraw from Market.', '18 Apr. 2024', 'west/2024/04/18/770680.htm'),
    ij('illinois', 'Amacher, Ezra.', 'Pritzker Signs Bills Giving Insurance Department Power to Overturn Rate Changes.', '7 Aug. 2026', 'midwest/2026/08/07/880751.htm'),
    ij('slagrowth', 'Gorshunov, Mikhail.', 'Viewpoint: California’s Surplus Lines HO Market Driven by Access, Not Wildfire Risk.', '1 Apr. 2026', 'west/2026/04/01/863961.htm'),
    ij('sfstop', '', 'State Farm Stops Taking New Applications for Business, Personal Lines P/C in California.', '27 May 2023', 'west/2023/05/27/722486.htm'),
    ij('merced', 'Ronayne, Kathleen.', 'California Seizes Small Insurer Merced P&amp;C Due to Wildfire Claims.', '2 Dec. 2018', 'west/2018/12/02/510765.htm'),

    season(2021), season(2022), season(2023), season(2024),
    blaze('palisades', 'Palisades Fire', '9 Apr. 2026', 'palisades-fire'),
    blaze('eaton', 'Eaton Fire', '6 Aug. 2026', 'eaton-fire'),

    { key: 'ambest', sort: 'ambest am best downgrades', mla: `AM Best. “AM Best Downgrades Credit Ratings of State Farm General Insurance Company.” <i>Business Wire</i>, 28 Mar. 2024, ${link('www.businesswire.com/news/home/20240328609308/en/AM-Best-Downgrades-Credit-Ratings-of-State-Farm-General-Insurance-Company')}. ${SEEN}` },
    { key: 'sla2023', mla: `Brown, Cliston. Testimony of the Surplus Line Association of California before the Assembly Insurance Committee. California State Assembly, 8 Mar. 2023, ${link('ains.assembly.ca.gov/sites/ains.assembly.ca.gov/files/SLA%20of%20CA%20Testimony%20March%208%202023%20%28002%29.pdf')}. ${SEEN}` },
    { key: 'sltax', mla: `“Broker Taxes &amp; Fees.” <i>Surplus Line Association of California</i>, ${link('www.slacal.com/resources/broker-taxes-fees')}. ${SEEN}` },
    /* State Farm moved its newsroom to www.statefarm.com. The old address, newsroom.statefarm.com/update-on-california, no longer opens. */
    { key: 'sfdrop', mla: `“State Farm General Insurance Company: Update on California.” <i>State Farm Newsroom</i>, State Farm, 20 Mar. 2024, ${link('www.statefarm.com/newsroom/news-releases/update-on-california')}. Accessed 28 Nov. 2026.` },
    { key: 'fairstats', mla: `“Key Statistics &amp; Data.” <i>The California FAIR Plan</i>, California FAIR Plan Association, ${link('www.cfpnet.com/key-statistics-data/')}. ${SEEN}` },
    { key: 'fairtable', mla: `“Policy Growth by Fiscal Year (Residential, Commercial and BOP Lines).” <i>The California FAIR Plan</i>, California FAIR Plan Association, Oct. 2026, ${link('www.cfpnet.com/wp-content/uploads/2026/10/CFP-5-yr-PIF-County-FY26-All-261020.pdf')}. ${SEEN}` },
    { key: 'fairfunds', mla: `“California FAIR Plan Takes Steps to Access Funds to Pay LA Fire Disaster Claims.” <i>The California FAIR Plan</i>, California FAIR Plan Association, 11 Feb. 2025, ${link('www.cfpnet.com/california-fair-plan-takes-steps-to-access-funds-to-pay-la-fire-disaster-claims/')}. ${SEEN}` },
    { key: 'recoup2025', mla: `Darmiento, Laurence. “California Insurers Set to Charge Homeowners for L.A. County Fire Costs.” <i>Los Angeles Times</i>, 22 Oct. 2025. <i>AOL</i>, ${link('www.aol.com/news/california-insurers-set-charge-homeowners-100000235.html')}. ${SEEN}` },
    { key: 'mealeys', mla: `“Watchdog Group Appeals Ruling That Permitted FAIR Plan Assessment Pass-Through.” <i>Mealey’s</i>, 1 Sept. 2026, ${link('www.mealeys.com/mealeys/articles/2520064')}. ${SEEN}` },
    { key: 'calmatters', mla: `Sumagaysay, Levi. “Insurers Say They’re Starting to Write New California Homeowner Policies, but How Many?” <i>CalMatters</i>, 23 Sept. 2026, ${link('calmatters.org/economy/2026/09/insurance-new-policies-progress/')}. ${SEEN}` },
    { key: 'sixnine', mla: `Rivard, Ry. “Insurance Companies in California Work Hard to Avoid Public Hearings over Rate Hikes.” <i>Voice of San Diego</i>, 5 Aug. 2019. <i>Consumer Watchdog</i>, ${link('consumerwatchdog.org/in-the-news/insurance-companies-california-work-hard-avoid-public-hearings-over-rate-hikes/')}. ${SEEN}` },
    { key: 'cwd2025', mla: `“Consumer Watchdogs Withdraw Policyholder Bill of Rights Ballot Measure in Armistice That Includes Withdrawal of Measure Repealing Insurance Reform Prop 103.” <i>Consumer Watchdog</i>, 2 Dec. 2025, ${link('consumerwatchdog.org/insurance/consumer-watchdogs-withdraw-policyholder-bill-of-rights-ballot-measure-in-armistice-that-includes-withdrawal-of-measure-repealing-insurance-reform-prop-103/')}. ${SEEN}` },
    { key: 'qbe', mla: `Recamara, Josh. “QBE to Exit US Home Insurance Market.” <i>Insurance Business</i>, 7 Sept. 2025, ${link('www.insurancebusinessmag.com/us/news/property/qbe-to-exit-us-home-insurance-market-548754.aspx')}. ${SEEN}` },
    { key: 'prop103text', mla: `Rosenfield, Harvey. “Text of Proposition 103.” <i>Consumer Watchdog</i>, 1 Jan. 2008, updated 1 June 2023, ${link('consumerwatchdog.org/insurance/text-proposition-103/')}. ${SEEN}` },
    { key: 'milliman', mla: `Evans, David, et al. “Wildfire Catastrophe Models Could Spark the Changes California Needs.” <i>Milliman</i>, 28 Oct. 2019, ${link('www.milliman.com/en/insight/wildfire-catastrophe-models-could-spark-the-changes-california-needs')}. ${SEEN}` },
    { key: 'naic', mla: `“U.S. Homeowners Insurance Rate Regulation.” <i>National Association of Insurance Commissioners</i>, Casualty Actuarial and Statistical Task Force, 26 June 2026, ${link('content.naic.org/sites/default/files/call_materials/homeowners-rate-regulation-presentation-naic.pdf')}. ${SEEN}` },
    { key: 'oh2022', mla: `Oh, Sangmin S., et al. “Pricing of Climate Risk Insurance: Regulation and Cross-Subsidies.” <i>Finance and Economics Discussion Series</i>, no. 2022-064, Board of Governors of the Federal Reserve System, Oct. 2022, ${link('www.federalreserve.gov/econres/feds/pricing-of-climate-risk-insurance-regulation-and-cross-subsidies.htm')}. ${SEEN}` },
    /* The website itself was written with an AI model. This is MLA's form for that: what was asked for, the tool, its version, its maker, when, and where. */
    { key: 'claude', mla: `“Website that models what an insurance company would do in the California regulatory environment” prompt. <i>Claude</i>, Fable 5.2 version, Anthropic, 24–28 Nov. 2026, ${link('claude.ai')}.` }
  ];

  /* The real rule behind each step. Short, plain, and every claim carries its source. */
  const RULES = {
    license: [
      'To sell insurance in California a company needs a certificate of authority from the Insurance Commissioner.[[ins700]] The law calls a company that holds one an admitted insurer. This game says licensed insurer.',
      'The legal minimum cushion to start is a few million dollars, and the Commissioner can ask for more.[[cdicert]] The law calls this money capital and surplus.',
      'A licensed insurer may charge only prices the Commissioner has approved in advance. Voters wrote that rule in 1988, in Proposition 103.[[ins1861-01]]',
      'Every licensed property insurer belongs to the FAIR Plan and shares its losses.[[ins10094]] It also belongs to the state’s guarantee fund, the association that pays claims when an insurer fails.[[ins1063]]',
      'A surplus lines insurer skips these rules. A broker may place a home with one only after a careful search of licensed insurers, and three refusals count as proof.[[ins1763]]'
    ],
    policy: [
      'Every fire policy sold in California must be at least as good for the customer as the state’s standard form.[[ins2070]] That form covers “all loss by fire” and lists no exception for wildfire.[[ins2071]]',
      'A home policy may leave fire out completely, but only with a warning in bold capitals that the customer signs.[[ins10103-6]]',
      'Insurers must offer earthquake coverage with every home policy.[[ins10081]] The customer can say no. Only about 15 in 100 home policies have it.[[eqdata]]',
      'The state’s guide for homeowners lists what a policy covers: the house, other structures, belongings, living costs while you are out of your home, and liability.[[cdiguide]]'
    ],
    price: [
      'Since Proposition 103, the Commissioner must approve a price before an insurer uses it.[[ins1861-01]]',
      'The rule is there to protect customers.[[prop103text]] By law a price may not be too high, too low or unfair to some customers, and the insurer must prove that an increase is justified.[[ins1861-05]]',
      'For catastrophes such as wildfire, the formula uses an average of at least 20 years of past losses.[[ccr2644-5]] When risk is rising, an average of the past runs behind it.[[milliman]]',
      'When a request on home or car insurance is more than 7% and a consumer asks in time, the Commissioner must hold a public hearing.[[ins1861-05]]',
      'Insurers often file for 6.9% to stay under that line.[[sixnine]]'
    ],
    customers: [
      'No law makes a company take every home that applies. In May 2023 State Farm General stopped accepting new applications for home insurance across California.[[sfstop]]',
      'Owners who cannot find a regular policy can buy basic fire insurance from the FAIR Plan, the insurer of last resort.[[fairstats]]',
      'The FAIR Plan is an association of every licensed property insurer. It is not a state agency, and no tax money pays its claims.[[fairfunds]]',
      'Since October 2022 a state rule has required insurers to give discounts for fire-safety work on a home, such as clearing brush and installing fire-resistant vents.[[safer2022]][[ccr2644-9]]'
    ],
    backup: [
      'Before 2025 California did not let home insurers count the cost of reinsurance in their prices. The state’s insurance department says every other state did.[[cdireins]]'
    ],
    years: [
      'In May 2023 State Farm General stopped accepting new applications for home insurance in California.[[sfstop]]',
      'In March 2024 it said it would stop renewing about 30,000 policies on homes and other property and about 42,000 on apartment buildings.[[sfdrop]]',
      'Homes that lose a regular policy often land in the FAIR Plan. It held 698,307 policies by September 2026, more than two and a half times as many as four years earlier.[[fairstats]]'
    ],
    fire: [
      'An insurer must acknowledge a claim within 15 days.[[ccr2695-5]] It must accept or deny the claim within 40 days of getting proof, and pay within 30 days of saying yes.[[ccr2695-7]]',
      'The state can fine an insurer up to $5,000 for each unfair claims act, or $10,000 if the insurer did it on purpose.[[ins790-035]]',
      'By July 2026 owners had filed 41,727 claims from the Los Angeles fires, and insurers had paid $25.2 billion.[[tracker]]',
      'In May 2026 the Department of Insurance accused State Farm General of mishandling Los Angeles fire claims. It said examiners found 398 violations in 114 of the 220 claims they sampled. These are accusations, and the next step is a public hearing before a judge.[[cdisf2026]]'
    ],
    bill: [
      'Every licensed property insurer belongs to the FAIR Plan.[[ins10094]] When the plan needs more money to pay claims, it bills its members by the market share each had two years earlier.[[fairfunds]]',
      'So a company that has shrunk in those two years is still billed on its older, larger share.[[fairfaq]]',
      'On February 11, 2025, the Commissioner approved a $1 billion bill, the first in more than 30 years. Insurers may ask to collect half of it from their own customers.[[assess]]',
      'The fees were small for each home. State Farm General asked for one that averaged $58 on a standard home policy, spread over two renewals.[[recoup2025]] The state says the median fee for homeowners was $28 a year.[[cdi2026]]',
      'A consumer group sued to stop the fees. In 2026 a Los Angeles judge ruled for the Commissioner,[[cdi2026]] and the group appealed.[[mealeys]]'
    ],
    cross: [
      'The first five roads are open under today’s law. Each road’s own page shows the rule behind it.',
      'The sixth road is a what-if. Only the voters can end price approval, and a measure to do it was filed for the 2026 ballot and then withdrawn.[[cwd2025]]'
    ],
    'road-stay': [
      'Every filing meets the same formula, built on an average of at least 20 years of past catastrophe losses.[[ccr2644-5]]',
      'A request above 7% can be forced into a public hearing.[[ins1861-05]] Many insurers file for 6.9%.[[sixnine]]',
      'State Farm General asked for 22% on home policies after the Los Angeles fires. In May 2025 the Commissioner allowed 17%, and required $400 million from its parent company.[[sf17]]'
    ],
    'road-retreat': [
      'An insurer must give a customer at least 75 days’ notice before it refuses to renew a policy.[[ins678]]',
      'After a declared wildfire emergency, insurers may not cancel or refuse to renew a home policy for one year in ZIP codes inside or next to the fire, when the only reason is that the home is in an area where a wildfire burned.[[ins675-1]]',
      'A customer whose home was a total loss in a declared disaster must be offered at least two more yearly renewals.[[ins675-1]]',
      'The state says these freezes covered more than 1.2 million homeowners in 2025.[[moratorium]]'
    ],
    'road-leave': [
      'To leave, an insurer applies to the Commissioner to withdraw and hands back its certificate of authority.[[ins1070]]',
      'First it must take care of its promises. Its California policies must be taken over by another licensed insurer or ended under their own terms.[[ins1071-5]]',
      'Each customer must get at least 75 days’ notice,[[ins678]] and each policy runs until its renewal date. A withdrawal generally takes a year to complete.[[qbe]]',
      'FAIR Plan bills follow the market share an insurer had two years earlier,[[fairfunds]] so a company that pulls back is still billed on its older, larger share.[[fairfaq]]',
      'In 2024 Tokio Marine America and Trans Pacific told the state they would withdraw, ending 12,556 policies.[[tokio]]'
    ],
    'road-side': [
      'A surplus lines insurer is not licensed by California. It must be licensed in its home state and hold a cushion of at least $45 million.[[ins1765-1]]',
      'A broker may place a home with one only after a careful search of licensed insurers. Three refusals count as proof.[[ins1763]]',
      'The customer signs a notice that the insurer is not licensed by California and that no guarantee fund will pay if it fails.[[ins1764-1]]',
      'The customer also pays a 3% state tax and a 0.18% stamping fee.[[sltax]]',
      'FAIR Plan bills go to its members, the licensed insurers.[[assess]]',
      'Brokers placed about 25,000 surplus lines home policies in 2021.[[sla2023]] The count passed 300,000 in 2025.[[slagrowth]]'
    ],
    'road-deal': [
      'Since December 2024 an insurer may price with a wildfire computer model.[[ccr2644-4-8]] Since January 2025 it may also count the cost of reinsurance, at a standard level the state sets.[[ccr2644-25-1]]',
      'Both come with a promise. Within two years the insurer’s share of home policies in distressed areas must reach 85% of its share of the whole state, or it must grow there by 5%. An insurer that breaks the promise must file again without the model.[[ccr2644-4-8]]',
      'Distressed areas are fire-prone ZIP codes and counties on a state list. One test is that 15% or more of insured homes in the ZIP code are in the FAIR Plan.[[ccr2644-4-8]]',
      'The Commissioner still approves every filing, and a request above 7% can still be forced into a hearing.[[ins1861-05]]',
      'By August 2026, 11 home insurance groups had signed up.[[sisgroups]] The state had not yet said how many new policies they had written,[[calmatters]] and the incoming commissioner plans to review the program.[[kim]]'
    ],
    'road-open': [
      'Proposition 103 lets the Legislature change it in only two ways. One is a two-thirds vote of each house, and only to carry out the law’s own goals. The other is a law that the voters approve. So ending price approval would take a vote of the people.[[prop103text]]',
      'A measure to repeal Proposition 103 was filed for the 2026 ballot and withdrawn in December 2025.[[cwd2025]]',
      'State rules for home insurance prices range from approval in advance, as in California, to no filing at all.[[naic]]',
      'Illinois moved toward more review. Laws signed in August 2026 let its insurance department check home and car insurance prices and object to ones it finds too high, from July 2027.[[illinois]]',
      'A study published by the Federal Reserve Board found that prices track risk least in the states where raising them is hardest, and that insurers make up some of the difference with higher prices in other states.[[oh2022]]'
    ]
  };

  /* The economics idea each step puts into practice: [name, one or two plain sentences]. */
  const IDEAS = {
    price: ['Price ceiling', 'A legal maximum price. The state’s formula acts like one whenever the most it allows is less than the home’s real cost.'],
    open1: ['Cross-subsidy', 'One group pays more than its own cost so that another can pay less. Your valley customers now carry the forest’s edge.'],
    open0: ['Shortage', 'When a price is held below cost, sellers offer less than buyers want. Here the missing product is fire insurance.'],
    backup: ['Risk pool', 'Many households pay in a little so the few with a loss can be paid a lot. It works when losses are scattered. A wildfire breaks that rule, because it hits a whole neighborhood at once.'],
    bill: ['Cross-subsidy', 'One group pays more than its own cost so that another can pay less. The FAIR Plan bill sends part of the losses at the forest’s edge to homes far from any fire.'],
    cross: ['Trade-off', 'Getting more of one good thing means giving up some of another. Watch three things on any road: low prices, insurance for everyone who wants it, and a company that stays solvent, which means it can pay what it owes.']
  };

  /* How the model works: [piece, what it does, real or assumed]. */
  const METHOD = [
    ['Your company', '100,000 homes on day one: 75,000 in the valley at $1,400 a year and 25,000 at the forest’s edge at $2,000, with a $150 million cushion. That is about 1.2% of California’s insured homes.', 'Invented, and sized to keep the numbers easy to follow.'],
    ['What a home costs you', 'Everyday claims of $700 a year in the valley and $800 at the forest’s edge. Expected wildfire losses of $60 and $900 in an average year. Running the company takes 28 cents of each premium dollar, and the profit target is 5 cents. The game’s real cost of a home is the price that covers all of this: everyday claims, the expected fire loss and the net cost of backup, divided by 0.67. A home priced at about 93% of its real cost breaks even in an average year.', 'Assumed.'],
    ['Rising costs', 'Everyday claims grow 4% a year. Expected wildfire losses grow 5% a year.', 'Assumed.'],
    ['The state’s formula', 'The allowed price is everyday claims plus a 20-year average of past wildfire losses, divided by the same 0.67. That average starts at 73% of the true risk. Each year it moves one-twentieth of the way toward that year’s wildfire losses, so one year as bad as 2025 can lift it to today’s risk. The formula never allows more than the real cost. The game never makes you cut a price, so the valley price stays at $1,400 until costs catch up with it.', 'The 20-year rule is real.[[ccr2644-5]] The 73% starting point is assumed.'],
    ['Hearings', 'A request above 7% is approved a year late. One filing can ask for 40% at most, even when the formula allows more.', 'The 7% line is real.[[ins1861-05]] The one-year delay is a simplification, and the 40% limit is assumed.'],
    ['Fire seasons, 2021 to 2025', 'Scripted as active, quiet, quiet, active, then the Los Angeles fires at 7 times a normal year.', 'The order of the seasons is real.[[cf2021]][[cf2022]][[cf2023]][[cf2024]] Their sizes are assumed.'],
    ['Fire seasons, 2026 to 2030', 'A weighted wheel: quiet 70% of the time (0.2 times a normal year), active 20% (1.5 times), severe 8% (4 times), catastrophic 2% (12 times). A new visit always starts with the same five spins: quiet, quiet, active, severe, active. Try another road and Start over replay them, so that choices can be compared. Same road, new fire seasons draws new ones.', 'Assumed. The game spins for 2026 too, even though that season has now happened.'],
    ['Backup (reinsurance)', 'Pays half or 80% of the wildfire claims above a normal year’s total. It costs 1.4 times what it is expected to pay back. After every severe or catastrophic year, 2025 included, that price rises 30%, and the extra fades by a fifth in each calmer year.', 'Assumed.'],
    ['Customers', 'The valley grows 2% a year. The forest’s edge grows 5% a year while you sell there and shrinks 5% a year when you close. A one-year price increase above 5% makes customers leave. At the forest’s edge 1.5% of them go for every 10 points above 5%, up to 30%, and the game counts them as homes that gave up insurance. In the valley 4% go for every 10 points and move to other insurers. The game does not follow valley homes once they leave you, on any road.', 'Assumed.'],
    ['FAIR Plan homes', 'Starts at about 240,000 in 2021, counting each FAIR Plan policy as a home. Eight in ten homes you turn away land there. Four in ten of your new forest-edge customers come out of it, but in one year no more than a fifth of the homes above 150,000 can leave. The game treats those last 150,000 as homes no regular insurer will take. The count assumes every insurer copies your choices.', 'The starting count is worked out from the FAIR Plan’s own table, which shows 273,346 policies in September 2022 after 13% growth that year.[[fairtable]] The rest is assumed, the floor of 150,000 included.'],
    ['FAIR Plan bills', 'When a fire year is more than 3 times normal, the plan runs short. A licensed company is billed 1.2% of the shortfall, its share of the market in 2021, whatever its size that year. At step 8 you choose whether to pass half of the bill to your customers, and that answer holds for later bills. The plan’s loss per home follows your own forest-edge loss, so your hardening program lowers it too.', 'The rules are real.[[ins10094]][[assess]] The sizes are tuned so that 2025 comes to about $1 billion when insurers have stopped selling at the forest’s edge and run no hardening program. The real bill follows the market share of two years earlier.[[fairfunds]]'],
    ['Home hardening', 'The program gives 3% off at the forest’s edge. For each year the program runs, fire losses there fall by another 3.5%, up to 25% in all.', 'Assumed. In real life a 2022 rule requires discounts like this,[[safer2022]] and the game leaves the choice to you.'],
    ['Slow claims', 'Fines and lawsuits add 5% to the wildfire claims, and 4% of customers leave.', 'The deadlines and fines are real.[[ccr2695-7]][[ins790-035]] The sizes are assumed.'],
    ['Nonrenewal freeze', 'On the retreat road, in the year after a severe or catastrophic fire year, 2025 included, the freeze blocks 40% of the nonrenewal notices you send.', 'The one-year rule is real.[[ins675-1]] The 40% share is assumed. That section does not say how the freeze treats a company that is leaving the state, so the game leaves it out of that road.'],
    ['Leaving California', 'Every customer gets a notice, and each policy ends on its renewal date. In that last year you keep half of the premiums and half of the claims, and you pay your full share of any FAIR Plan bill.', 'The notice and the year-long exit are real.[[ins678]][[qbe]] The half is a simplification.'],
    ['The reform deal', 'With the promise to keep selling, the allowed price uses today’s fire risk and the net cost of backup.', 'The rules are real and simplified.[[ccr2644-4-8]][[ccr2644-25-1]] The real allowed price comes from a state-reviewed model and a standard backup cost, and the real promise is counted in policies.'],
    ['Deregulation and the side door', 'You charge your real cost plus a markup you choose, and each 10% of markup sends 5% of customers to rivals. Through the side door you lose every valley customer and pay no FAIR Plan bills.', 'Deregulation is a what-if. The surplus lines rules are real.[[ins1763]][[ins1765-1]] In the game the FAIR Plan bills stop at once. The real rule, which bills on the share held two years earlier, is left out.'],
    ['Cushion warning and emergency increase', 'The first time you start a year after 2025 with a cushion below $40 million, the game stops and offers a choice. This happens once in a game. On the stay, retreat and reform-deal roads one choice is an emergency increase of up to 17% on every policy. The state stops it at your real cost, and a request still waiting on a hearing shrinks by what was allowed. As a condition, your investors add $25 million to the cushion.', 'Modeled on State Farm General in 2025, when the state allowed 17% on home policies and required $400 million from the parent company.[[sf17]] The $40 million line, the stop at real cost and the $25 million are assumed.'],
    ['Investment income', 'The cushion earns 3% a year.', 'Assumed.'],
    ['1,000 futures', 'Each road is replayed from your own 2025 with 1,000 sets of fire seasons drawn from the wheel. Your road uses your plan, the others a typical plan, and none takes an emergency move.', 'A simulation of this model. It compares the roads and predicts nothing.'],
    ['The three lights', 'Affordable is green when the forest-edge price is up 55% or less since 2021, yellow up to 90% and red above that, or when you no longer sell. Available is green when the FAIR Plan holds 300,000 homes or fewer, yellow up to 700,000 and red above that, or when your company fails. Solvent is green when the road goes broke in fewer than 8 of 100 futures, yellow below 25 and red from 25. It reads Rescued, and is never green, when your investors had to add money. If you left California it is yellow and reads Only by leaving, and if the company failed it is red, whatever the futures say. The first two lights judge your own game, and the third judges the 1,000 futures.', 'Assumed.']
  ];

  window.WPF_CONTENT = { SOURCES, RULES, IDEAS, METHOD };
})();
