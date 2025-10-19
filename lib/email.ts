import { Resend } from 'resend';

// Initialize Resend with the API key from environment variables
const apiKey = process.env.RESEND_API_KEY;
// Do not throw at module load time; instantiate client lazily within functions

// Email validation regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validate email address
 * @param email - Email address to validate
 * @returns boolean indicating if email is valid
 */
function validateEmail(email: string): boolean {
  return emailRegex.test(email);
}

/**
 * Send phone owner information to the user's email
 * @param email - The recipient's email address
 * @param phoneNumber - The phone number that was looked up
 * @param ownerInfo - The owner information (first name, last name, city)
 * @param language - The language for the email content ('en' or 'sk')
 * @returns Promise with the result of the email sending
 */
export async function sendOwnerInfoEmail(
  email: string,
  phoneNumber: string,
  ownerInfo: {
    firstName: string;
    lastName: string;
    city?: string;
    zip?: string | null;
    street?: string | null;
    number?: string | null;
    websites?: string[] | string | null;
  },
  language: 'en' | 'sk' = 'sk',
  source: 'contacts' | 'companies' | 'unknown' = 'unknown'
) {
  try {
    // Validate email address
    if (!email || !validateEmail(email)) {
      throw new Error(`Invalid email address provided: ${email}`);
    }
    
    // Validate owner info (allow missing lastName for companies/contacts)
    if (!ownerInfo.firstName) {
      throw new Error('Owner name is required');
    }
    
    // Email translations
    const translations = {
      en: {
        subject: 'Phone Number Owner Information - PhoneFinder',
        title: 'Phone Number Owner Information',
        greeting: 'Hello,',
        message: 'We have found the owner information for the phone number you requested:',
        detailsTitle: 'Phone Number Details',
        phoneLabel: 'Phone Number',
        ownerLabel: 'Owner Name',
        companyOwnerLabel: 'Company Name',
        detailsLineLabel: 'Company Details',
        contactDetailsLabel: 'City',
        websiteLabel: 'Website',
        thankYou: 'Thank you for using our service!',
        footer: ' 2025 PhoneFinder. All rights reserved.',
        footerSub: 'Professional phone number lookup service with fast and accurate results.'
      },
      sk: {
        subject: 'Informácie o majiteľovi telefónneho čísla - PhoneFinder',
        title: 'Informácie o majiteľovi telefónneho čísla',
        greeting: 'Dobrý deň,',
        message: 'Našli sme informácie o majiteľovi telefónneho čísla, ktoré ste požadovali:',
        detailsTitle: 'Detaily telefónneho čísla',
        phoneLabel: 'Telefónne číslo',
        ownerLabel: 'Meno majiteľa',
        companyOwnerLabel: 'Názov firmy',
        detailsLineLabel: 'Detaily firmy',
        contactDetailsLabel: 'Mesto',
        websiteLabel: 'Webstránka',
        thankYou: 'Ďakujeme, že používate našu službu!',
        footer: ' 2025 PhoneFinder. Všetky práva vyhradené.',
        footerSub: 'Profesionálna služba vyhľadávania telefónnych čísel s rýchlymi a presnými výsledkami.'
      }
    };
    
    const t = translations[language];
    
    console.log('Sending email to:', email);
    console.log('Using API key prefix:', apiKey?.substring(0, 10));
    console.log('Owner info:', ownerInfo);
    
    if (!apiKey) {
      throw new Error('RESEND_API_KEY is not configured');
    }
    
    // Use the configured from email or default to onboarding@resend.dev
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'PhoneFinder <onboarding@resend.dev>';
    console.log('Sending from:', fromEmail);
    
    // Lazy instantiate client only when needed
    const resendClient = new Resend(apiKey);
    // Prepare derived fields
    const lastNamePart = ownerInfo.lastName && ownerInfo.lastName.trim() !== '-' ? ownerInfo.lastName : '';
    const displayOwnerName = [ownerInfo.firstName, lastNamePart].filter(Boolean).join(' ');
    const addressParts = [
      ownerInfo.street || '',
      ownerInfo.number || '',
      ownerInfo.city || '',
      ownerInfo.zip || ''
    ].filter(Boolean);
    const addressLine = addressParts.join(' ');
    const ownerLabelToShow = source === 'companies' ? t.companyOwnerLabel : t.ownerLabel;
    const detailsLabelToShow = source === 'contacts' ? t.contactDetailsLabel : t.detailsLineLabel;
    const detailsValueToShow = source === 'contacts' ? (ownerInfo.city || '') : addressLine;

    // Normalize websites to an array of strings and ensure proper URL
    const normalizeUrl = (u: string) => (u.startsWith('http://') || u.startsWith('https://') ? u : `https://${u}`);
    const websitesArr: string[] = Array.isArray(ownerInfo.websites)
      ? ownerInfo.websites
      : (typeof ownerInfo.websites === 'string' && ownerInfo.websites.trim().length > 0
          ? ownerInfo.websites.split(/[\s,;]+/).filter(Boolean)
          : []);

    // Prepare source-specific card blocks
    const cardHtmlContacts = `
      <div style="background-color: #2d2d2d; border: 1px solid #404040; border-radius: 8px; padding: 24px; margin-bottom: 24px;">
        <h3 style="font-size: 18px; font-weight: bold; color: #ffffff; margin-top: 0; margin-bottom: 16px;">${t.detailsTitle}</h3>
        <div style="margin-bottom: 12px;">
          <p style="color: #666666; margin: 0; font-size: 14px;">${t.phoneLabel}</p>
          <p style="color: #ffffff; margin: 4px 0 0; font-size: 16px; font-weight: bold;">${phoneNumber}</p>
        </div>
        <div style="margin-bottom: 12px;">
          <p style="color: #666666; margin: 0; font-size: 14px;">${t.ownerLabel}</p>
          <p style="color: #ffffff; margin: 4px 0 0; font-size: 16px; font-weight: bold;">${displayOwnerName}</p>
        </div>
        <div style="margin-bottom: 0;">
          <p style="color: #666666; margin: 0; font-size: 14px;">${t.contactDetailsLabel}</p>
          <p style="color: #ffffff; margin: 4px 0 0; font-size: 16px; font-weight: bold;">${ownerInfo.city || ''}</p>
        </div>
      </div>
    `
    const cardHtmlCompanies = `
      <div style="background-color: #2d2d2d; border: 1px solid #404040; border-radius: 8px; padding: 24px; margin-bottom: 24px;">
        <h3 style="font-size: 18px; font-weight: bold; color: #ffffff; margin-top: 0; margin-bottom: 16px;">${t.detailsTitle}</h3>
        <div style="margin-bottom: 12px;">
          <p style="color: #666666; margin: 0; font-size: 14px;">${t.phoneLabel}</p>
          <p style="color: #ffffff; margin: 4px 0 0; font-size: 16px; font-weight: bold;">${phoneNumber}</p>
        </div>
        <div style="margin-bottom: 12px;">
          <p style="color: #666666; margin: 0; font-size: 14px;">${t.companyOwnerLabel}</p>
          <p style="color: #ffffff; margin: 4px 0 0; font-size: 16px; font-weight: bold;">${displayOwnerName}</p>
        </div>
        <div style="margin-bottom: ${websitesArr.length ? '12px' : '0'};">
          <p style="color: #666666; margin: 0; font-size: 14px;">${t.detailsLineLabel}</p>
          <p style="color: #ffffff; margin: 4px 0 0; font-size: 16px; font-weight: bold;">${addressLine}</p>
        </div>
        ${websitesArr.length ? `
        <div style="margin-bottom: 0;">
          <p style="color: #666666; margin: 0; font-size: 14px;">${t.websiteLabel}</p>
          ${websitesArr.map(w => `<p style="margin: 4px 0 0; font-size: 16px;"><a href="${normalizeUrl(w)}" style="color: #ff9500; text-decoration: none;">${w}</a></p>`).join('')}
        </div>
        ` : ''}
      </div>
    `
    const cardHtml = source === 'contacts' ? cardHtmlContacts : cardHtmlCompanies

    const textCardContacts = `
${t.phoneLabel}: ${phoneNumber}
${t.ownerLabel}: ${displayOwnerName}
${t.contactDetailsLabel}: ${ownerInfo.city || ''}
`
    const textCardCompanies = `
${t.phoneLabel}: ${phoneNumber}
${t.companyOwnerLabel}: ${displayOwnerName}
${t.detailsLineLabel}: ${addressLine}
${websitesArr.length ? `${t.websiteLabel}:\n${websitesArr.map(w => `- ${w}`).join('\n')}` : ''}
`

    const textCard = source === 'contacts' ? textCardContacts : textCardCompanies

    const { data, error } = await resendClient.emails.send({
      from: fromEmail,
      to: [email],
      subject: t.subject,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Phone Number Owner Information</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif; background-color: #0a0a0a; color: #ffffff;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <!-- Header -->
            <div style="background-color: #1a1a1a; border: 1px solid #2d2d2d; border-radius: 8px 8px 0 0; padding: 20px; text-align: center;">
              <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 16px;">
                <div style="background-color: #ff9500; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 12px;">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: #000;">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                  </svg>
                </div>
                <h1 style="font-size: 24px; font-weight: bold; color: #ffffff; margin: 0;">PhoneFinder</h1>
              </div>
            </div>
            
            <!-- Content -->
            <div style="background-color: #1e1e1e; border: 1px solid #2d2d2d; border-top: none; padding: 30px;">
              <h2 style="font-size: 24px; font-weight: bold; color: #ffffff; margin-top: 0; margin-bottom: 20px;">${t.title}</h2>
              
              <p style="color: #b3b3b3; margin-bottom: 24px; line-height: 1.5;">
                ${t.greeting}
              </p>
              
              <p style="color: #b3b3b3; margin-bottom: 24px; line-height: 1.5;">
                ${t.message}
              </p>
              
              ${cardHtml}
              
              <p style="color: #b3b3b3; margin-bottom: 0; line-height: 1.5;">
                ${t.thankYou}
              </p>
            </div>
            
            <!-- Footer -->
            <div style="background-color: #1a1a1a; border: 1px solid #2d2d2d; border-top: none; border-radius: 0 0 8px 8px; padding: 20px; text-align: center;">
              <p style="color: #666666; margin: 0; font-size: 14px;">
                ${t.footer}
              </p>
              <p style="color: #666666; margin: 8px 0 0; font-size: 12px;">
                ${t.footerSub}
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
${t.subject}

${t.greeting}

${t.message}

${textCard}

${t.thankYou}

${t.footer}
${t.footerSub}
      `,
    });

    if (error) {
      console.error('Error sending email:', error);
      throw new Error(`Failed to send email: ${error.message}`);
    }

    console.log('Email sent successfully:', data);
    return data;
  } catch (error) {
    console.error('Error in sendOwnerInfoEmail:', error);
    throw error;
  }
}

/**
 * Send payment confirmation email
 * @param email - The recipient's email address
 * @param phoneNumber - The phone number that was looked up
 * @param orderNumber - The order number for the transaction
 * @returns Promise with the result of the email sending
 */
export async function sendPaymentConfirmationEmail(
  email: string,
  phoneNumber: string,
  orderNumber: string
) {
  try {
    // Validate email address
    if (!email || !validateEmail(email)) {
      throw new Error(`Invalid email address provided: ${email}`);
    }
    
    // Validate order number
    if (!orderNumber) {
      throw new Error('Order number is required');
    }
    
    console.log('Sending payment confirmation to:', email);
    
    if (!apiKey) {
      throw new Error('RESEND_API_KEY is not configured');
    }
    
    // Use the configured from email or default to onboarding@resend.dev
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'PhoneFinder <onboarding@resend.dev>';
    const resendClient = new Resend(apiKey);
    const { data, error } = await resendClient.emails.send({
      from: fromEmail,
      to: [email],
      subject: 'Payment Confirmation - PhoneFinder',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Payment Confirmation</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif; background-color: #0a0a0a; color: #ffffff;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <!-- Header -->
            <div style="background-color: #1a1a1a; border: 1px solid #2d2d2d; border-radius: 8px 8px 0 0; padding: 20px; text-align: center;">
              <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 16px;">
                <div style="background-color: #ff9500; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 12px;">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: #000;">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                  </svg>
                </div>
                <h1 style="font-size: 24px; font-weight: bold; color: #ffffff; margin: 0;">PhoneFinder</h1>
              </div>
            </div>
            
            <!-- Content -->
            <div style="background-color: #1e1e1e; border: 1px solid #2d2d2d; border-top: none; padding: 30px;">
              <h2 style="font-size: 24px; font-weight: bold; color: #ffffff; margin-top: 0; margin-bottom: 20px;">Payment Confirmation</h2>
              
              <p style="color: #b3b3b3; margin-bottom: 24px; line-height: 1.5;">
                Hello,
              </p>
              
              <p style="color: #b3b3b3; margin-bottom: 24px; line-height: 1.5;">
                Thank you for your payment. Your transaction has been processed successfully.
              </p>
              
              <!-- Order Details Card -->
              <div style="background-color: #2d2d2d; border: 1px solid #404040; border-radius: 8px; padding: 24px; margin-bottom: 24px;">
                <h3 style="font-size: 18px; font-weight: bold; color: #ffffff; margin-top: 0; margin-bottom: 16px;">Order Details</h3>
                
                <div style="margin-bottom: 12px;">
                  <p style="color: #666666; margin: 0; font-size: 14px;">Order Number</p>
                  <p style="color: #ffffff; margin: 4px 0 0; font-size: 16px; font-weight: bold;">${orderNumber}</p>
                </div>
                
                <div style="margin-bottom: 12px;">
                  <p style="color: #666666; margin: 0; font-size: 14px;">Phone Number</p>
                  <p style="color: #ffffff; margin: 4px 0 0; font-size: 16px; font-weight: bold;">${phoneNumber}</p>
                </div>
                
                <div>
                  <p style="color: #666666; margin: 0; font-size: 14px;">Amount Paid</p>
                  <p style="color: #ffffff; margin: 4px 0 0; font-size: 16px; font-weight: bold;">€4.90</p>
                </div>
              </div>
              
              <div style="background-color: #2d2d2d; border: 1px solid #404040; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
                <p style="color: #b3b3b3; margin: 0; line-height: 1.5;">
                  The owner information for the phone number will be sent to you shortly.
                </p>
              </div>
              
              <p style="color: #b3b3b3; margin-bottom: 0; line-height: 1.5;">
                Thank you for using our service!
              </p>
            </div>
            
            <!-- Footer -->
            <div style="background-color: #1a1a1a; border: 1px solid #2d2d2d; border-top: none; border-radius: 0 0 8px 8px; padding: 20px; text-align: center;">
              <p style="color: #666666; margin: 0; font-size: 14px;">
                &copy; 2025 PhoneFinder. All rights reserved.
              </p>
              <p style="color: #666666; margin: 8px 0 0; font-size: 12px;">
                Professional phone number lookup service with fast and accurate results.
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
Payment Confirmation - PhoneFinder

Hello,

Thank you for your payment. Your transaction has been processed successfully.

Order Details:
Order Number: ${orderNumber}
Phone Number: ${phoneNumber}
Amount Paid: €4.90

The owner information for the phone number will be sent to you shortly.

Thank you for using our service!

© 2025 PhoneFinder. All rights reserved.
Professional phone number lookup service with fast and accurate results.
      `,
    });

    if (error) {
      console.error('Error sending payment confirmation email:', error);
      throw new Error(`Failed to send payment confirmation email: ${error.message}`);
    }

    console.log('Payment confirmation email sent successfully:', data);
    return data;
  } catch (error) {
    console.error('Error in sendPaymentConfirmationEmail:', error);
    throw error;
  }
}

/**
 * Send abandoned order reminder email
 * @param email - The recipient's email address
 * @param phoneNumber - The phone number that was looked up
 * @param searchId - The search ID to recover the order
 * @param language - The language for the email content ('en' or 'sk')
 * @returns Promise with the result of the email sending
 */
export async function sendAbandonedOrderEmail(
  email: string,
  phoneNumber: string,
  searchId: string,
  language: 'en' | 'sk' = 'sk'
) {
  try {
    // Validate email address
    if (!email || !validateEmail(email)) {
      throw new Error(`Invalid email address provided: ${email}`);
    }
    
    // Email translations
    const translations = {
      en: {
        subject: 'Complete Your Phone Lookup - PhoneFinder',
        title: 'Don\'t Forget to Complete Your Order',
        greeting: 'Hello,',
        message: 'We noticed that you started a phone number lookup but didn\'t complete the payment.',
        reminderText: 'The phone number you searched for:',
        foundText: 'Good news! We found the owner information for this number.',
        ctaText: 'Complete your order now to receive the owner\'s name and details.',
        buttonText: 'Complete My Order',
        priceText: 'Price: Only €4.90',
        expiryText: 'This offer is valid for 24 hours from your original search.',
        thankYou: 'Thank you for choosing PhoneFinder!',
        footer: '© 2025 PhoneFinder. All rights reserved.',
        footerSub: 'Professional phone number lookup service with fast and accurate results.'
      },
      sk: {
        subject: 'Dokončite svoje vyhľadávanie - PhoneFinder',
        title: 'Nezabudnite dokončiť svoju objednávku',
        greeting: 'Dobrý deň,',
        message: 'Všimli sme si, že ste začali vyhľadávanie telefónneho čísla, ale nedokončili ste platbu.',
        reminderText: 'Telefónne číslo, ktoré ste hľadali:',
        foundText: 'Dobré správy! Našli sme informácie o majiteľovi tohto čísla.',
        ctaText: 'Dokončite svoju objednávku teraz a získajte meno a detaily majiteľa.',
        buttonText: 'Dokončiť objednávku',
        priceText: 'Cena: Len €4,90',
        expiryText: 'Táto ponuka je platná 24 hodín od vášho pôvodného vyhľadávania.',
        thankYou: 'Ďakujeme, že ste si vybrali PhoneFinder!',
        footer: '© 2025 PhoneFinder. Všetky práva vyhradené.',
        footerSub: 'Profesionálna služba vyhľadávania telefónnych čísel s rýchlymi a presnými výsledkami.'
      }
    };
    
    const t = translations[language];
    const recoveryUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}?recover=${searchId}`;
    
    console.log('Sending abandoned order email to:', email);
    console.log('Recovery URL:', recoveryUrl);
    
    if (!apiKey) {
      throw new Error('RESEND_API_KEY is not configured');
    }
    
    // Use the configured from email or default to onboarding@resend.dev
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'PhoneFinder <onboarding@resend.dev>';
    const resendClient = new Resend(apiKey);
    const { data, error } = await resendClient.emails.send({
      from: fromEmail,
      to: [email],
      subject: t.subject,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${t.subject}</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif; background-color: #0a0a0a; color: #ffffff;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <!-- Header -->
            <div style="background-color: #1a1a1a; border: 1px solid #2d2d2d; border-radius: 8px 8px 0 0; padding: 20px; text-align: center;">
              <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 16px;">
                <div style="background-color: #ff9500; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 12px;">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: #000;">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                  </svg>
                </div>
                <h1 style="font-size: 24px; font-weight: bold; color: #ffffff; margin: 0;">PhoneFinder</h1>
              </div>
            </div>
            
            <!-- Content -->
            <div style="background-color: #1e1e1e; border: 1px solid #2d2d2d; border-top: none; padding: 30px;">
              <h2 style="font-size: 24px; font-weight: bold; color: #ffffff; margin-top: 0; margin-bottom: 20px;">${t.title}</h2>
              
              <p style="color: #b3b3b3; margin-bottom: 24px; line-height: 1.5;">
                ${t.greeting}
              </p>
              
              <p style="color: #b3b3b3; margin-bottom: 24px; line-height: 1.5;">
                ${t.message}
              </p>
              
              <!-- Phone Number Card -->
              <div style="background-color: #2d2d2d; border: 1px solid #404040; border-radius: 8px; padding: 24px; margin-bottom: 24px;">
                <p style="color: #666666; margin: 0 0 8px; font-size: 14px;">${t.reminderText}</p>
                <p style="color: #ff9500; margin: 0; font-size: 20px; font-weight: bold;">${phoneNumber}</p>
              </div>
              
              <!-- Success Message -->
              <div style="background-color: rgba(34, 197, 94, 0.1); border: 1px solid rgba(34, 197, 94, 0.3); border-radius: 8px; padding: 20px; margin-bottom: 24px;">
                <p style="color: #22c55e; margin: 0; line-height: 1.5; font-weight: 500;">
                  ✓ ${t.foundText}
                </p>
              </div>
              
              <p style="color: #b3b3b3; margin-bottom: 24px; line-height: 1.5;">
                ${t.ctaText}
              </p>
              
              <!-- CTA Button -->
              <div style="text-align: center; margin: 32px 0;">
                <a href="${recoveryUrl}" style="display: inline-block; background-color: #ff9500; color: #000000; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: bold; font-size: 16px;">
                  ${t.buttonText}
                </a>
              </div>
              
              <div style="text-align: center; margin-bottom: 24px;">
                <p style="color: #ff9500; margin: 0; font-size: 18px; font-weight: bold;">${t.priceText}</p>
              </div>
              
              <div style="background-color: rgba(255, 149, 0, 0.1); border: 1px solid rgba(255, 149, 0, 0.3); border-radius: 8px; padding: 16px; margin-bottom: 24px;">
                <p style="color: #d97706; margin: 0; font-size: 14px; text-align: center;">
                  ⏰ ${t.expiryText}
                </p>
              </div>
              
              <p style="color: #b3b3b3; margin-bottom: 0; line-height: 1.5;">
                ${t.thankYou}
              </p>
            </div>
            
            <!-- Footer -->
            <div style="background-color: #1a1a1a; border: 1px solid #2d2d2d; border-top: none; border-radius: 0 0 8px 8px; padding: 20px; text-align: center;">
              <p style="color: #666666; margin: 0; font-size: 14px;">
                ${t.footer}
              </p>
              <p style="color: #666666; margin: 8px 0 0; font-size: 12px;">
                ${t.footerSub}
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
${t.subject}

${t.greeting}

${t.message}

${t.reminderText} ${phoneNumber}

${t.foundText}

${t.ctaText}

${t.buttonText}: ${recoveryUrl}

${t.priceText}

${t.expiryText}

${t.thankYou}

${t.footer}
${t.footerSub}
      `,
    });

    if (error) {
      console.error('Error sending abandoned order email:', error);
      throw new Error(`Failed to send abandoned order email: ${error.message}`);
    }

    console.log('Abandoned order email sent successfully:', data);
    return data;
  } catch (error) {
    console.error('Error in sendAbandonedOrderEmail:', error);
    throw error;
  }
}