// A small drawing for each line of figures: flat faces lit by the line's own colour (globals.css, the `wall` block, `data-k`).
// Ours, and generic on purpose: no character, no maker's packaging, no logo. Client-safe.
type Face = [light: 1 | 2 | 3 | 4, path: string];

const disc = (cx: number, cy: number, rx: number, ry = rx) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
const stand = (rx: number): Face => [4, disc(18, 31, rx, 2.6)];

const DRAWN: Record<string, Face[]> = {
  all: [
    [1, "M5 5h11v11H5z"],
    [2, "M20 5h11v11H20z"],
    [3, "M5 20h11v11H5z"],
    [4, "M20 20h11v11H20z"],
  ],
  // A big square head on a small body.
  "funko-pop": [stand(8), [2, "M13.500 22h9v8h-9z"], [1, "M9 5h18a4 4 0 0 1 4 4v9a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V9a4 4 0 0 1 4-4z"], [3, "M9 5h18a4 4 0 0 1 4 4v1.500H5V9a4 4 0 0 1 4-4z"], [4, disc(12.5, 15.5, 2.5)], [4, disc(23.5, 15.5, 2.5)]],
  // A closed box with a question mark's place left blank: a blind box.
  "pop-mart": [[1, "M5 12h18v19H5z"], [4, "M23 12l8-4v18l-8 5z"], [3, "M5 12l8-5h18l-8 5z"], [2, disc(14, 21.5, 5)], [4, disc(14, 21.5, 1.900)]],
  // A round head on a tiny body, on its round base.
  nendoroid: [stand(10), [2, "M14 20h8l1.500 10h-11z"], [1, disc(18, 13, 10.5, 9.5)], [3, "M8 11.500a10.500 9.500 0 0 1 20 0c-4 1.500-6-1-7.500-3-2 3-8 4-12.500 3z"], [4, disc(14.2, 15.4, 1.4, 1.9)], [4, disc(21.8, 15.4, 1.4, 1.900)]],
  // Joints and an arm: posed in mid-stride.
  figma: [[4, "M27 32h-9v-2h9z"], [4, "M25 30h-2V19h2z"], [2, "M11 14l-6 5 1.600 2 7-4.500zM22 13.500l6.500-5 1.500 2-7 6z"], [1, "M12 11h10l-1.500 11h-7z"], [2, "M13.500 21l-4 9.500h3l4.300-9zM17.500 21l6 5.500 1.800-2-5-4.500z"], [3, disc(17, 6.5, 4)]],
  // A standing figure on a wide base.
  "pop-up-parade": [stand(11), [2, "M15 22h2.600v8.500H15zM18.600 22h2.600v8.500h-2.600z"], [1, "M14 11.500h8.200l2.800 12H11.200z"], [2, "M14 12l-4 8 2 1 3.200-6zM22.200 12l4 8-2 1-3.200-6z"], [3, disc(18, 7, 4)]],
};

export function LineArt({ line }: { line: string }) {
  return (
    <svg aria-hidden viewBox="0 0 36 36" data-k={line} className="kind-art">
      {(DRAWN[line] ?? DRAWN.all).map(([light, d], i) => (
        <path key={i} d={d} className={`ka-${light}`} />
      ))}
    </svg>
  );
}
