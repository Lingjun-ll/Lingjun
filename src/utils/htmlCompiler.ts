import { EmailContent } from "../types";

/**
 * Compiles campaign structured data into standard Email HTML markup
 * compatible with major email clients (Gmail, Outlook, Apple Mail).
 */
export function compileEmailHTML(
  content: EmailContent,
  selectedSubject: string,
  selectedPreheader: string,
  personalization: { subscriberName: string; discountCode: string }
): string {
  const primaryColor = content.primaryColor || "#3B82F6";
  const secondaryColor = content.secondaryColor || "#10B981";
  const textColor = content.textColor || "#1F2937";
  
  // Custom template variable replacements
  const personalizeText = (text: string): string => {
    if (!text) return "";
    return text
      .replace(/\[Subscriber Name\]/gi, personalization.subscriberName || "Subscriber")
      .replace(/\[Discount Code\]/gi, personalization.discountCode || content.couponCode || "WELCOM20")
      .replace(/\[Company Name\]/gi, content.headerText || "Our Brand");
  };

  const headerText = personalizeText(content.headerText);
  const heroTitle = personalizeText(content.heroTitle);
  const heroSub = personalizeText(content.heroSub);
  const promoCode = personalization.discountCode || content.couponCode;
  
  // Choose banner image source
  const bannerImage = content.heroImageKeyword 
    ? `https://images.unsplash.com/photo-1542744094-3a31f103e35f?auto=format&fit=crop&w=800&q=80` // default fallback
    : `https://picsum.photos/seed/${content.heroImageKeyword || 'marketing'}/800/400`;

  const renderedSectionsHTML = content.bodySections.map((section) => {
    const heading = section.heading ? `<h3 style="margin-top: 24px; margin-bottom: 8px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 18px; font-weight: 600; line-height: 1.4; color: ${textColor};">${personalizeText(section.heading)}</h3>` : "";
    return `
      ${heading}
      <p style="margin-top: 0; margin-bottom: 16px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: ${textColor};">
        ${personalizeText(section.paragraph)}
      </p>
    `;
  }).join("");

  const couponSectionHTML = promoCode ? `
    <table cellpadding="0" cellspacing="0" width="100%" style="margin: 24px 0; background-color: #F3F4F6; border: 2px dashed ${secondaryColor}; border-radius: 8px;">
      <tr>
        <td style="padding: 16px; text-align: center;">
          <p style="margin: 0 0 8px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; font-weight: bold; color: #6B7280;">Use Coupon Code</p>
          <span style="display: inline-block; padding: 8px 16px; font-family: 'Courier New', Courier, monospace; font-size: 22px; font-weight: bold; color: ${secondaryColor}; letter-spacing: 2px;">${promoCode}</span>
          ${content.discountPercentage ? `<p style="margin: 6px 0 0 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 500; color: #374151;">For an exclusive ${content.discountPercentage} discount!</p>` : ""}
        </td>
      </tr>
    </table>
  ` : "";

  return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${selectedSubject}</title>
  <style type="text/css">
    /* Reset styles to counter client deviations */
    body { margin: 0; padding: 0; min-width: 100%; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    img { line-height: 100%; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; }
    table { border-collapse: collapse !important; }
    td { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    
    /* Responsive breakpoints */
    @media only screen and (max-width: 600px) {
      .container { width: 100% !important; max-width: 100% !important; padding: 10px !important; }
      .hero-image { width: 100% !important; height: auto !important; }
      .button { display: block !important; width: 100% !important; box-sizing: border-box; text-align: center; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #F9FAFB; -webkit-font-smoothing: antialiased;">
  <!-- Hidden preheader preview text -->
  <span style="display: none !important; visibility: hidden; opacity: 0; color: transparent; height: 0; width: 0; font-size: 0px; line-height: 0px;">
    ${selectedPreheader}
  </span>

  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #F9FAFB; padding: 20px 0;">
    <tr>
      <td align="center">
        <!-- Inner box container -->
        <table border="0" cellpadding="0" cellspacing="0" width="600" class="container" style="background-color: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
          
          <!-- Header Area -->
          <tr>
            <td style="padding: 24px 32px; background-color: #FFFFFF; border-bottom: 1px solid #F3F4F6; text-align: center;">
              <span style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 20px; font-weight: 700; color: #111827; letter-spacing: -0.02em;">
                ${headerText}
              </span>
            </td>
          </tr>

          <!-- Optional Hero Visual -->
          <tr>
            <td style="background-color: ${primaryColor}; text-align: center; vertical-align: middle;">
              <!-- Container with custom visuals fallback -->
              <table border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td style="padding: 40px 32px; text-align: center;">
                    <h1 style="margin: 0 0 12px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 28px; font-weight: 800; line-height: 1.2; color: #FFFFFF;">
                      ${heroTitle}
                    </h1>
                    <p style="margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 16px; line-height: 1.5; color: rgba(255, 255, 255, 0.9);">
                      ${heroSub}
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body Content Area -->
          <tr>
            <td style="padding: 32px; background-color: #FFFFFF;">
              ${renderedSectionsHTML}
              
              <!-- Promo / Discount Code Block -->
              ${couponSectionHTML}

              <!-- Action Call to Action Button -->
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-top: 32px; margin-bottom: 16px;">
                <tr>
                  <td align="center">
                    <a href="${content.ctaUrl || '#'}" target="_blank" class="button" style="display: inline-block; background-color: ${primaryColor}; color: #FFFFFF; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 16px; font-weight: 700; text-decoration: none; padding: 14px 28px; border-radius: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                      ${content.ctaText || 'Get Started Now'}
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer Area -->
          <tr>
            <td style="padding: 32px; background-color: #F9FAFB; border-top: 1px solid #E5E7EB; text-align: center;">
              <!-- Social links placeholder -->
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom: 20px;">
                <tr>
                  <td align="center" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 14px; color: #9CA3AF;">
                    Stay Connected
                  </td>
                </tr>
              </table>
              
              <!-- Main footer info -->
              <p style="margin: 0 0 10px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 12px; line-height: 1.5; color: #9CA3AF;">
                ${personalizeText(content.footerText)}
              </p>
              <p style="margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 11px; color: #9CA3AF; line-height: 1.5;">
                You are receiving this email because you opted in on our website. <br />
                <a href="#" style="color: #6B7280; text-decoration: underline;">Unsubscribe</a> | <a href="#" style="color: #6B7280; text-decoration: underline;">View in browser</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
