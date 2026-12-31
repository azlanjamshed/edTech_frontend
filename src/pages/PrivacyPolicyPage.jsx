/* ============================================================================
 * PREVIOUS PRIVACY POLICY PAGE CODE (COMMENTED OUT — PRESERVED AS REQUESTED)
 * ============================================================================
import React, { useEffect } from 'react';
import LegalLayout, { LegalSection } from '../components/LegalLayout';
import Seo from '../components/Seo';
import { LEGAL_INFO } from '../config/legal';

const SECTIONS = [
  { id: 'information-we-collect', label: '1. Information We Collect' },
  { id: 'how-we-use', label: '2. How We Use Your Information' },
  { id: 'storage-security', label: '3. Storage, Security & Access Control' },
  { id: 'sharing', label: '4. Sharing of Information' },
  { id: 'cookies', label: '5. Cookies & Local Storage' },
  { id: 'rights-retention', label: '6. Your Rights & Data Retention' },
  { id: 'contact', label: '7. Contact Us' },
];

export const PrivacyPolicyPage = () => {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <>
      <Seo title="Privacy Policy" description={`Read the ${LEGAL_INFO.brandName} Privacy Policy covering student account security, Razorpay order records, and protected PDF access.`} path="/privacy-policy" />
      <LegalLayout activeTab="privacy" title="Privacy Policy" subtitle={`How ${LEGAL_INFO.brandName} collects, uses, stores, and safeguards your personal information.`} sections={SECTIONS} intro={<><strong>{LEGAL_INFO.brandName}</strong> (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;) respects your privacy and is committed to protecting your personal information. This Privacy Policy explains how we collect, use, store, and safeguard your data when you browse our website, create an account, purchase handwritten notes or roadmap PDFs, and access your student profile.</>}>
        <LegalSection id="information-we-collect" number="1" title="Information We Collect">
          <ul className="list-disc space-y-2.5 pl-5 marker:text-cobalt">
            <li><strong className="text-ink">Account Information:</strong> Your name, email address, and encrypted password when you register for a student account.</li>
            <li><strong className="text-ink">Order &amp; Transaction Data:</strong> Purchase records including the PDFs you buy, order status, transaction reference IDs, and timestamps. We do <em>not</em> store full card numbers or UPI PINs on our servers.</li>
            <li><strong className="text-ink">Usage &amp; Security Logs:</strong> IP address, browser type, and download timestamps recorded when you access purchased PDFs to prevent unauthorized sharing and protect your account.</li>
          </ul>
        </LegalSection>
        <LegalSection id="how-we-use" number="2" title="How We Use Your Information">
          <ul className="list-disc space-y-2.5 pl-5 marker:text-cobalt">
            <li>To create and manage your student account and verify your identity during login.</li>
            <li>To process orders, unlock purchased PDFs in your <strong className="text-ink">My Courses</strong> portal, and deliver time-limited secure download links.</li>
            <li>To send essential transactional messages such as order confirmations, password resets, and important updates regarding purchased notes.</li>
            <li>To maintain platform security, prevent piracy, and resolve technical or support requests.</li>
          </ul>
        </LegalSection>
        <LegalSection id="storage-security" number="3" title="Storage, Security & Access Control">
          <p>We implement industry-standard safeguards including encrypted password hashing, secure authentication tokens, and strict role-based access controls. Paid PDF files are stored in private cloud storage and are delivered only to verified buyers through short-lived, pre-signed links generated after authentication.</p>
        </LegalSection>
        <LegalSection id="sharing" number="4" title="Sharing of Information">
          <p>We do not sell, rent, or trade your personal information. We share limited data only with trusted service providers strictly necessary to operate the platform &mdash; such as cloud hosting, private file storage, and payment processing partners (Razorpay) &mdash; or when required by applicable law.</p>
        </LegalSection>
        <LegalSection id="cookies" number="5" title="Cookies & Local Storage">
          <p>We use essential browser storage or cookies solely to keep you signed in, remember your session preferences, and protect forms against unauthorized requests. You may disable cookies in your browser settings, though some features such as staying logged in to <strong className="text-ink">My Courses</strong> may not work properly.</p>
        </LegalSection>
        <LegalSection id="rights-retention" number="6" title="Your Rights & Data Retention">
          <p>We retain your account and order history for as long as your account remains active or as required for legal and accounting compliance. You may request access to, correction of, or deletion of your personal data by emailing <a href={`mailto:${LEGAL_INFO.supportEmail}`} className="font-semibold text-cobalt underline underline-offset-2">{LEGAL_INFO.supportEmail}</a>. Please note that deleting your account may permanently revoke access to your purchased PDFs.</p>
        </LegalSection>
        <LegalSection id="contact" number="7" title="Contact Us">
          <p>If you have any questions about this Privacy Policy, please contact us at <a href={`mailto:${LEGAL_INFO.supportEmail}`} className="font-semibold text-cobalt underline underline-offset-2">{LEGAL_INFO.supportEmail}</a> or write to <strong className="text-ink">{LEGAL_INFO.businessAddress}</strong>.</p>
        </LegalSection>
      </LegalLayout>
    </>
  );
};

export default PrivacyPolicyPage;
 * ============================================================================ */

import React, { useEffect } from 'react';
import LegalLayout, { LegalSection } from '../components/LegalLayout';
import Seo from '../components/Seo';
import { LEGAL_INFO } from '../config/legal';

const SECTIONS = [
  { id: 'information-we-collect', label: '1. Information We Collect' },
  { id: 'how-we-use', label: '2. How We Use Your Information' },
  { id: 'storage-security', label: '3. Storage, Security & Access Control' },
  { id: 'sharing', label: '4. Sharing of Information' },
  { id: 'cookies', label: '5. Cookies & Local Storage' },
  { id: 'rights-retention', label: '6. Your Rights & Data Retention' },
  { id: 'contact', label: '7. Contact Us' },
];

export const PrivacyPolicyPage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Seo
        title="Privacy Policy"
        description={`Read the ${LEGAL_INFO.brandName} Privacy Policy covering student account security, Razorpay order records, and protected PDF access.`}
        path="/privacy-policy"
      />
      <LegalLayout
        activeTab="privacy"
        title="Privacy Policy"
        subtitle={`How ${LEGAL_INFO.brandName} collects, uses, stores, and safeguards your personal information.`}
        sections={SECTIONS}
        intro={
          <>
            <strong>{LEGAL_INFO.brandName}</strong> (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or
            &ldquo;us&rdquo;) respects your privacy and is committed to protecting your personal
            information. This Privacy Policy explains how we collect, use, store, and safeguard your
            data when you browse our website, create an account, purchase handwritten notes or
            roadmap PDFs, and access your student profile.
          </>
        }
      >
        <LegalSection id="information-we-collect" number="1" title="Information We Collect">
          <ul className="list-disc space-y-2.5 pl-5 marker:text-[#0B66D1]">
            <li>
              <strong className="text-[#050C6C]">Account Information:</strong> Your name, email
              address, and encrypted password when you register for a student account.
            </li>
            <li>
              <strong className="text-[#050C6C]">Order &amp; Transaction Data:</strong> Purchase
              records including the PDFs you buy, order status, transaction reference IDs, and
              timestamps. We do <em>not</em> store full card numbers or UPI PINs on our servers.
            </li>
            <li>
              <strong className="text-[#050C6C]">Usage &amp; Security Logs:</strong> IP address,
              browser type, and download timestamps recorded when you access purchased PDFs to
              prevent unauthorized sharing and protect your account.
            </li>
          </ul>
        </LegalSection>

        <LegalSection id="how-we-use" number="2" title="How We Use Your Information">
          <ul className="list-disc space-y-2.5 pl-5 marker:text-[#0B66D1]">
            <li>To create and manage your student account and verify your identity during login.</li>
            <li>
              To process orders, unlock purchased PDFs in your{' '}
              <strong className="text-[#050C6C]">My Courses</strong> portal, and deliver
              time-limited secure download links.
            </li>
            <li>
              To send essential transactional messages such as order confirmations, password resets,
              and important updates regarding purchased notes.
            </li>
            <li>
              To maintain platform security, prevent piracy, and resolve technical or support
              requests.
            </li>
          </ul>
        </LegalSection>

        <LegalSection id="storage-security" number="3" title="Storage, Security & Access Control">
          <p>
            We implement industry-standard safeguards including encrypted password hashing, secure
            authentication tokens, and strict role-based access controls. Paid PDF files are stored
            in private cloud storage and are delivered only to verified buyers through short-lived,
            pre-signed links generated after authentication.
          </p>
        </LegalSection>

        <LegalSection id="sharing" number="4" title="Sharing of Information">
          <p>
            We do not sell, rent, or trade your personal information. We share limited data only
            with trusted service providers strictly necessary to operate the platform &mdash; such
            as cloud hosting, private file storage, and payment processing partners (Razorpay)
            &mdash; or when required by applicable law.
          </p>
        </LegalSection>

        <LegalSection id="cookies" number="5" title="Cookies & Local Storage">
          <p>
            We use essential browser storage or cookies solely to keep you signed in, remember your
            session preferences, and protect forms against unauthorized requests. You may disable
            cookies in your browser settings, though some features such as staying logged in to{' '}
            <strong className="text-[#050C6C]">My Courses</strong> may not work properly.
          </p>
        </LegalSection>

        <LegalSection id="rights-retention" number="6" title="Your Rights & Data Retention">
          <p>
            We retain your account and order history for as long as your account remains active or
            as required for legal and accounting compliance. You may request access to, correction
            of, or deletion of your personal data by emailing{' '}
            <a
              href={`mailto:${LEGAL_INFO.supportEmail}`}
              className="font-bold text-[#0B66D1] underline underline-offset-2"
            >
              {LEGAL_INFO.supportEmail}
            </a>
            . Please note that deleting your account may permanently revoke access to your purchased
            PDFs.
          </p>
        </LegalSection>

        <LegalSection id="contact" number="7" title="Contact Us">
          <p>
            If you have any questions about this Privacy Policy, please contact us at{' '}
            <a
              href={`mailto:${LEGAL_INFO.supportEmail}`}
              className="font-bold text-[#0B66D1] underline underline-offset-2"
            >
              {LEGAL_INFO.supportEmail}
            </a>{' '}
            or write to <strong className="text-[#050C6C]">{LEGAL_INFO.businessAddress}</strong>.
          </p>
        </LegalSection>
      </LegalLayout>
    </>
  );
};

export default PrivacyPolicyPage;
