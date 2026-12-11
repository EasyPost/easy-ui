import LinkIcon from "@easypost/easy-ui-icons/Link";
import React, { ReactNode, useState } from "react";
import { Card } from "../Card";
import { CodeBlock } from "../CodeBlock";
import { SnippetLanguage } from "../CodeSnippet/SyntaxHighlighter";
import { Icon } from "../Icon";
import { Text } from "../Text";

import styles from "./AppShellStories.module.scss";

/*
 * A page from EasyPost's docs site, for the docs site story: the Address
 * Verification Guide, from easypost-web-docs, with its content and its
 * format, which the site builds from Easy UI. Its links go nowhere here.
 */

export const guideSections = [
  { id: "verification-process", title: "Verification Process" },
  {
    id: "street-name-abbreviation-behavior",
    title: "Street Name Abbreviation Behavior",
  },
  {
    id: "street1-to-street2-splitting-logic",
    title: "Street1-to-Street2 Splitting Logic",
  },
  { id: "international-avs", title: "International AVS" },
  { id: "verifying-an-address", title: "Verifying an Address" },
  { id: "strict-verifying-an-address", title: "Strict-Verifying an Address" },
  { id: "additional-resources", title: "Additional Resources" },
];

const address = `"street1": "000 unknown street",
      "city": "Not A City",
      "state": "ZZ",
      "zip": "00001",
      "country": "US",
      "email": "test@example.com",
      "phone": "5555555555"`;

function requests(param: "verify" | "verify_strict") {
  return [
    {
      language: "shell" as const,
      code: `curl -X POST https://api.easypost.com/v2/addresses \\
  -u "EASYPOST_API_KEY": \\
  -H 'Content-Type: application/json' \\
  -d '{
    "address": {
      ${address}
    },
    "${param}": true
  }'`,
    },
    {
      language: "javascript" as const,
      code: `const EasyPostClient = require('@easypost/api');

const client = new EasyPostClient('EASYPOST_API_KEY');

(async () => {
  const address = await client.Address.create({
    ${param}: true,
    street1: '000 unknown street',
    city: 'Not A City',
    state: 'ZZ',
    zip: '00001',
    country: 'US',
    email: 'test@example.com',
    phone: '5555555555',
  });

  console.log(address);
})();`,
    },
    {
      language: "python" as const,
      code: `import easypost

client = easypost.EasyPostClient("EASYPOST_API_KEY")

address = client.address.create(
    ${param}=True,
    street1="000 unknown street",
    city="Not A City",
    state="ZZ",
    zip="00001",
    country="US",
    email="test@example.com",
    phone="5555555555",
)

print(address)`,
    },
  ];
}

/** The site's request block: an endpoint header over a snippet per language */
function ApiRequestCodeBlock({ param }: { param: "verify" | "verify_strict" }) {
  const [language, setLanguage] = useState<SnippetLanguage>("shell");
  return (
    <CodeBlock language={language} onLanguageChange={setLanguage}>
      <CodeBlock.Header color="primary">
        <span className={styles.guideEndpoint}>POST /addresses</span>
      </CodeBlock.Header>
      {requests(param).map(({ language: lang, code }) => (
        <CodeBlock.Snippet
          key={lang}
          language={lang}
          code={code}
          maxLines={12}
          showLineNumbers
        />
      ))}
    </CodeBlock>
  );
}

function Code({ children }: { children: ReactNode }) {
  return <code className={styles.guideCode}>{children}</code>;
}

function A({ children }: { children: ReactNode }) {
  return <a href="#guide">{children}</a>;
}

function H2({ id, children }: { id: string; children: ReactNode }) {
  return (
    <Text as="h2" variant="heading3" color="primary.700">
      <span id={id}>{children}</span>
    </Text>
  );
}

function H3({ children }: { children: ReactNode }) {
  return (
    <Text as="h3" variant="heading4" color="primary.700">
      {children}
    </Text>
  );
}

function Note({
  status,
  children,
}: {
  status: "warning" | "danger";
  children: ReactNode;
}) {
  return (
    <Card variant="flagged" status={status}>
      <p className={styles.guideNote}>{children}</p>
    </Card>
  );
}

function RelatedCard({ title, url }: { title: string; url: string }) {
  return (
    <a href="#guide" className={styles.guideRelated}>
      <Card variant="outlined" padding="3">
        <div className={styles.guideRelatedBody}>
          <span className={styles.guideRelatedTop}>
            <Text variant="overline" color="neutral.600">
              RELATED
            </Text>
            <Icon symbol={LinkIcon} color="primary.800" />
          </span>
          <Text as="span" variant="heading5" color="primary.700">
            {title}
          </Text>
          <Text variant="body2" color="neutral.600" truncate>
            {url}
          </Text>
        </div>
      </Card>
    </a>
  );
}

export function AddressVerificationGuide() {
  return (
    <div className={styles.guide}>
      <Text as="h1" variant="heading2" color="primary.700">
        Address Verification Guide
      </Text>
      <p>
        This guide outlines EasyPost&apos;s Address Verification services,
        including background information on general AVS and a tutorial on
        verifying addresses using the EasyPost API.
      </p>
      <p>
        For an introduction to EasyPost&apos;s API, refer to the{" "}
        <A>Getting Started Guide</A>.
      </p>

      <hr />

      <H2 id="verification-process">Verification Process</H2>
      <p>
        Address verification uses the <A>Address</A> object in combination with
        the <A>Verifications</A> object.
      </p>
      <p>
        Verification occurs when the <Code>verify</Code>,{" "}
        <Code>verify_strict</Code>, or <Code>verify_carrier</Code> parameters
        are included in the request.
      </p>
      <Note status="warning">
        <strong>Note:</strong> Including the <Code>verify</Code> or{" "}
        <Code>verify_strict</Code> parameter enables address verification,
        regardless of whether the value is <Code>true</Code> or{" "}
        <Code>false</Code>. To prevent verification, omit these parameters
        entirely.
      </Note>
      <p>
        When <Code>verify_carrier</Code> is used, the response includes a{" "}
        <Code>verifications</Code> dictionary with a <Code>verify_carrier</Code>{" "}
        key indicating the carrier used (e.g.,{" "}
        <Code>
          &quot;verifications&quot;: {"{"} ..., &quot;verify_carrier&quot;:
          &quot;fedex&quot; {"}"}
        </Code>
        ).
      </p>
      <p>
        When these parameters are included in the <A>Address creation</A>{" "}
        request, the response includes associated verification attributes, such
        as <Code>zip4</Code> and <Code>delivery</Code>.
      </p>
      <Note status="danger">
        <strong>Note:</strong> The <Code>verify_strict</Code> parameter performs
        the same corrections as <Code>verify</Code>, but returns an error if the
        address cannot be verified. Correctable addresses are still corrected
        and returned.
      </Note>
      <H3>Attributes</H3>
      <ul>
        <li>
          <Code>zip4</Code>: Available for U.S. addresses; verifies the Zip+4
          code.
        </li>
        <li>
          <Code>delivery</Code>: Checks full address deliverability and may
          apply minor corrections to spelling or formatting.
        </li>
        <li>
          <Code>carrier</Code>: Returned when <Code>verify_carrier</Code> is
          provided in combination with <Code>verify</Code> or{" "}
          <Code>verify_strict</Code> (set to <Code>true</Code>); indicates
          carrier-grade verification performed by UPS or FedEx.
        </li>
      </ul>
      <H3>Verification Response</H3>
      <p>
        Verification results appear in the <A>Verifications</A> object of the
        returned <A>Address</A>. Possible responses include:
      </p>
      <ul>
        <li>
          <Code>success</Code>: The address was successfully verified.
        </li>
        <li>
          <Code>errors</Code>: Indicates a verification failure, with one or
          more error messages provided.
        </li>
        <li>
          <Code>details</Code>: Additional data related to the verification,
          such as the longitude and latitude of the address.
        </li>
      </ul>

      <hr />

      <H2 id="street-name-abbreviation-behavior">
        Street Name Abbreviation Behavior
      </H2>
      <p>
        As of August 25, 2025, EasyPost no longer abbreviates street names when
        verifying addresses through <strong>USPS</strong>. Abbreviation is
        applied only when the validated <Code>street1</Code> field{" "}
        <strong>exceeds 40 characters</strong>. This change does not affect
        address verification performed through other carriers.
      </p>

      <hr />

      <H2 id="street1-to-street2-splitting-logic">
        Street1-to-Street2 Splitting Logic
      </H2>
      <p>
        For U.S. and Canada addresses, if <Code>street1</Code> exceeds 35
        characters, <Code>street2</Code> is empty, and the end of{" "}
        <Code>street1</Code> contains a recognized unit number format (e.g.,
        “Apt 101”, “Suite 205”, “Unit #99833”), the unit number is moved to{" "}
        <Code>street2</Code>.
      </p>
      <p>This behavior ensures better address formatting and verification.</p>
      <div className={styles.guideTable}>
        <table>
          <tbody>
            <tr>
              <td>
                <strong>Before:</strong>
              </td>
              <td>
                street1: &quot;417 Montgomery St Floor 5&quot;
                <br />
                street2: &quot;&quot;
              </td>
            </tr>
            <tr>
              <td>
                <strong>After:</strong>
              </td>
              <td>
                street1: &quot;417 Montgomery St&quot;
                <br />
                street2: &quot;Floor 5&quot;
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <hr />

      <H2 id="international-avs">International AVS</H2>
      <p>
        International address verification uses similar objects and responses,
        but <Code>zip4</Code> is not supported for non-U.S. addresses.
      </p>
      <Note status="warning">
        <strong>Note:</strong> International AVS is a premium stand-alone
        service that must be enabled before use. For more information about
        enabling international AVS, contact an <A>EasyPost representative</A>.
      </Note>

      <hr />

      <H2 id="verifying-an-address">Verifying an Address</H2>
      <ApiRequestCodeBlock param="verify" />

      <hr />

      <H2 id="strict-verifying-an-address">Strict-Verifying an Address</H2>
      <ApiRequestCodeBlock param="verify_strict" />

      <hr />

      <H2 id="additional-resources">Additional Resources</H2>
      <div className={styles.guideCards}>
        <RelatedCard
          title="Getting Started Guide"
          url="https://docs.easypost.com/guides/getting-started"
        />
        <RelatedCard
          title="API Docs - Address"
          url="https://docs.easypost.com/docs/addresses"
        />
      </div>
    </div>
  );
}
