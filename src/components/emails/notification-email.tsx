import {
  Body,
  Button,
  Container,
  Head,
  Hr,
  Html,
  Img,
  Preview,
  Section,
  Text,
} from '@react-email/components';
import * as React from 'react';

interface NotificationEmailProps {
  name: string;
}

const baseUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : 'http://localhost:9002';

export const NotificationEmail = ({
  name = 'Valued User',
}: NotificationEmailProps) => (
  <Html>
    <Head />
    <Preview>Your SmartSleep Notification Settings Have Been Updated</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={logoContainer}>
            <Img
                src={`${baseUrl}/logo.png`}
                width="40"
                height="40"
                alt="SmartSleep Logo"
            />
        </Section>
        <Section style={box}>
          <Text style={paragraph}>
            Hi {name},
          </Text>
          <Text style={paragraph}>
            This is a confirmation that your notification settings for SmartSleep Insights have been successfully updated.
          </Text>
          <Text style={paragraph}>
            You can manage your preferences at any time by visiting the settings page in your dashboard.
          </Text>
          <Button style={button} href={`${baseUrl}/dashboard/settings`}>
            Go to Settings
          </Button>
        </Section>
        <Hr style={hr} />
        <Text style={footer}>
          SmartSleep Insights - Your personal AI-powered sleep coach.
        </Text>
      </Container>
    </Body>
  </Html>
);

export default NotificationEmail;

const main = {
  backgroundColor: '#f6f9fc',
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '20px 0 48px',
  marginBottom: '64px',
  borderRadius: '8px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
};

const logoContainer = {
    padding: "20px 0",
    textAlign: 'center' as const,
};

const box = {
  padding: '0 48px',
};

const hr = {
  borderColor: '#e6ebf1',
  margin: '20px 0',
};

const paragraph = {
  color: '#525f7f',
  fontSize: '16px',
  lineHeight: '24px',
  textAlign: 'left' as const,
};

const button = {
  backgroundColor: '#656ee8',
  borderRadius: '5px',
  color: '#fff',
  fontSize: '16px',
  fontWeight: 'bold',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'block',
  width: '100%',
  padding: '12px',
};

const footer = {
  color: '#8898aa',
  fontSize: '12px',
  lineHeight: '16px',
  textAlign: 'center' as const,
};
