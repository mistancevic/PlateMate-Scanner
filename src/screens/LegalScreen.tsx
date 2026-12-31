import { Mark, APP_NAME } from "../components/Mark";
import { CertList } from "../components/Certs";
import { VERSION_LINE } from "../version";

// The pages the law asks for, readable without signing in: /impressum, /privacy, /disclaimer, /about.
// Not legal advice; a lawyer's half hour before anyone beyond friends joins. The street address waits for an address service.
export type LegalPage = "impressum" | "privacy" | "disclaimer" | "about";
export const LEGAL_PATHS: Record<string, LegalPage> = { "/impressum": "impressum", "/privacy": "privacy", "/datenschutz": "privacy", "/disclaimer": "disclaimer", "/about": "about" };
export const legalPageFromPath = (path: string): LegalPage | null => LEGAL_PATHS[path.replace(/\/+$/, "") || "/"] ?? null;

const OPERATOR = {
  name: "Milan Stancevic",
  city: "80689 München",
  country: "Germany",
  email: "hello@chefmealan.com",
};

export function LegalScreen({ page, back }: { page: LegalPage; back: () => void }) {
  const nav = (
    <nav className="legal-nav">
      {(["about", "impressum", "privacy", "disclaimer"] as LegalPage[]).map((p) => (
        <a key={p} href={`/${p}`} className={p === page ? "on" : ""}>{{ about: "Who's behind it", impressum: "Impressum", privacy: "Privacy notice", disclaimer: "Disclaimer" }[p]}</a>
      ))}
    </nav>
  );
  return (
    <div className="legal">
      <header className="l-top">
        <div className="l-brand"><Mark size={30} color="var(--brand)" /><b>{APP_NAME}</b></div>
        <button className="pill pill-small" onClick={back}>Back to the app</button>
      </header>
      {nav}
      {page === "about" && (
        <article>
          <h1>Who's behind Chef Mealan</h1>
          {/* board B, 12 October 2026: the product role first, then the coaching after hours */}
          <p><b>Chef Mealan is built and run by {OPERATOR.name} in Munich. Product and recipe builder, and the maker of Chef Mealan.</b></p>
          <p>Milan is a senior product manager with about 20 years in B2B and B2B2C software, and the founder of several startups and agencies. One of the startups, an event planner app, was acquired. He designs and builds Chef Mealan with AI, from the first sketch to every release.</p>
          <p>After hours, Milan is a certified fitness and nutrition coach, known to his clients as Coach Milan. He cooks every day for himself and his family. The recipes he has cooked are marked From the kitchen; the numbers come from labels and food tables.</p>
          <p>In Chef Mealan, a calculator calculates the numbers, the AI reads labels and talks, and you and your coach decide. Chef Mealan is being tested by a small group right now; most people join with a code from their coach.</p>
          <p>Milan is also the author of Worth Building, a product playbook.</p>
          {/* DT266 (0.3.116, board Stories197): the six certifications, one under another, with one line each */}
          <CertList />
          <div className="about-links"><a href="/built">How Chef Mealan is built</a><a href="/built#books">Worth Building</a><a href="https://www.linkedin.com/in/milanstancevic" target="_blank" rel="noreferrer">Milan on LinkedIn</a></div>
          <p>Questions, feedback, a code: <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>.</p>
        </article>
      )}
      {page === "impressum" && (
        <article>
          <h1>Impressum</h1>
          <p className="small muted">Angaben gemäß § 5 DDG (formerly § 5 TMG)</p>
          <p>{OPERATOR.name}<br />{OPERATOR.city}<br />{OPERATOR.country}</p>
          <p>E-Mail: <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a></p>
          <p>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV: {OPERATOR.name}, {OPERATOR.city}.</p>
          <h2>Haftung für Inhalte</h2>
          <p>Die Inhalte dieser Seiten wurden mit größter Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte, insbesondere der von einem KI-Modell gelesenen Nährwerte, kann keine Gewähr übernommen werden. Nährwerte sind Schätzungen; maßgeblich ist die Angabe auf der Verpackung.</p>
          <h2>Streitschlichtung</h2>
          <p>Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
        </article>
      )}
      {page === "privacy" && (
        <article>
          <h1>Privacy notice</h1>
          <p className="small muted">GDPR Articles 13 and 14 · Datenschutzerklärung · Last updated 31 December 2026 (your plan of meals is kept in your account; a report when stored data goes wrong, section 7; the Bin: what you delete stays 30 days; which days you opened the app, for your coach; plates kept as Served; where the data sits: Belgium, photos in Frankfurt; the waiting list; accounts nobody uses; signed out after 30 days; Google Calendar and busy times; a second screen while cooking; Travel mode; voice in cook mode; step pictures; daily backups kept 30 days; product search on Open Food Facts; what goes to Gemini with each request; your private part; Your summary and your coach)</p>
          <h2>1. Who is responsible</h2>
          <p>{OPERATOR.name}, {OPERATOR.city}, {OPERATOR.country}. <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>. No data protection officer is appointed; the pilot is below the thresholds that require one.</p>
          <h2>2. What Chef Mealan keeps, and why</h2>
          <ul>
            <li><b>Account.</b> How you sign in: with Google (name, email, user ID), or with your email and a link we send you (email, user ID), so the app knows it is you, and the date you confirmed that you're 18 or over. The sign-in email is sent by Firebase Authentication, from chefmealan.com. Legal basis: the contract, Art. 6(1)(b).</li>
            <li><b>How to, in the beta.</b> Which situations under How to you tried, on which day, and what you wrote under Didn't work, with the app's version. Coach Milan sees it, to help you and to fix what did not work. It goes with the account. Legal basis: legitimate interest, Art. 6(1)(f); you can object by email.</li>
            <li><b>Body data.</b> Female or male (the formulas differ), birth year, height, weight, body fat if you give it, and the weigh-ins you add. Used only to calculate your numbers and show your trend to you and your coach. This is health data; it is kept only after you agree on the profile, Art. 9(2)(a), and you can withdraw by deleting it or the account.</li>
            <li><b>Your declarations.</b> What you tick under "Is any of this true for you?", allergies and intolerances, with the date, so Chef Mealan steps back where it should. Health data, same basis, same withdrawal.</li>
            <li><b>Your foods, plates, cards and photos.</b> What you scan, build, cook and rate, and the photos of packs and plates you take or pick from your phone. A plate photo you take or pick to explore can be of someone else's plate (a friend's meal at a restaurant, a plate online): it is kept with your recipes under Served, with its photo, the foods read from it and the name and note you type, which can name a person or a place. It is logged as your meal only when you tap I ate this, and it is never offered to members or on a public page. Remove deletes it. Legal basis: the contract.</li>
            <li><b>The coach link.</b> Which coach you joined, what you chose to share with them, and what they sent you. Your coach sees the cards you share, the goal, and that you ticked a situation and when, never the words you typed. Your coach also sees your week: each day, the meals planned against the meals eaten, with their names, PD and kcal, and your weigh-ins, and your measured burn: what you ate on full days, what your weight line did, and the result. Your coach sees on which days you opened the app, and when you last did something in it (logged a meal, changed your plan, weighed in, answered a note). Your coach's notes and your replies are kept with your account. Legal basis: the contract.</li>
            <li><b>Your private part.</b> Your body data, your health answers and allergies, every declaration, your foods, plates, notes, your plan of meals and where you shop are kept in a part of your account only you can open; the database's rules enforce it, not only the app's screens. Your coach's part holds what your coach sees: your week, your goal and its numbers, your weigh-ins as a trend in percent of your weight (in kilograms only when you share your body data on Your summary), and which health situation you ticked and when. A coach can change only the coach's things on your account: your goal, the formula, notes, the check-in day, the answer on your numbers and the confirmation of Chef Mealan's chat. Our server reads your private part only to keep Chef Mealan safe for you: that you're 18 or over, your allergies and the situations you ticked.</li>
            <li><b>Your summary, and what your coach sees of it.</b> Your summary puts your answers in one place. With a coach, you choose, part by part, which parts your coach sees: goal and numbers, your day, how you eat, your training week and where you shop and cook are on until you switch them off; what you eat, alcohol, your own words, your allergies and your body data are off until you switch them on. Allergies and body data are health data: switching them on is your consent, dated, Art. 9(2)(a), and you withdraw it by switching them off. Your coach sees the shared parts as they are today, with what changed and when; a change to a part you don't share never reaches your coach. Switching a part off removes it and its past changes from what your coach sees; leaving your coach or deleting your account removes it all. A PDF your coach saves is your coach's own copy. Legal basis: the contract, Art. 6(1)(b), and for health data your consent.</li>
            <li><b>A request to join, from the home page.</b> Your name, your email, what you wrote, and a mobile number if you give one, so Coach Milan can send you a personal code. The number is used only to message you on WhatsApp or by text about joining; a WhatsApp chat runs under WhatsApp's own terms. Legal basis: your request, Art. 6(1)(b). Deleted with your account, or when you ask by email.</li>
            <li><b>Recipes you share with members.</b> When you tap Share with members on a recipe, every member of Chef Mealan can see its name, foods, amounts, steps, kitchen and the cover you picked, calculated for their own day. Your first name goes with it only when you switch Show my first name on; it is off until you do. Never your notes, ratings, other photos or anything you declared. Take it back removes it; a copy a member already kept stays theirs. Coach Milan, who runs the pilot, can take a shared recipe down. Legal basis: the contract, Art. 6(1)(b).</li>
            <li><b>Pictures drawn by Chef Mealan.</b> A recipe you keep without a photo gets one drawn picture, made from its name, foods and amounts, labelled Drawn by Chef Mealan. The picture stays with your recipe. Our server keeps only which recipes got one and how many were drawn each day, to hold the limits. Legal basis: the contract.</li>
            <li><b>The waiting list, from the home page.</b> Your email and which fits you (you have a coach, you are a coach, you train on your own), used for one email when Chef Mealan opens to everyone, nothing else. Legal basis: your consent, Art. 6(1)(a), given with the tick; leave the list at any time by writing to hello@chefmealan.com. Deleting an account with the same email removes it too.</li>
            <li><b>Book sign-ups, from How Chef Mealan is built.</b> Your email and the books you picked, used for one email when a book is out, nothing else. Legal basis: your consent, Art. 6(1)(a); withdraw by email at any time.</li>
            <li><b>A pilot log.</b> What you tapped in the app (a mix shown, a tip taken), with no photos and no free text, to improve the pilot. Legal basis: legitimate interest, Art. 6(1)(f); you can object by email.</li>
          </ul>
          <h2>3. Where it is, and who processes it</h2>
          <ul>
            <li><b>Google Cloud, in the EU: Belgium and Frankfurt.</b> The app runs on Cloud Run and your data sits in Firestore, both in Belgium (europe-west1); your photos are image files in Firebase Storage in Frankfurt (europe-west3); sign-in is Firebase Authentication, which also sends the sign-in link to an email account. Only you can open your photos; your coach sees a plate's photo only when you share that card. Google Ireland Ltd is the processor under its Cloud data processing terms.</li>
            <li><b>Google Gemini API.</b> When you scan a label, take or pick a photo of a meal, or write to Chef Mealan, the photo or the text is sent to Google's Gemini API to be read, and the answer comes back. For a drawn cover, the recipe's name, foods and amounts are sent, and a picture comes back. So that every suggestion is safe and fits you, the request also carries, with no name, email or account id: your allergies and intolerances and the health situations you ticked (health data, Art. 9(2)(a), on your consent), your goal's numbers, how you eat (your diet, carbs and fat, how often you drink, where you eat, work travel, wake-up and bedtime, your work hours, and while Travel mode is on, the place and the kind of kitchen you have there), your taste chips and own words, your kitchens and what you cook with, and, for Chef's review of your plates, the notes on those cards. Chef Mealan uses the paid Gemini API: under its terms, Google does not use that content to train its models.</li>
            <li><b>Open Food Facts.</b> A barcode you scan is looked up there, and so are the words you type when you search for a product, with your country so the right shop's products come first. Neither is personal data; nothing else is sent, no name, email or account id.</li>
            <li><b>Your browser's speech service, in cook mode.</b> Only when you turn voice on while cooking: your browser turns what you say into words, Google in Chrome, Apple in Safari, under their own terms, and the phone's own voice reads the steps. Chef Mealan keeps no recordings. Only a question you start with the word Chef, or type, goes to Gemini, with the recipe, the step and the amounts you cook. Say what you have, on the Plate, sends the foods you named as words. Buttons only turns the voice off.</li>
            <li><b>A second screen while cooking.</b> When you tap Use another screen, a cooking session is kept on our server for at most 6 hours: the recipe's name, its steps and the foods with their amounts, nothing about you. The phone or tablet that joins with the code sees only that. Chef, look on that screen sends one photo of the pan to Gemini with the step; the photo is not kept.</li>
            <li><b>Google Calendar, only if you connect it.</b> On Me, Google Calendar, Chef Mealan asks Google for one right: to create a calendar of its own, called Chef Mealan, and manage the events in it. It writes the next 14 days of your plan there, the kinds you choose: meals, cooking, training, shopping, and if you turn them on, weigh in and check-in. An event has a name, a time and a link to that day in the app; never calories, protein, your goal or health data. It never reads or changes your other events. Google's access lasts about an hour after you tap, and stays on your phone; we keep no Google key on our server. If you also turn on Read when I'm busy, Google gives the app the times you are busy in your main calendar, for the next 14 days: busy and free only, never titles, people or places. Those times stay on your phone; they are not sent to our server, your coach or Gemini. A Chef Mealan meal you move in Google Calendar is read back from the Chef Mealan calendar, so the app can take the new time. Turn it off on the same page, and choose to remove the calendar or keep it. Deleting your account removes it too. The calendar is part of your Google account, under Google's terms.</li>
            <li><b>Pictures for the steps, Beta.</b> A picture you add to a step is stored like your other photos, as a file only you can open. It is not shared with members or published. Delete the recipe or the account, and it goes too.</li>
            <li>No advertising, no analytics beyond the pilot log above and the visit counts in section 7, no sale or sharing of your data with anyone else.</li>
          </ul>
          <h2>4. How long</h2>
          <p>While your account exists. Delete the account, from Menu, Account, and everything goes: profile, declarations, foods, cards, photos, recipes, the recipes you shared with members, the sign-in. Once a day the database is backed up by Google, in the same location in Belgium, and each backup is deleted after 30 days, so after you delete your account your data leaves the backups within 30 days. A backup is only ever used to restore the app after a failure. When the photos moved into image files in October 2026, their old copies in the database stayed for 30 days, then were removed.</p>
          <p><b>What you delete.</b> A recipe, a food or a meal you delete goes to the Bin, in the Menu, and stays there for 30 days with its photos, on your phone and in your account, so you can bring it back. After 30 days it is removed from both. Tap Delete for good or Empty the bin, and it is removed at once. Delete the account, and the Bin goes with it.</p>
          <p><b>An account nobody uses.</b> When you have not opened Chef Mealan for 12 months, the account and everything in it is deleted, the way Delete my account does it. No email before it. Open the app once and the 12 months start again. The last time you opened the app is the last time Google's sign-in saw your account.</p>
          <p><b>Signed out after 30 days.</b> When a phone has not opened the app for 30 days, the app signs you out on that phone and clears it. Nothing is lost: your data is in your account, and it is back when you sign in.</p>
          <h2>5. Your rights</h2>
          <p>Access, rectification, erasure, restriction, portability and objection, Art. 15 to 21. In the app: Menu, Account, Export my data gives you everything as one file; Delete my account removes it. By email: {OPERATOR.email}. You may complain to a supervisory authority; for Bavaria that is the Bayerisches Landesamt für Datenschutzaufsicht (BayLDA), Ansbach.</p>
          <h2>6. Age</h2>
          <p>Chef Mealan is for people 18 and over, because the AI it uses is only allowed for adults. You confirm your age when you first sign in. If we learn that an account belongs to someone under 18, we close it and delete its data.</p>
          <h2>7. Cookies, storage and counting</h2>
          <p>No tracking cookies. The browser keeps your sign-in session and a local copy of your data so the app works offline; both are cleared when you sign out or delete the account.</p>
          <p><b>Counting visits.</b> We count visits to chefmealan.com per day: how many people open a page, use the calculator or tap Try Chef Mealan. We set no cookie, and we store no IP address or visitor ID with these counts, so a count can't be traced back to you. We do this to know whether the site works (legitimate interest, Art. 6(1)(f) GDPR).</p>
          <p><b>How the pilot is used.</b> In the app, the pilot log (for example, a meal saved or a label read) goes to our server in Belgium with your member number, not your email. It contains no free text, photos or food names. We keep it for 12 months, and we delete it with your account.</p>
          {/* DT357, release 2 (0.3.207, AC14) */}
          <p><b>When stored data goes wrong.</b> If the app cannot read a stored record and sets it aside, it tells our server. Once a day it also sends how many recipes, foods and meals your phone holds, so we notice when records go missing. A report holds the app's version, the kind of problem, the counts, and your account, so the owner can see which account it was and help. The daily one also says if your phone still had its own copy when the app opened. It never holds what a record contains: no food, no recipe, no photo. We keep these reports for 90 days, and we delete them with your account.</p>
          <h2>8. Automated decisions</h2>
          <p>Chef Mealan is an AI chef. It suggests; it does not decide anything with legal or similar effect on you. Whether Chef Mealan's chat is on for an account follows the rules on the profile and, for one declared situation, your coach's confirmation, which a person makes.</p>
        </article>
      )}
      {page === "disclaimer" && (
        <article>
          <h1>Disclaimer</h1>
          <p><b>Chef Mealan is an AI chef, not a doctor, dietitian or therapist.</b> It can be wrong. A number it reads from a label is an estimate until you check it against the pack; a plate it suggests is a chef's suggestion, not a prescription.</p>
          <p><b>Not medical advice.</b> Nothing in Chef Mealan diagnoses, treats or prevents a condition. If you are pregnant or breastfeeding, have diabetes or take insulin, have an allergy or an intolerance, take medication that affects food, or have or had a difficult relationship with eating, the app steps back and names who to talk to; that person's advice comes first. In an emergency, call 112.</p>
          <p><b>Numbers.</b> Calories, protein and the rest come from the pack, a database, or a reading by the model; the arithmetic is code. Daily numbers are calculated from what you entered on the profile with a standard formula and are a starting point, not a prescription.</p>
          <p><b>Allergens.</b> Chef Mealan checks a food's name and its label lines against what you declared. It cannot see what a label does not say, and it never replaces reading the pack. If you have a serious allergy, read every pack.</p>
          <p><b>Your coach.</b> What a coach sets or sends is the coach's; the app carries it.</p>
        </article>
      )}
      <footer className="l-foot"><span>© 2026 {OPERATOR.name} · <a href="/impressum">Impressum</a> · <a href="/privacy">Privacy</a> · <a href="/disclaimer">Disclaimer</a> · <a href="/about">Who's behind it</a> · {VERSION_LINE}</span></footer>
    </div>
  );
}
