import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Text,
} from "@react-email/components";

// Email clients need inline styles and literal colors, so the no-hex rule is
// suspended in emails/ -- values mirror :root in app/globals.css. The message
// is whatever the founder typed; the footer lines match the other emails.
export function TownCrierEmail({
  message,
  unsubscribeUrl,
}: {
  message: string;
  unsubscribeUrl: string;
}) {
  return (
    <Html>
      <Head />
      <Preview>{message.slice(0, 120)}</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Heading style={headingStyle}>SWAMP MAGAZINE</Heading>
          <Text style={textStyle}>{message}</Text>
          <Hr style={ruleStyle} />
          <Text style={fineStyle}>
            From Lalo Farro. You are getting this because you asked for your
            finger on the pulse.{" "}
            <Link href={unsubscribeUrl} style={linkStyle}>
              Unsubscribe
            </Link>
            .
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const bodyStyle = {
  backgroundColor: "#f4eddd",
  color: "#16110d",
  fontFamily: "Arial, Helvetica, sans-serif",
  margin: 0,
  padding: "32px 16px",
};

const containerStyle = {
  border: "2px solid #e0361f",
  maxWidth: "480px",
  padding: "32px",
};

const headingStyle = {
  color: "#e0361f",
  fontSize: "32px",
  fontWeight: 700 as const,
  letterSpacing: "0.02em",
  margin: "0 0 24px",
};

const textStyle = {
  fontSize: "14px",
  lineHeight: "1.5",
  margin: 0,
  // The typed line breaks survive.
  whiteSpace: "pre-wrap" as const,
};

const ruleStyle = {
  borderColor: "#e0361f",
  margin: "32px 0 16px",
};

const fineStyle = {
  fontSize: "11px",
  lineHeight: "1.5",
  margin: 0,
  opacity: 0.7,
};

const linkStyle = {
  color: "#16110d",
  textDecoration: "underline",
};
