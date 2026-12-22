import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PianoChord } from "./PianoChord";

const theme = {
  primaryColor: "#222",
  textColor: "#fff",
  fretPositionColor: "#888",
  highlightColor: "#f50057",
};

const count = (html: string, needle: string) => html.split(needle).length - 1;

describe("PianoChord", () => {
  it("renders nothing without a chord", () => {
    expect(renderToStaticMarkup(<PianoChord chord={null} />)).toBe("");
    expect(renderToStaticMarkup(<PianoChord chord={undefined} />)).toBe("");
  });

  it("highlights exactly the pressed keys of C major", () => {
    const html = renderToStaticMarkup(
      <PianoChord chord={{ midi: [60, 64, 67, 64] }} theme={theme} />,
    );
    expect(count(html, 'fill="#f50057"')).toBe(3);
    expect(html).toContain(">C<");
    expect(html).toContain(">E<");
    expect(html).toContain(">G<");
  });

  it("renders the keyboard without highlight when no note is valid", () => {
    const html = renderToStaticMarkup(
      <PianoChord chord={{ midi: [5, 60.5] }} theme={theme} />,
    );
    expect(html).toContain("<svg");
    expect(count(html, 'fill="#f50057"')).toBe(0);
    expect(count(html, "<rect")).toBe(24); // C4..B5
  });

  it("has no text in lite mode", () => {
    const html = renderToStaticMarkup(
      <PianoChord chord={{ midi: [60, 64, 67] }} theme={theme} lite />,
    );
    expect(html).not.toContain("<text");
    expect(count(html, "<circle")).toBe(3);
  });

  it("draws no markers when labels are shown", () => {
    const html = renderToStaticMarkup(<PianoChord chord={{ midi: [60, 61] }} />);
    expect(html).not.toContain("<circle");
  });

  it("uses notes as labels", () => {
    const html = renderToStaticMarkup(
      <PianoChord
        chord={{ midi: [46, 60, 63, 67, 70], notes: ["Bb", "C", "Eb", "G", "Bb"] }}
        theme={theme}
      />,
    );
    expect(count(html, ">Bb<")).toBe(2);
    expect(html).toContain(">Eb<");
    expect(html).not.toContain(">A#<");
    expect(html).not.toContain(">D#<");
  });

  it("labels octaves under every C", () => {
    const html = renderToStaticMarkup(<PianoChord chord={{ midi: [48, 52, 55] }} />);
    expect(html).toContain(">C3<");
    expect(html).toContain(">C4<");
  });

  it("draws exactly the given range, snapped to white keys", () => {
    const html = renderToStaticMarkup(
      <PianoChord chord={{ midi: [64] }} range={{ from: 61, to: 70 }} />,
    );
    expect(count(html, "<rect")).toBe(12); // C4..B4
    expect(html).toContain('viewBox="0 0 71 56"');
  });

  it("uses the automatic range when a range bound is not finite", () => {
    const html = renderToStaticMarkup(
      <PianoChord chord={{ midi: [60, 64, 67] }} range={{ from: NaN, to: 83 }} theme={theme} />,
    );
    expect(count(html, "<rect")).toBe(24); // C4..B5
    expect(count(html, 'fill="#f50057"')).toBe(3);
  });

  it("warns once in development about notes outside a fixed range", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const element = (
      <PianoChord chord={{ midi: [48, 52, 64] }} range={{ from: 60, to: 71 }} />
    );
    renderToStaticMarkup(element);
    renderToStaticMarkup(element);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain("48, 52");
    warn.mockRestore();
  });

  it("is hidden from assistive tech without a title", () => {
    const html = renderToStaticMarkup(<PianoChord chord={{ midi: [60] }} />);
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain("role=");
  });

  it("gets an accessible name from title", () => {
    const html = renderToStaticMarkup(
      <PianoChord chord={{ midi: [60] }} title="Cm7/Bb" />,
    );
    expect(html).toContain('role="img"');
    expect(html).toContain("<title>Cm7/Bb</title>");
    expect(html).not.toContain("aria-hidden");
  });

  describe("keyWidth", () => {
    const svgAttrs = (html: string) => {
      const svg = html.match(/<svg[^>]*>/)![0];
      const attr = (name: string) => svg.match(new RegExp(` ${name}="([^"]*)"`))?.[1];
      return { width: attr("width"), height: attr("height"), viewBox: attr("viewBox") };
    };
    const oneOctave = { from: 60, to: 71 }; // C4..B4: 7 white keys, viewBox 71×56
    const twoOctaves = { from: 60, to: 83 }; // C4..B5: 14 white keys, viewBox 141×56

    it("is fluid by default", () => {
      const { width, height } = svgAttrs(
        renderToStaticMarkup(<PianoChord chord={{ midi: [60] }} />),
      );
      expect(width).toBe("100%");
      expect(height).toBeUndefined();
    });

    it("sets the pixel size to the viewBox size × keyWidth / 10", () => {
      const html = renderToStaticMarkup(
        <PianoChord chord={{ midi: [60] }} range={oneOctave} keyWidth={20} />,
      );
      expect(svgAttrs(html)).toEqual({ width: "142", height: "112", viewBox: "0 0 71 56" });
    });

    it("keeps the height and scales the width with the white keys across ranges", () => {
      const a = svgAttrs(
        renderToStaticMarkup(
          <PianoChord chord={{ midi: [60] }} range={oneOctave} keyWidth={24} />,
        ),
      );
      const b = svgAttrs(
        renderToStaticMarkup(
          <PianoChord chord={{ midi: [60] }} range={twoOctaves} keyWidth={24} />,
        ),
      );
      expect(a.height).toBe(b.height);
      expect(Number(a.height)).toBeCloseTo(134.4);
      expect(Number(a.width)).toBeCloseTo(71 * 2.4);
      expect(Number(b.width)).toBeCloseTo(141 * 2.4);
      // 7 more white keys → 7 × keyWidth wider
      expect(Number(b.width) - Number(a.width)).toBeCloseTo(7 * 24);
    });

    it("rounds the pixel size to 0.01 px", () => {
      const html = renderToStaticMarkup(
        <PianoChord chord={{ midi: [60] }} range={oneOctave} keyWidth={24.3} />,
      );
      // 71 × 2.43 = 172.53, 56 × 2.43 = 136.08 (136.07999999999998 unrounded)
      expect(svgAttrs(html)).toMatchObject({ width: "172.53", height: "136.08" });
    });

    it("leaves out the octave label row in lite mode", () => {
      const html = renderToStaticMarkup(
        <PianoChord chord={{ midi: [60] }} range={oneOctave} keyWidth={20} lite />,
      );
      expect(svgAttrs(html)).toEqual({ width: "142", height: "102", viewBox: "0 0 71 51" });
    });

    it.each([0, -5, NaN, Infinity, -Infinity])("ignores keyWidth=%s", (keyWidth) => {
      const { width, height } = svgAttrs(
        renderToStaticMarkup(<PianoChord chord={{ midi: [60] }} keyWidth={keyWidth} />),
      );
      expect(width).toBe("100%");
      expect(height).toBeUndefined();
    });
  });
});
