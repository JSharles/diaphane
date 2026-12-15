import { render, screen } from "@testing-library/react";
import type { ProjectMember } from "schemas";
import { describe, expect, it } from "vitest";
import { PersonCard, memberInitials } from "./person-card";

function developer(overrides: Partial<ProjectMember> = {}): ProjectMember {
  return {
    userId: "d",
    firstName: "Jean",
    lastName: "Dev",
    email: "jean@example.com",
    isAdmin: true,
    accountKind: "developer",
    image: null,
    roleTitle: null,
    company: null,
    phone: null,
    github: null,
    linkedin: null,
    malt: null,
    website: null,
    ...overrides,
  } as ProjectMember;
}

describe("PersonCard", () => {
  it("presents the developer with the eyebrow, their name, initials and role", () => {
    render(
      <PersonCard member={developer({ roleTitle: "Freelance developer" })} eyebrow="Your developer" />,
    );

    expect(screen.getByText("Your developer")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Jean Dev" })).toBeInTheDocument();
    expect(screen.getByText("JD")).toBeInTheDocument();
    expect(screen.getByText("Freelance developer")).toBeInTheDocument();
  });

  it("shows the company next to the role, for a client", () => {
    render(
      <PersonCard
        member={developer({ accountKind: "client", roleTitle: "CEO", company: "Cabinet Delorme" })}
        eyebrow="Your client"
      />,
    );

    expect(screen.getByText("CEO · Cabinet Delorme")).toBeInTheDocument();
  });

  it("takes the first letter of each name for the initials", () => {
    expect(memberInitials({ firstName: "ada", lastName: "lovelace" })).toBe("AL");
  });

  it("always offers email, and nothing else when the profile is empty", () => {
    render(<PersonCard member={developer()} eyebrow="Your developer" />);

    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("href", "mailto:jean@example.com");
    expect(links[0]).not.toHaveAttribute("target");
  });

  it("offers every channel filled in, opening web links in a new tab with a scheme", () => {
    render(
      <PersonCard
        member={developer({
          phone: "+33 6 12 34 56 78",
          linkedin: "linkedin.com/in/jean",
          github: "https://github.com/jean",
          malt: "malt.fr/profile/jean",
          website: "jean.dev",
        })}
        eyebrow="Your developer"
      />,
    );

    expect(screen.getByRole("link", { name: "phone" })).toHaveAttribute("href", "tel:+33612345678");
    expect(screen.getByRole("link", { name: "WhatsApp" })).toHaveAttribute(
      "href",
      "https://wa.me/33612345678",
    );
    expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "href",
      "https://linkedin.com/in/jean",
    );
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/jean",
    );
    expect(screen.getByRole("link", { name: "Malt" })).toHaveAttribute(
      "href",
      "https://malt.fr/profile/jean",
    );
    expect(screen.getByRole("link", { name: "website" })).toHaveAttribute(
      "href",
      "https://jean.dev",
    );
    expect(screen.getByRole("link", { name: "website" })).toHaveAttribute("target", "_blank");
  });

  it("leaves WhatsApp out when the phone is not in international form", () => {
    render(<PersonCard member={developer({ phone: "06 12 34 56 78" })} eyebrow="Your developer" />);

    expect(screen.getByRole("link", { name: "phone" })).toHaveAttribute("href", "tel:0612345678");
    expect(screen.queryByRole("link", { name: "WhatsApp" })).not.toBeInTheDocument();
  });
});
