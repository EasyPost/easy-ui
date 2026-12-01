import { render, screen } from "@testing-library/react";
import React from "react";
import { MarketingBanner } from "./MarketingBanner";

describe("<MarketingBanner />", () => {
  it("should render a banner with text", () => {
    render(<MarketingBanner>Banner text</MarketingBanner>);
    expect(screen.getByText("Banner text")).toBeInTheDocument();
  });

  it("should render a banner that has text with emphasis and importance", () => {
    render(
      <MarketingBanner emphasisText="Text with emphasis">
        Banner text
      </MarketingBanner>,
    );
    expect(screen.getByText(/Text with emphasis/i)).toBeInTheDocument();
    expect(screen.getByText(/Text with emphasis/i).tagName).toBe("STRONG");
  });

  it("should render a banner that automatically applies a delimeter", () => {
    render(
      <MarketingBanner emphasisText="Text with emphasis">
        Banner text
      </MarketingBanner>,
    );
    expect(screen.getByText("Text with emphasis:")).toBeInTheDocument();
  });

  it("should apply the primary color class", () => {
    render(<MarketingBanner color="primary">Banner text</MarketingBanner>);
    expect(screen.getByText("Banner text").closest("div")).toHaveAttribute(
      "class",
      expect.stringContaining("colorPrimary"),
    );
  });

  it("should render a banner with appropriate text color", () => {
    render(
      <MarketingBanner emphasisText="Text with emphasis">
        Banner text
      </MarketingBanner>,
    );
    expect(
      screen.getByText(/Text with emphasis/i).closest("strong"),
    ).toHaveAttribute("class", expect.stringContaining("subtitle1"));
    expect(screen.getByText("Banner text")).toHaveAttribute(
      "class",
      expect.stringContaining("body1"),
    );
  });
});
