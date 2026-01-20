import 'dotenv/config';
import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';
import nodemailer from 'nodemailer';
import OpenAI from 'openai';

// --- CONFIGURATION ---
const SHEET_ID = process.env.GOOGLE_SHEET_ID;
const GOOGLE_SERVICE_ACCOUNT_EMAIL = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
const GOOGLE_PRIVATE_KEY = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;

// --- INITIALIZATION ---
const openai = new OpenAI({ apiKey: OPENAI_API_KEY });
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
});

async function main() {
  console.log('🚀 Starting Career-Focused Cold Email Automation...');

  try {
    const serviceAccountAuth = new JWT({
      email: GOOGLE_SERVICE_ACCOUNT_EMAIL,
      key: GOOGLE_PRIVATE_KEY,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const doc = new GoogleSpreadsheet(SHEET_ID, serviceAccountAuth);
    await doc.loadInfo();
    const sheet = doc.sheetsByIndex[0];
    const rows = await sheet.getRows();
    console.log(`📋 Processing ${rows.length} rows...`);

    for (const row of rows) {
      const data = {
        name: row.get('Name'),
        email: row.get('Email'),
        company: row.get('Company'),
        role: row.get('Role') || 'Team Member',
        status: row.get('Status'),
        targetProject: row.get('Target Project') || 'recent technical initiatives',
        myAchievement: row.get('My Achievement') || 'scaled production systems',
        myTechStack: row.get('My Tech Stack') || 'Full-Stack development',
        skillA: row.get('Skill A') || 'system architecture',
        skillB: row.get('Skill B') || 'performance optimization',
        portfolio: row.get('Portfolio URL') || '[Your Portfolio Link]'
      };

      if (data.status === 'Sent' || !data.email || !data.name) continue;

      console.log(`🤖 Drafting expert email for ${data.name} at ${data.company}...`);

      try {
        const { subject, body } = await generateExpertEmail(data);

        console.log(`📧 Sending: ${subject}`);
        await sendEmail(data.email, subject, body);

        row.assign({ Status: 'Sent', 'Last Contact': new Date().toISOString() });
        await row.save();
        console.log(`✅ Success!`);
      } catch (error) {
        console.error(`❌ Failed for ${data.email}:`, error.message);
      }
    }
    console.log('🎉 Automation batch complete.');
  } catch (error) {
    console.error('Fatal Error:', error.message);
  }
}

async function generateExpertEmail(d) {
  const prompt = `
    Act as an expert Technical Career Coach. I am cold-emailing ${d.name} (${d.role}) at ${d.company}. 
    They are currently working on ${d.targetProject}. 
    My background includes ${d.myAchievement} using ${d.myTechStack}.

    Draft a cold email that:
    1. Uses a 'Short & Sharp' subject line.
    2. Starts with a specific 'Hook' about their recent work.
    3. Connects my technical skills (specifically ${d.skillA} and ${d.skillB}) to their current needs.
    4. Includes this link: ${d.portfolio}
    5. Ends with a 10-minute chat call to action.
    6. Keeps total length under 150 words. No jargon.

    Output format:
    Subject: [Subject Line]
    Body: [Email Body]
  `;

  const completion = await openai.chat.completions.create({
    messages: [{ role: 'user', content: prompt }],
    model: 'gpt-4o-mini',
    max_tokens: 400,
  });

  const response = completion.choices[0].message.content;
  const subject = response.match(/Subject: (.*)/)?.[1] || `Inquiry for ${d.company}`;
  const body = response.split('Body:')[1]?.trim() || response;

  return { subject, body };
}

async function sendEmail(to, subject, text) {
  await transporter.sendMail({
    from: `"Technical Outreach" <${GMAIL_USER}>`,
    to: to,
    subject: subject,
    text: text,
  });
}

main();
