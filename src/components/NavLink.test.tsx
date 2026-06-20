import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { NavLink } from "./NavLink";

function renderWithRouter(ui: React.ReactElement, initialEntries = ["/"]) {
  return render(<MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>);
}

describe("NavLink", () => {
  it("renders a link with the given text", () => {
    renderWithRouter(<NavLink to="/home">Home</NavLink>);
    expect(screen.getByText("Home")).toBeInTheDocument();
  });

  it("renders as an anchor element", () => {
    renderWithRouter(<NavLink to="/about">About</NavLink>);
    expect(screen.getByText("About").closest("a")).toBeInTheDocument();
  });

  it("applies base className", () => {
    renderWithRouter(
      <NavLink to="/test" className="base-class">
        Test
      </NavLink>
    );
    const link = screen.getByText("Test").closest("a");
    expect(link).toHaveClass("base-class");
  });

  it("applies activeClassName when route is active", () => {
    renderWithRouter(
      <NavLink to="/" activeClassName="active-class">
        Home
      </NavLink>,
      ["/"]
    );
    const link = screen.getByText("Home").closest("a");
    expect(link).toHaveClass("active-class");
  });

  it("does not apply activeClassName when route is not active", () => {
    renderWithRouter(
      <NavLink to="/other" activeClassName="active-class">
        Other
      </NavLink>,
      ["/"]
    );
    const link = screen.getByText("Other").closest("a");
    expect(link).not.toHaveClass("active-class");
  });

  it("links to the correct path", () => {
    renderWithRouter(<NavLink to="/dashboard">Dashboard</NavLink>);
    const link = screen.getByText("Dashboard").closest("a");
    expect(link).toHaveAttribute("href", "/dashboard");
  });

  it("has the displayName 'NavLink'", () => {
    expect(NavLink.displayName).toBe("NavLink");
  });
});
