# Multi-View Project Tracker UI

A complex, highly-performant project management interface featuring Kanban, List, and Timeline views, custom Drag-and-Drop, Virtual Scrolling, and simulated Live Collaboration—built from scratch without external UI or behavior libraries.

## 🚀 Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```

3. **Build for Production**
   ```bash
   npm run build
   ```

## 🧠 Architecture & Decisions

### State Management: Zustand
I chose Zustand over React Context + useReducer for several reasons:
- **Performance**: Zustand allows components to subscribe only to the specific slices of state they need (e.g., `useStore(s => s.tasks)`). Context API triggers a re-render for *all* consumers whenever the value changes unless heavily optimized with `useMemo`.
- **Simplicity & Boilerplate**: Context requires setting up Providers, custom hooks, and complex reducer functions. Zustand provides a unified, mutable-style draft (often using immersed or just plain updates) with much less boilerplate, making actions like drag-and-drop easier to model globally.
- **Outside-React Access**: Zustand allows reading and writing state outside of React components, which was useful for easily integrating the mock heartbeat interval for collaboration.

### Virtual Scrolling Implementation
Virtual scrolling in the List view is implemented from scratch inside `VirtualScroll.tsx` to handle the 500+ tasks effortlessly:
1. An outer container limits height and captures `onScroll` events.
2. An inner generic placeholder div is set to `totalHeight = itemCount * itemHeight` to establish the scrollbar size.
3. On scroll, math calculates the `startIndex` (`Math.floor(scrollTop / itemHeight) - buffer`) and `endIndex`.
4. Only items in this computed visible slice are rendered, absolutely positioned at `index * itemHeight`. The buffer ensures smooth scrolling without visual tearing/flickering.

### Custom Drag & Drop Implementation
The dragging system is built purely with native pointer events (`pointerdown`, `pointermove`, `pointerup`) to support both mouse and touch gracefully, bypassing HTML5 Drag and Drop which is notoriously buggy across browsers:
1. `onPointerDown` initializes a global `dragInfo` state containing the exact pointer coordinates.
2. A generic cursor portal (`createPortal`) tracks the pointer and renders a stylized clone of the dragged card with opacity/shadow.
3. The original card is swapped for a dashed placeholder of exact dimensions to prevent layout shifting.
4. During `pointermove`, `document.elementFromPoint(e.clientX, e.clientY)` detects the hovered valid dropzone via custom `data-dropzone` attributes.
5. `onPointerUp` invokes the drop handler to change the status globally if dropped on a valid active zone; otherwise, clearing state causes the portal clone to vanish cleanly (simulating snap-back).

---

## 📝 Developer Explanation (150-250 Words)

The hardest UI problem I solved was orchestrating the custom drag-and-drop combined with the live collaboration indicators without causing mass re-renders or layout stuttering. Tracking exact pointer bounds globally while avoiding standard HTML5 `draggable` meant manually intercepting `pointermove` on the window and constantly identifying `elementFromPoint(x, y)` to dynamically update hover highlights on valid Kanban column dropzones.

Handling the drag placeholder to prevent layout shifts was accomplished by completely abstracting the "dragged" element into a React Portal attached to the `<body>`. We leave behind a stationary div (with identical `min-height` and a `border-dashed` style) exactly where the card originated. Because the Kanban column flexbox maintains the space of the dashed placeholder, other column items remain completely unaffected while the portal visually tracks the user's cursor independently of DOM flow. 

If I had more time, I would refactor the Timeline View's scaling logic. Currently, it hardcodes fixed grid math (48px per day). I would abstract this into a robust `ScaleManager` hook that dynamically calculates sub-day precision mapping based on customizable zoom levels, allowing users to scroll out to a "Quarterly" or "Yearly" scale seamlessly.

---

> Note: To test the application thoroughly, use the Filter bar. State is completely synced to the URL query parameters allowing shareable views. Try opening a specific Timeline link with pre-set priority filters!
![Lighthouse Score](./lighthouse_score.png)