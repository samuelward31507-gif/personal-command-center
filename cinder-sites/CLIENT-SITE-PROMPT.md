# Prompt: build a client's website

Fill in the brackets, then paste everything below the line into a new session.

---

Build a website for a local business I'm working with. It must look like a premium, professionally designed site that the owner would be proud to show, not a template.

THE BUSINESS
- Name: [business name]
- Type: [restaurant / food truck / bakery / café / barbershop / salon / other]
- City and neighborhood: [city, neighborhood]
- Address: [address, or "mobile" for a truck] · Phone: [phone] · Email: [email]
- Hours: [day by day]
- What they sell: [paste the menu or service list, with prices only if the owner wants them shown]
- What customers most need to do on the site: [order pickup / book an appointment / see today's location / request catering / call / get directions]
- Links: Google Business Profile [url], Instagram [handle], Facebook [url], ordering or booking tool [Toast, Square, Clover, Booksy, Square Appointments, Calendly, other, or none]
- Their story in a few lines: [how they started, what makes them different]
- Brand: logo [attached or none], colors [hex codes or "choose"], fonts [or "choose"]
- Photos: [attached / use their Instagram / none yet]

RULES
- Use only facts given above. Don't invent reviews, awards, years in business, stats or press. Leave a clearly marked placeholder where something is missing and list it in your report.
- Don't publish, deploy, buy a domain or change DNS unless I say so.
- Use the owner's real photos when provided. If none, use clearly labelled placeholders sized for the real photos; never use stock photos that show another business, logo or identifiable person.

DESIGN BAR
- Pick a direction from the business itself (cuisine, neighborhood, vibe): a distinct palette (4 to 5 colors with roles), one display font and one body font (self-hosted, licensed for web), and a consistent radius and spacing scale. Write it as a short DESIGN.md first.
- Mobile first: most visitors are on a phone. The first screen on a phone shows the name, what they sell, open-now status and the main action buttons (Call, Order or Book, Directions).
- Large real photography, generous spacing, a clear type hierarchy, few words. No clip-art, no stock icons as decoration, no gradients or glows unless the brand calls for them.
- Motion is subtle: short fades and lifts on scroll, smooth hover and press states. Respect reduced motion.

PAGES AND SECTIONS
- Home: hero (headline, one line about them, open-now status, main buttons), info strip (hours, address, phone), menu or services preview, the key feature (online order, today's spot and weekly schedule, catering request form, or booking), about/story, photo gallery, visit (map, full hours, directions and call buttons), footer with social links.
- Menu or Services page: the full list, grouped with tabs or sections, readable on a phone, no PDFs.
- Plus only what the business needs: Catering or Events, Book, Schedule (food trucks), Contact.
- Sticky header with the main action button. Every page ends with the main action.

DONE RIGHT
- Fast: optimized images (WebP/AVIF, sized, lazy-loaded below the fold), no heavy frameworks unless asked; aim for Lighthouse 90+ on mobile.
- Local search: a unique title and description per page, LocalBusiness (or Restaurant / HairSalon / Bakery) schema with name, address, phone, hours and links, Open Graph image, sitemap.xml and robots.txt. The site and Google Business Profile should point to each other.
- Accessible: real buttons and links, alt text on every photo, color contrast AA, keyboard friendly, visible focus.
- Tap targets: tel: links for phone, a maps link for directions, the real ordering or booking link where one exists.
- Easy to update: menu, hours and specials kept in one data file so changes take minutes.

PROCESS
1. Write DESIGN.md (palette with roles, fonts, spacing, components) and show me.
2. Build the homepage first as the mockup. Screenshot it at 1440 and 390 and look at every shot; fix anything that looks generic or unfinished before showing me.
3. After I approve, build the remaining pages to the same standard.
4. Check: no horizontal scroll, no console errors, every link and button works, Lighthouse mobile scores.
5. Report: what was built, screenshots, and a list of anything still missing from the owner (photos, hours, links).
