import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Img,
  Text,
  Button,
  Heading,
  Link,
  Preview,
  Row,
  Column,
} from '@react-email/components';
import { getDeliveryCopy, type EmailLocale } from '@/lib/email/delivery-copy';

/**
 * Purchase email: thanks the customer and delivers the eSIM in one message
 * (QR code, one-tap install links, setup steps, manual codes, receipt, help).
 * Rendered in the locale the customer bought in. Visual language follows the
 * site: #2979FF accent, rounded cards, pill buttons, the waving panda mark.
 */
export interface DeliveryEmailProps {
  locale: EmailLocale;
  orderId: string;
  /** Localized destination name ("Japão", "日本"). */
  destination: string;
  /** Flag emoji for country destinations, '' for regional plans. */
  flag: string;
  dataGb: string;
  durationDays: string;
  /** Partner network(s), already joined ("Vodafone e NOS"), or null. */
  networks: string | null;
  /** Localized generation label ("até 5G"), or null. */
  generation: string | null;
  qrCodeDataUrl: string;
  smdpAddress: string;
  activationCode: string;
  iosLink?: string;
  androidLink?: string;
  /** Formatted amounts ("12,99 US$"). */
  totalPaid: string;
  discount?: string;
  siteUrl: string;
}

const font = "'Outfit', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const C = {
  bg: '#F3F6FB',
  card: '#FFFFFF',
  ink: '#0F172A',
  body: '#334155',
  muted: '#64748B',
  line: '#E2E8F0',
  accent: '#2979FF',
  accentSoft: '#EAF2FF',
  green: '#166534',
  greenSoft: '#DCFCE7',
  noteBg: '#FFF8EB',
  noteInk: '#7A4B00',
  codeBg: '#F1F5F9',
};

const card = {
  backgroundColor: C.card,
  border: `1px solid ${C.line}`,
  borderRadius: '16px',
  padding: '32px 36px',
  marginBottom: '16px',
};

const h2 = { fontFamily: font, fontSize: '20px', lineHeight: '28px', fontWeight: 700, color: C.ink, margin: '0 0 16px' };
const p = { fontFamily: font, fontSize: '15px', lineHeight: '24px', color: C.body, margin: '0' };
const small = { fontFamily: font, fontSize: '13px', lineHeight: '20px', color: C.muted, margin: '0' };
const label = {
  fontFamily: font,
  fontSize: '11px',
  lineHeight: '16px',
  letterSpacing: '0.08em',
  textTransform: 'uppercase' as const,
  color: C.muted,
  margin: '16px 0 6px',
};
const code = {
  fontFamily: "'SFMono-Regular', Menlo, Consolas, monospace",
  fontSize: '14px',
  lineHeight: '20px',
  color: C.ink,
  backgroundColor: C.codeBg,
  borderRadius: '8px',
  padding: '12px 14px',
  margin: '0',
  wordBreak: 'break-all' as const,
};
const pillPrimary = {
  fontFamily: font,
  backgroundColor: C.accent,
  color: '#FFFFFF',
  fontSize: '15px',
  fontWeight: 600,
  borderRadius: '999px',
  padding: '14px 26px',
  textDecoration: 'none',
};
const pillOutline = {
  ...pillPrimary,
  backgroundColor: '#FFFFFF',
  color: C.accent,
  border: `1.5px solid ${C.accent}`,
  padding: '12.5px 24px',
};

export function DeliveryEmail(props: DeliveryEmailProps) {
  const t = getDeliveryCopy(props.locale);
  const {
    locale, orderId, destination, flag, dataGb, durationDays, networks, generation,
    qrCodeDataUrl, smdpAddress, activationCode, iosLink, androidLink, totalPaid, discount, siteUrl,
  } = props;
  const planLine = t.plan(dataGb, durationDays);

  return (
    <Html lang={locale}>
      <Head>
        <meta name="color-scheme" content="light" />
        <meta name="supported-color-schemes" content="light" />
      </Head>
      <Preview>{t.preview(destination)}</Preview>
      <Body style={{ backgroundColor: C.bg, margin: 0, padding: '0 0 40px', fontFamily: font }}>
        <Container style={{ maxWidth: '600px', margin: '0 auto', padding: '0 12px' }}>
          {/* Brand */}
          <Section style={{ padding: '28px 0 20px' }}>
            <table role="presentation" align="center" cellPadding={0} cellSpacing={0}>
              <tbody>
                <tr>
                  <td style={{ verticalAlign: 'middle' }}>
                    <Img src={`${siteUrl}/email/panda-logo.png`} width="59" height="40" alt="" />
                  </td>
                  <td style={{ verticalAlign: 'middle', paddingLeft: '10px' }}>
                    <Text style={{ fontFamily: font, fontSize: '21px', fontWeight: 700, color: C.ink, margin: 0 }}>
                      eSIM Panda
                    </Text>
                  </td>
                </tr>
              </tbody>
            </table>
          </Section>

          {/* Thank you */}
          <Section style={card}>
            <Text
              style={{
                display: 'inline-block',
                fontFamily: font,
                fontSize: '13px',
                fontWeight: 600,
                color: C.green,
                backgroundColor: C.greenSoft,
                borderRadius: '999px',
                padding: '5px 12px',
                margin: '0 0 18px',
              }}
            >
              ✓ {t.paidBadge}
            </Text>
            <Heading
              as="h1"
              style={{ fontFamily: font, fontSize: '28px', lineHeight: '36px', fontWeight: 700, color: C.ink, margin: '0 0 10px' }}
            >
              {t.title}
            </Heading>
            <Text style={{ ...p, fontSize: '16px', lineHeight: '26px' }}>{t.intro(destination)}</Text>

            <Section
              style={{ backgroundColor: C.accentSoft, borderRadius: '12px', padding: '18px 20px', margin: '24px 0 12px' }}
            >
              <Row>
                <Column style={{ verticalAlign: 'top' }}>
                  <Text style={{ fontFamily: font, fontSize: '18px', lineHeight: '26px', fontWeight: 700, color: C.ink, margin: 0 }}>
                    {flag ? `${flag} ` : ''}
                    {destination}
                  </Text>
                  <Text style={{ ...p, margin: '2px 0 0' }}>{planLine}</Text>
                  {networks && <Text style={{ ...small, margin: '2px 0 0' }}>{t.network(networks, generation)}</Text>}
                </Column>
                <Column style={{ verticalAlign: 'top', textAlign: 'right', width: '160px' }}>
                  <Text style={{ ...small, fontSize: '12px', margin: 0 }}>{t.orderLabel}</Text>
                  <Text style={{ fontFamily: font, fontSize: '14px', fontWeight: 600, color: C.ink, margin: '2px 0 0' }}>
                    {orderId}
                  </Text>
                </Column>
              </Row>
            </Section>
            <Text style={small}>{t.validity}</Text>
          </Section>

          {/* Install */}
          <Section style={card}>
            <Heading as="h2" style={h2}>
              {t.installTitle}
            </Heading>

            {(iosLink || androidLink) && (
              <Section style={{ textAlign: 'center', margin: '0 0 22px' }}>
                {iosLink && (
                  <Button href={iosLink} style={{ ...pillPrimary, margin: '0 4px 8px' }}>
                    {t.installIos}
                  </Button>
                )}
                {androidLink && (
                  <Button href={androidLink} style={{ ...(iosLink ? pillOutline : pillPrimary), margin: '0 4px 8px' }}>
                    {t.installAndroid}
                  </Button>
                )}
              </Section>
            )}

            <Section style={{ textAlign: 'center' }}>
              <table role="presentation" align="center" cellPadding={0} cellSpacing={0}>
                <tbody>
                  <tr>
                    <td style={{ border: `1px solid ${C.line}`, borderRadius: '14px', padding: '12px', backgroundColor: '#FFFFFF' }}>
                      <Img src={qrCodeDataUrl} width="184" height="184" alt="eSIM QR code" />
                    </td>
                  </tr>
                </tbody>
              </table>
              <Text style={{ ...small, maxWidth: '420px', margin: '14px auto 0' }}>{t.qrHint}</Text>
            </Section>

            <Heading as="h3" style={{ ...h2, fontSize: '16px', margin: '30px 0 12px' }}>
              {t.stepsTitle}
            </Heading>
            {t.steps.map((step, i) => (
              <table key={step.title} role="presentation" width="100%" cellPadding={0} cellSpacing={0} style={{ marginBottom: '14px' }}>
                <tbody>
                  <tr>
                    <td style={{ width: '40px', verticalAlign: 'top' }}>
                      <div
                        style={{
                          width: '28px',
                          height: '28px',
                          lineHeight: '28px',
                          borderRadius: '999px',
                          backgroundColor: C.accent,
                          color: '#FFFFFF',
                          fontFamily: font,
                          fontSize: '14px',
                          fontWeight: 700,
                          textAlign: 'center',
                        }}
                      >
                        {i + 1}
                      </div>
                    </td>
                    <td style={{ verticalAlign: 'top' }}>
                      <Text style={{ ...p, fontWeight: 600, color: C.ink }}>{step.title}</Text>
                      <Text style={{ ...small, fontSize: '14px', lineHeight: '22px', margin: '2px 0 0' }}>{step.body}</Text>
                    </td>
                  </tr>
                </tbody>
              </table>
            ))}

            <Text
              style={{
                ...small,
                color: C.noteInk,
                backgroundColor: C.noteBg,
                borderRadius: '10px',
                padding: '12px 14px',
                margin: '8px 0 0',
              }}
            >
              {t.carrierNote}
            </Text>

            <Heading as="h3" style={{ ...h2, fontSize: '16px', margin: '28px 0 6px' }}>
              {t.manualTitle}
            </Heading>
            <Text style={small}>{t.manualBody}</Text>
            <Text style={label}>{t.smdpLabel}</Text>
            <Text style={code}>{smdpAddress}</Text>
            <Text style={label}>{t.codeLabel}</Text>
            <Text style={code}>{activationCode}</Text>
          </Section>

          {/* Receipt */}
          <Section style={card}>
            <Heading as="h2" style={h2}>
              {t.receiptTitle}
            </Heading>
            <ReceiptRow label={t.orderLabel} value={orderId} />
            <ReceiptRow label={t.receiptDestination} value={destination} />
            <ReceiptRow label={t.receiptPlan} value={planLine} />
            {discount && <ReceiptRow label={t.receiptDiscount} value={`−${discount}`} />}
            <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} style={{ borderTop: `1px solid ${C.line}`, marginTop: '10px' }}>
              <tbody>
                <tr>
                  <td style={{ paddingTop: '14px' }}>
                    <Text style={{ ...p, fontWeight: 700, color: C.ink, fontSize: '16px' }}>{t.receiptTotal}</Text>
                  </td>
                  <td style={{ paddingTop: '14px', textAlign: 'right' }}>
                    <Text style={{ ...p, fontWeight: 700, color: C.ink, fontSize: '16px' }}>{totalPaid}</Text>
                  </td>
                </tr>
              </tbody>
            </table>
            <Text style={{ ...small, marginTop: '14px' }}>{t.receiptNote}</Text>
          </Section>

          {/* Help */}
          <Section style={{ ...card, backgroundColor: C.accentSoft, border: 'none', textAlign: 'center' }}>
            <Heading as="h2" style={{ ...h2, margin: '0 0 6px' }}>
              {t.helpTitle}
            </Heading>
            <Text style={{ ...p, margin: '0 0 18px' }}>{t.helpBody}</Text>
            <Button href="https://wa.me/351928380478" style={{ ...pillPrimary, margin: '0 4px 8px' }}>
              {t.helpWhatsapp}
            </Button>
            <Button href={`${siteUrl}/${locale}/help`} style={{ ...pillOutline, margin: '0 4px 8px' }}>
              {t.helpCenter}
            </Button>
          </Section>

          {/* Footer */}
          <Section style={{ textAlign: 'center', padding: '8px 24px 0' }}>
            <Text style={{ ...small, fontSize: '12px' }}>{t.footerWhy}</Text>
            <Text style={{ ...small, fontSize: '12px', margin: '6px 0 0' }}>
              {t.footerCompany} ·{' '}
              <Link href={`${siteUrl}/${locale}`} style={{ color: C.muted, textDecoration: 'underline' }}>
                esimpanda.co
              </Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

function ReceiptRow({ label: l, value }: { label: string; value: string }) {
  return (
    <table role="presentation" width="100%" cellPadding={0} cellSpacing={0}>
      <tbody>
        <tr>
          <td style={{ padding: '6px 0' }}>
            <Text style={{ ...p, color: C.muted }}>{l}</Text>
          </td>
          <td style={{ padding: '6px 0', textAlign: 'right' }}>
            <Text style={{ ...p, color: C.ink }}>{value}</Text>
          </td>
        </tr>
      </tbody>
    </table>
  );
}
