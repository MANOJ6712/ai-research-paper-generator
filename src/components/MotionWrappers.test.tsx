import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  fadeInUp,
  fadeIn,
  staggerContainer,
  staggerItem,
  scaleIn,
  slideInLeft,
  slideInRight,
  PageTransition,
  StaggerGrid,
  StaggerItem,
  HoverCard,
} from "./MotionWrappers";

describe("MotionWrappers animation configs", () => {
  it("fadeInUp has correct initial and animate values", () => {
    expect(fadeInUp.initial).toEqual({ opacity: 0, y: 20 });
    expect(fadeInUp.animate).toEqual({ opacity: 1, y: 0 });
    expect(fadeInUp.transition.duration).toBe(0.5);
  });

  it("fadeIn has correct values", () => {
    expect(fadeIn.initial).toEqual({ opacity: 0 });
    expect(fadeIn.animate).toEqual({ opacity: 1 });
    expect(fadeIn.transition.duration).toBe(0.4);
  });

  it("staggerContainer has staggerChildren", () => {
    expect(staggerContainer.animate.transition.staggerChildren).toBe(0.1);
  });

  it("staggerItem has correct initial and animate", () => {
    expect(staggerItem.initial).toEqual({ opacity: 0, y: 20 });
    expect(staggerItem.animate).toEqual({ opacity: 1, y: 0 });
  });

  it("scaleIn starts scaled down and faded", () => {
    expect(scaleIn.initial).toEqual({ opacity: 0, scale: 0.9 });
    expect(scaleIn.animate).toEqual({ opacity: 1, scale: 1 });
  });

  it("slideInLeft slides from left", () => {
    expect(slideInLeft.initial).toEqual({ opacity: 0, x: -30 });
    expect(slideInLeft.animate).toEqual({ opacity: 1, x: 0 });
  });

  it("slideInRight slides from right", () => {
    expect(slideInRight.initial).toEqual({ opacity: 0, x: 30 });
    expect(slideInRight.animate).toEqual({ opacity: 1, x: 0 });
  });
});

describe("MotionWrappers components", () => {
  it("PageTransition renders children", () => {
    render(<PageTransition>Hello Page</PageTransition>);
    expect(screen.getByText("Hello Page")).toBeInTheDocument();
  });

  it("PageTransition applies className", () => {
    const { container } = render(
      <PageTransition className="my-class">Content</PageTransition>
    );
    expect(container.firstChild).toHaveClass("my-class");
  });

  it("StaggerGrid renders children", () => {
    render(<StaggerGrid>Grid Content</StaggerGrid>);
    expect(screen.getByText("Grid Content")).toBeInTheDocument();
  });

  it("StaggerGrid applies className", () => {
    const { container } = render(
      <StaggerGrid className="grid-class">Content</StaggerGrid>
    );
    expect(container.firstChild).toHaveClass("grid-class");
  });

  it("StaggerItem renders children", () => {
    render(<StaggerItem>Item Content</StaggerItem>);
    expect(screen.getByText("Item Content")).toBeInTheDocument();
  });

  it("HoverCard renders children", () => {
    render(<HoverCard>Hover Content</HoverCard>);
    expect(screen.getByText("Hover Content")).toBeInTheDocument();
  });

  it("HoverCard applies className", () => {
    const { container } = render(
      <HoverCard className="hover-class">Content</HoverCard>
    );
    expect(container.firstChild).toHaveClass("hover-class");
  });
});
