import { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";
import { Text } from "../Text";
import { VerticalStack } from "../VerticalStack";
import { CodeSnippet, CodeSnippetProps } from "./CodeSnippet";
import { SnippetLanguages, SnippetLanguage } from "./SyntaxHighlighter";

type Story = StoryObj<typeof CodeSnippet>;

const Template = (args: CodeSnippetProps) => (
  <CodeSnippet
    {...args}
    code={getSnippets()[args.language ?? SnippetLanguages.TEXT]}
  />
);

const meta: Meta<typeof CodeSnippet> = {
  title: "Components/Code/CodeSnippet",
  component: CodeSnippet,
  args: {
    language: SnippetLanguages.JAVASCRIPT,
    showLineNumbers: false,
    maxLines: undefined,
  },
  excludeStories: ["getSnippets", "getSnippetEntries"],
};

export default meta;

export const Default: Story = {
  render: Template.bind({}),
};

export const LineNumbers: Story = {
  render: Template.bind({}),
  args: {
    showLineNumbers: true,
  },
};

export const MaxLines: Story = {
  render: Template.bind({}),
  args: {
    maxLines: 8,
    showLineNumbers: true,
  },
};

export const TabIndentation: Story = {
  render: Template.bind({}),
  args: {
    language: SnippetLanguages.GO,
    showLineNumbers: true,
  },
};

export const PlainText: Story = {
  render: Template.bind({}),
  args: {
    language: SnippetLanguages.TEXT,
  },
};

/**
 * Tab-indented code next to every gutter width, mixed with spaces, and under
 * the letter-spacing that docs.easypost.com inherits. Each indent level should
 * land on the same 4-character tab stop as the line above it.
 */
export const TabStress: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <VerticalStack gap="3">
      {getTabStressCases().map(({ title, ...props }) => (
        <VerticalStack key={title} gap="1">
          <Text variant="subtitle2">{title}</Text>
          {title.startsWith("Inherited letter-spacing") ? (
            <div className="tab-stress-inherited-letter-spacing">
              <style>{`
                .tab-stress-inherited-letter-spacing { letter-spacing: 0.5px; }
                .tab-stress-inherited-letter-spacing code { letter-spacing: normal; }
              `}</style>
              <CodeSnippet {...props} />
            </div>
          ) : (
            <CodeSnippet {...props} />
          )}
        </VerticalStack>
      ))}
    </VerticalStack>
  ),
};

function getTabStressCases(): (CodeSnippetProps & { title: string })[] {
  const short = [
    "func ok() bool {",
    "\tif true {",
    "\t\treturn true",
    "\t}",
    "\treturn false",
    "}",
  ].join("\n");

  const medium = [
    "package example",
    "",
    "type Address struct {",
    '\tStreet1 string `json:"street1"`',
    '\tCity    string `json:"city"`',
    '\tZip     string `json:"zip"`',
    "}",
    "",
    "func verify(a *Address) error {",
    '\tif a.Zip == "" {',
    '\t\treturn errors.New("zip is required")',
    "\t}",
    "",
    "\tfor _, line := range []string{a.Street1, a.City} {",
    '\t\tif line == "" {',
    "\t\t\tcontinue",
    "\t\t}",
    "\t}",
    "\treturn nil",
    "}",
  ].join("\n");

  const long = [
    "func long() {",
    ...Array.from({ length: 104 }, (_, i) =>
      i % 4 === 0
        ? `\tif step(${i}) {`
        : i % 4 === 3
          ? "\t}"
          : `\t\tfmt.Println(${i})`,
    ),
    "}",
  ].join("\n");

  const deep = Array.from({ length: 9 }, (_, depth) =>
    depth === 0 ? "level 0" : `${"\t".repeat(depth)}level ${depth}`,
  ).join("\n");

  const mixed = [
    "no indent",
    "\tone tab",
    "    four spaces",
    "  \ttwo spaces, then a tab (snaps to the first tab stop)",
    "\t  one tab, then two spaces",
    " \t\tone space, then two tabs",
    "\t\t\tthree tabs",
  ].join("\n");

  const midLine = [
    "name\tqty\tprice",
    "box\t2\t1.50",
    "envelope\t10\t0.25",
    "pallet\t1\t40.00",
    "\tindented\t3\t9.99",
  ].join("\n");

  const whitespaceOnly = [
    "func gaps() {",
    "\tfirst()",
    "\t",
    "\t\t",
    "\tsecond()\t\t// trailing tabs before a comment",
    "}",
  ].join("\n");

  return [
    {
      title: "Tabs, under 10 lines (one-digit gutter)",
      code: short,
      language: "go",
      showLineNumbers: true,
    },
    {
      title: "Tabs with space alignment, 10 to 99 lines (two-digit gutter)",
      code: medium,
      language: "go",
      showLineNumbers: true,
    },
    {
      title: "Tabs, over 99 lines (three-digit gutter), with maxLines",
      code: long,
      language: "go",
      showLineNumbers: true,
      maxLines: 10,
    },
    {
      title: "Deep nesting",
      code: deep,
      language: "text",
      showLineNumbers: true,
    },
    {
      title: "Tabs and spaces mixed at the start of a line",
      code: mixed,
      language: "text",
      showLineNumbers: true,
    },
    {
      title: "Tabs mid-line",
      code: midLine,
      language: "text",
      showLineNumbers: true,
    },
    {
      title: "Whitespace-only lines and trailing tabs",
      code: whitespaceOnly,
      language: "go",
      showLineNumbers: true,
    },
    {
      title: "Without line numbers",
      code: medium,
      language: "go",
    },
    {
      title: "Inherited letter-spacing, as on docs.easypost.com",
      code: medium,
      language: "go",
      showLineNumbers: true,
    },
  ];
}

function indentWithTabs(code: string) {
  return code.replace(/^(?: {2})+/gm, (indent) =>
    "\t".repeat(indent.length / 2),
  );
}

export function getSnippetEntries() {
  return Object.entries(getSnippets()) as [SnippetLanguage, string][];
}

export function getSnippets() {
  return {
    [SnippetLanguages.CSHARP]: `using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Newtonsoft.Json;
using EasyPost;
using EasyPost.Models.API;
using EasyPost.Parameters;

namespace EasyPostExamples
{
    public class Examples
    {
        public static async Task Main()
        {
            string apiKey = Environment.GetEnvironmentVariable("EASYPOST_API_KEY")!;

            var client = new EasyPost.Client(apiKey);

            Parameters.Tracker.Create parameters = new()
            {
                TrackingCode = "EZ1000000001",
                Carrier = "USPS"
            };

            Tracker tracker = await client.Tracker.Create(parameters);

            Console.WriteLine(JsonConvert.SerializeObject(tracker, Formatting.Indented));
        }
    }
}`,
    // gofmt indents with tabs. Written with two-space indents and converted
    // so the tabs survive formatting and transpiling.
    [SnippetLanguages.GO]: indentWithTabs(`package example

import (
  "fmt"
  "os"

  "github.com/EasyPost/easypost-go/v2"
)

func main() {
  apiKey := os.Getenv("EASYPOST_API_KEY")
  client := easypost.New(apiKey)

  tracker, _ := client.CreateTracker(
    &easypost.CreateTrackerOptions{
      TrackingCode: "EZ1000000001",
      Carrier:      "USPS",
    },
  )

  fmt.Println(tracker)
}`),
    [SnippetLanguages.JAVA]: `package trackers;

import com.easypost.exception.EasyPostException;
import com.easypost.model.Tracker;
import com.easypost.service.EasyPostClient;

import java.util.HashMap;

public class Create {
    public static void main(String[] args) throws EasyPostException {
        EasyPostClient client = new EasyPostClient(System.getenv("EASYPOST_API_KEY"));

        HashMap<String, Object> params = new HashMap<String, Object>();
        params.put("tracking_code", "EZ1000000001");
        params.put("carrier", "USPS");

        Tracker tracker = client.tracker.create(params);

        System.out.println(tracker);
    }
}`,
    [SnippetLanguages.JAVASCRIPT]: `const EasyPostClient = require('@easypost/api');

const client = new EasyPostClient(process.env.EASYPOST_API_KEY);

(async () => {
  const tracker = await client.Tracker.create({
    tracking_code: 'EZ1000000001',
    carrier: 'USPS',
  });

  console.log(tracker);
})();`,
    [SnippetLanguages.JSON]: `{
  "id": "trk_52af8b25ec1a4ca687a9691e0dc2198b",
  "object": "Tracker",
  "mode": "test",
  "tracking_code": "EZ1000000001",
  "status": "pre_transit",
  "status_detail": "status_update",
  "created_at": "2022-10-17T17:51:57Z",
  "updated_at": "2022-10-17T17:51:57Z",
  "signed_by": null,
  "weight": null,
  "est_delivery_date": "2022-10-17T17:51:57Z",
  "shipment_id": null,
  "carrier": "USPS",
  "tracking_details": [
    {
      "object": "TrackingDetail",
      "message": "Pre-Shipment Info Sent to USPS",
      "description": null,
      "status": "pre_transit",
      "status_detail": "status_update",
      "datetime": "2022-09-17T17:51:57Z",
      "source": "USPS",
      "carrier_code": null,
      "tracking_location": {
        "object": "TrackingLocation",
        "city": null,
        "state": null,
        "country": null,
        "zip": null
      }
    },
    {
      "object": "TrackingDetail",
      "message": "Shipping Label Created",
      "description": null,
      "status": "pre_transit",
      "status_detail": "status_update",
      "datetime": "2022-09-18T06:28:57Z",
      "source": "USPS",
      "carrier_code": null,
      "tracking_location": {
        "object": "TrackingLocation",
        "city": "HOUSTON",
        "state": "TX",
        "country": null,
        "zip": "77063"
      }
    }
  ],
  "carrier_detail": {
    "object": "CarrierDetail",
    "service": "First-Class Package Service",
    "container_type": null,
    "est_delivery_date_local": null,
    "est_delivery_time_local": null,
    "origin_location": "HOUSTON TX, 77001",
    "origin_tracking_location": {
      "object": "TrackingLocation",
      "city": "HOUSTON",
      "state": "TX",
      "country": null,
      "zip": "77063"
    },
    "destination_location": "CHARLESTON SC, 29401",
    "destination_tracking_location": null,
    "guaranteed_delivery_date": null,
    "alternate_identifier": null,
    "initial_delivery_attempt": null
  },
  "finalized": true,
  "is_return": false,
  "public_url": "https://track.easypost.com/djE6dHJrXzUyYWY4YjI1ZWMxYTRjYTY4N2E5NjkxZTBkYzIxOThi",
  "fees": [
    {
      "object": "Fee",
      "type": "TrackerFee",
      "amount": "0.02000",
      "charged": false,
      "refunded": false
    }
  ]
}`,
    [SnippetLanguages.PHP]: `<?php

$client = new \EasyPost\EasyPostClient(getenv('EASYPOST_API_KEY'));

$tracker = $client->tracker->create([
    'tracking_code' => 'EZ1000000001',
    'carrier' => 'USPS'
]);

echo $tracker;`,
    [SnippetLanguages.PYTHON]: `import os

import easypost

client = easypost.EasyPostClient(os.getenv("EASYPOST_API_KEY"))

tracker = client.tracker.create(
    tracking_code="EZ1000000001",
    carrier="USPS",
)

print(tracker)`,
    [SnippetLanguages.RUBY]: `require 'easypost'

client = EasyPost::Client.new(api_key: ENV['EASYPOST_API_KEY'])

tracker = client.tracker.create(
  tracking_code: 'EZ1000000001',
  carrier: 'USPS',
)

puts tracker`,
    [SnippetLanguages.SHELL]: `curl -X POST https://api.easypost.com/v2/trackers \
-u "$EASYPOST_API_KEY": \
-H 'Content-Type: application/json' \
-d '{
  "tracker": {
    "tracking_code": "EZ1000000001",
    "carrier": "USPS"
  }
}'`,
    [SnippetLanguages.TEXT]: `Content-Type: application/json
User-Agent: EasyPost/v2 WebhookFetcher
X-Hmac-Signature: hmac-sha256-hex=0f1e2d3c4b5a69788796a5b4c3d2e1f0`,
  };
}
