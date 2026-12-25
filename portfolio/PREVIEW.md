# Thomaz Bonato • Platinum

Open Thomaz.html directly in a web browser. From the source directory use `npm ci`, then `npm run dev`. Run `npm run build` for the static export in build/. Run `node bundle.cjs Thomaz.html` for the single-file edition.

## Desktop
The startup takes just over two seconds. Click to skip. The original synthesized opening chord can play when the browser permits autoplay, when the startup is clicked, or via Thomaz → Restart. The speaker toggles subsequent interface sounds. Reduced motion skips the introduction.

Use the lower-right grip to resize a window on desktop, or use its arrow keys when focused. Double-click the title to roll it up. Window → Arrange windows resets the layout. View → Clean up icons restores the desktop icons. Phones use centered windows with zoom controls.

In About me, “a lot” opens Globe. Click its wallpaper thumbnail to view the city artwork. Keyboard arrows move between scenes. The stops correspond to the user’s moves, with São Paulo used for the return to Brazil. The São Paulo to Sydney arc is a schematic Pacific route. Other arcs and distances use great-circle geography with exaggerated altitude for clarity. They do not represent recorded itineraries.

## Navigator
The destination list is maintained in src/app/Experience.tsx and src/app/Portfolio.tsx. The menu shows the original destination, not the current location within a third-party document. Back and Forward operate on portfolio selections. Only the four allowlisted HTTPS origins can load in frames. The matching CSP rules live in src/app/layout.tsx and bundle.cjs. To add an embed, check the publisher’s policy and review both rules. Never put the portfolio's own origin in this list. The viewer uses scripts and same-origin permissions for its external sites, and must stay cross-origin. Embedded sites can make network requests and may show consent dialogs. Use the separate browser tab for authentication or forms.

## Assets
The city illustrations and collectible objects are generated artwork. The pixel globe uses Natural Earth coastlines from world-atlas. Type licenses are included in public/type. Globe rendering uses D3’s geographic interpolation and a local canvas projection. All app assets are included in the standalone HTML.
