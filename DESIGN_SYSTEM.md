# Equipment Borrowing Frontend Design System

สรุปจาก mockup ใน `designs/` ทั้ง 25 ภาพ และแปลงเป็น foundation สำหรับ Angular + TailwindCSS + Angular Material

## Color Palette

- Primary blue: `#0B5CFF`, `#004EEA`, `#003FBD` สำหรับ CTA, active nav, link และ focus ring
- Dark sidebar: `#04112E`, `#061B44`, `#08285E` ใช้เป็น navy gradient
- App surface: `#F5F8FD`, `#F8FBFF` สำหรับ dashboard background และ table header
- Card surface: `#FFFFFF` พร้อม border `#DCE6F4` และ shadow เบา
- Text: `#071733` สำหรับ headline, `#334155` สำหรับ body, `#64748B` สำหรับ muted
- Semantic: success `#16B364`, warning `#F59E0B`, danger `#EF4444`, purple `#7C3AED`, cyan `#06B6D4`

## Typography

- Font stack: `Noto Sans Thai`, `Inter`, `Segoe UI`, `Arial`, `sans-serif`
- Page title: 24-28px, weight 800, line-height 1.2
- Card title: 16-18px, weight 800
- Body/table/form: 13-14px, weight 400-700 ตาม hierarchy
- Letter spacing ใช้ `0` เพื่อให้ข้อความไทยอ่านง่ายและไม่แน่นเกินไป

## Spacing System

- Base scale: 4px
- Small gaps: 8px, 10px, 12px
- Component gaps: 16px, 18px, 20px
- Page padding desktop: 28-32px
- Card padding: 16px mobile, 20px desktop
- Sidebar width: 260px
- Topbar height: 68px

## Sidebar Style

- Desktop: fixed/sticky left rail, navy gradient, white text, active item เป็น blue gradient
- Nav item: icon + label, min-height 44px, radius 8px
- Section label: 12px muted white
- Bottom tip card: pale yellow, radius 8px, ใช้สำหรับ contextual hints
- Tablet/mobile: sidebar แปลงเป็น top horizontal rail และซ่อน section labels/tip

## Topbar Style

- Sticky topbar, white translucent surface, border-bottom และ subtle shadow
- Layout: menu button, search field, spacer, notification, user chip
- Search: 42px height, border `#CFDBEE`, radius 8px
- Notification badge: red circular badge with white border

## Card Style

- Surface white, border `#DCE6F4`, radius 8px, soft shadow
- ใช้ card เฉพาะ repeated items, metrics, panels, forms, charts
- Metric card มี icon tile 46px และ number 26px

## Table Style

- Wrapper เป็น white card + horizontal overflow
- Header background `#F8FBFF`, text weight 800
- Cell padding 13-14px, row divider `#E6EEF8`
- Action buttons ใช้ compact buttons และ icon ก่อน label

## Form Style

- Labels 13px weight 800
- Inputs/select/textarea height 42px, border `#CFDBEE`, radius 8px
- Focus ring: blue `rgb(11 92 255 / 12%)`
- Forms ใช้ 2-column grid บน desktop และ 1-column บน mobile
- Summary side panel ใช้สำหรับ borrow/return flows

## Button Style

- Primary: blue gradient, white text, radius 8px, weight 800
- Secondary: white surface, blue text, border
- Danger: red fill
- Compact: 34px min-height สำหรับ table row actions
- Buttons ควรมี icon + text เมื่อเป็น command สำคัญ

## Modal/Dialog Style

- Dialog surface: white, border `#DCE6F4`, radius 8px, raised shadow
- Angular Material dialog container ถูก override ให้ใช้ radius/token เดียวกัน
- Dialog actions ใช้ primary/secondary/danger button styles ชุดเดียวกับ page actions

## Status Badge Style

- Pill radius, 12px bold text, min-height 26px
- Available/Approved/Success: green soft
- Pending/Warning: amber soft
- Rejected/Danger/Unavailable: red soft
- Returned/Neutral: slate soft
- Maintenance/Purple: purple soft
- Info/Borrowed: cyan soft

## Chart Style

- Chart cards ใช้ surface เดียวกับ dashboard cards
- Line/bar/donut mockups ใช้ blue เป็น series หลัก และ semantic colors สำหรับสถานะ
- Legend ใช้ small color dots + label + value
- Bar chart ใช้ rounded track สี slate อ่อนและ fill gradient blue/cyan

## Icon Style

- Icon set: Angular Material Icons Outlined
- Size ปกติ 20px, metric icon tile 46px, equipment placeholder 52px
- Sidebar/topbar ใช้ line-style icons เพื่อคง dashboard feel

## Responsive Breakpoint

- `>=1180px`: full sidebar + topbar + dashboard grid
- `<1180px`: sidebar เป็น horizontal top rail
- `<900px`: content grid/form/dashboard เป็น single column, global search ซ่อน
- `<640px`: ลด page padding, card padding, user text ซ่อน, table ใช้ horizontal scroll

## Layout Pattern

- Auth/public mockup: split hero + form panel + floating feature cards
- App mockup: sidebar + sticky topbar + constrained content area
- Page anatomy: breadcrumb, page title/subtitle, page actions, metrics, filters, main content
- Management pages: metrics row, filter toolbar, table card, pagination/action column
- Detail pages: summary card, info grid, timeline/files/related panels
- Dashboard pages: metric cards, chart cards, activity/detail panels

## Implementation

- Global foundation: `src/styles.scss`
- Tailwind v4 hook: `.postcssrc.json` + `@use 'tailwindcss'`
- Angular Material theme: Material 3 theme in `src/styles.scss`
- App shell: route-driven layouts under `src/app/layouts`
- Public pages use `public-layout`; authenticated user pages use `user-layout`; admin pages use `admin-layout`
- Shared components live under `src/app/shared/components` and consume classes such as `.button`, `.card`, `.metric-card`, `.toolbar-card`, `.table-wrap`, `.status`, `.form-shell`, `.chart-card`
- Feature pages live under `src/app/features/<domain>/<page>` to keep routing and ownership feature-based
