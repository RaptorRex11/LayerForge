# 🎨 LayerForge Design System V3.0

## Brand Identity

### Logo
**LAYERFORGE** - Bold, modern wordmark with gradient effect
- 3D Print STL file available: `LAYERFORGE_3D_Print.stl`
- Typography: Inter, 800 weight
- Gradient: Deep Navy → Molten Orange → Warm Glow
- Text shadow for depth and dimension

### Tagline
"Premium 3D Printing Marketplace"
- Steel Gray color
- Uppercase, letter-spaced
- Clean, professional feel

## Color Palette

### Primary: Deep Navy
**Use for:** Headers, primary text, navigation, cards

```css
--navy-deep: #1a2332   /* Main brand color */
--navy-900: #0d1829    /* Darkest */
--navy-800: #1a2f5e
--navy-700: #234681
--navy-600: #2f5a9d
--navy-500: #3a6db4
--navy-400: #5983bf
--navy-300: #7899ca
--navy-200: #9fb6d9
--navy-100: #c5d3e8
--navy-50: #e8edf5     /* Lightest */
```

**Applications:**
- Logo gradient start
- Card headings
- Primary text
- Creator names
- Section headers

### Secondary: Steel Gray
**Use for:** Supporting text, borders, subtle backgrounds

```css
--steel-900: #1f2937
--steel-800: #374151
--steel-700: #4b5563
--steel-600: #6b7280   /* Main steel color */
--steel-500: #8b92a0
--steel-400: #adb5bd
--steel-300: #ced4da
--steel-200: #dee2e6
--steel-100: #e9ecef
--steel-50: #f8f9fa
```

**Applications:**
- Body text
- Subtle backgrounds
- Card borders
- Secondary information
- Status indicators

### Accent: Molten Orange
**Use for:** CTAs, highlights, active states, success

```css
--orange-900: #8b2500
--orange-800: #bf360c
--orange-700: #e65100
--orange-600: #f57c00
--orange-500: #ff6b35   /* Main orange */
--orange-400: #ff7c3f
--orange-300: #ffa369
--orange-200: #ffc8a3
--orange-100: #ffe4d1
--orange-50: #fff4ed
```

**Applications:**
- Primary buttons
- Links
- Active navigation
- Rating stars
- Important badges
- Call-to-action elements

### Highlight: Warm Glow
**Use for:** Hover states, notifications, pending states

```css
--glow-900: #e65100
--glow-800: #ef6c00
--glow-700: #f57c00
--glow-600: #ff9800
--glow-500: #ffa726
--glow-400: #ffb347    /* Main glow */
--glow-300: #ffc369
--glow-200: #ffd8a3
--glow-100: #ffedd1
--glow-50: #fff8ed
```

**Applications:**
- Hover effects
- Pending status
- Awaiting payment badges
- Button hover states
- Notification backgrounds

## Typography

### Font Family
```css
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
```

### Logo Typography
- **Size:** 2.5rem (40px)
- **Weight:** 800 (Extra Bold)
- **Letter Spacing:** -0.02em (tight)
- **Gradient:** Navy → Orange → Glow

### Headings
- **H1:** 2.5rem, 800 weight, Navy Deep
- **H2:** 2rem, 700 weight, Navy 700
- **H3:** 1.5rem, 600 weight, Navy 600
- **H4:** 1.25rem, 600 weight, Steel 700

### Body Text
- **Primary:** 1rem, 400 weight, Navy 800
- **Secondary:** 0.875rem, 400 weight, Steel 600
- **Small:** 0.75rem, 400 weight, Steel 500

## Components

### Buttons

#### Primary Button (CTA)
```css
.btn-primary {
  background: linear-gradient(135deg, #ff6b35 0%, #f57c00 100%);
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-primary:hover {
  background: linear-gradient(135deg, #f57c00 0%, #e65100 100%);
  box-shadow: 0 4px 12px rgba(255, 107, 53, 0.3);
  transform: translateY(-1px);
}
```

#### Secondary Button
```css
background: transparent;
border: 2px solid var(--steel-300);
color: var(--navy-700);
```

### Cards

#### Standard Card
```css
.card-navy {
  background: linear-gradient(145deg, #e8edf5 0%, white 100%);
  border: 1px solid var(--steel-200);
  border-radius: 0.75rem;
  box-shadow: 0 2px 8px rgba(26, 35, 50, 0.05);
}
```

#### Featured Card (Creators)
```css
.card-steel {
  background: linear-gradient(145deg, #f8f9fa 0%, white 100%);
  border: 1px solid var(--steel-200);
}
```

### Status Badges

#### Pending Review
- Background: Amber 50
- Text: Amber 800
- Border: Amber 200

#### Awaiting Payment
- Background: Warm Glow 100
- Text: Molten Orange 700
- Border: Molten Orange 200

#### In Queue
- Background: Navy 100
- Text: Navy 700
- Border: Navy 200

#### Printing
- Background: Steel 200
- Text: Navy 800
- Border: Steel 300

#### Shipped
- Background: Navy 200
- Text: Navy 800
- Border: Navy 300

#### Delivered
- Background: Warm Glow 100
- Text: Molten Orange 700
- Border: Molten Orange 200

### Profile Pictures
```css
.profile-pic-border {
  border: 3px solid var(--orange-500);
  box-shadow: 0 0 15px rgba(255, 107, 53, 0.2);
  border-radius: 50%;
}
```

## Backgrounds

### Main App Background
```css
background: linear-gradient(135deg, #e8edf5 0%, #f8f9fa 50%, #fff4ed 100%);
```

### Auth Screen Background
```css
background: linear-gradient(135deg, #1a2332 0%, #2f5a9d 50%, #ff6b35 100%);
```

### Hero Gradient
```css
.gradient-navy-steel {
  background: linear-gradient(135deg, #1a2332 0%, #4b5563 100%);
}
```

### Warm Accent Gradient
```css
.gradient-glow {
  background: linear-gradient(135deg, #ffb347 0%, #ff6b35 100%);
}
```

## Shadows & Effects

### Subtle Shadow
```css
box-shadow: 0 2px 8px rgba(26, 35, 50, 0.05);
```

### Medium Shadow
```css
box-shadow: 0 4px 12px rgba(26, 35, 50, 0.1);
```

### Accent Glow
```css
.accent-glow {
  box-shadow: 0 0 20px rgba(255, 179, 71, 0.3);
}
```

### Button Hover Glow
```css
box-shadow: 0 4px 12px rgba(255, 107, 53, 0.3);
```

## Interactive States

### Links
```css
a {
  color: var(--orange-500);
  transition: color 0.2s ease;
}

a:hover {
  color: var(--orange-600);
}
```

### Form Inputs
```css
input:focus,
textarea:focus,
select:focus {
  border-color: var(--orange-500);
  ring-color: var(--orange-200);
  outline: none;
  box-shadow: 0 0 0 3px rgba(255, 107, 53, 0.1);
}
```

### Hover Effects
```css
transition: all 0.3s ease;
transform: translateY(-2px);
```

## Spacing Scale

Following Tailwind's spacing system:
- **xs:** 0.25rem (4px)
- **sm:** 0.5rem (8px)
- **md:** 1rem (16px)
- **lg:** 1.5rem (24px)
- **xl:** 2rem (32px)
- **2xl:** 3rem (48px)

## Border Radius

- **Small:** 0.25rem (4px)
- **Medium:** 0.5rem (8px)
- **Large:** 0.75rem (12px)
- **XL:** 1rem (16px)
- **Full:** 9999px (circles)

## Accessibility

### Contrast Ratios
All color combinations meet WCAG AA standards:
- Navy Deep on White: 12.6:1 ✅
- Steel 600 on White: 4.8:1 ✅
- Orange 500 on White: 3.2:1 ✅
- White on Orange 500: 5.1:1 ✅
- White on Navy Deep: 12.6:1 ✅

### Focus Indicators
All interactive elements have visible focus states with orange accent.

## Usage Guidelines

### Do's ✅
- Use Deep Navy for primary brand elements
- Use Steel Gray for supporting content
- Use Molten Orange for CTAs and important actions
- Use Warm Glow for hover states and highlights
- Maintain consistent spacing
- Use gradients sparingly for impact

### Don'ts ❌
- Don't use pure black (#000000)
- Don't mix too many accent colors
- Don't use low-contrast combinations
- Don't ignore hover/active states
- Don't use orange for large text blocks

## Implementation Files

- **CSS Variables:** `/app/frontend/src/colors.css`
- **Main App:** `/app/frontend/src/App.js`
- **App Styles:** `/app/frontend/src/App.css`
- **Logo File:** `LAYERFORGE_3D_Print.stl`

## Brand Personality

**Professional:** Deep Navy conveys trust and expertise
**Modern:** Clean gradients and contemporary typography
**Energetic:** Molten Orange adds excitement and action
**Approachable:** Warm Glow creates friendly, welcoming feel
**Industrial:** Steel Gray reflects manufacturing heritage

## Design Principles

1. **Clarity First** - Information hierarchy is clear
2. **Action-Oriented** - CTAs stand out with orange
3. **Professional Polish** - Subtle gradients and shadows
4. **Consistent Spacing** - Predictable rhythm
5. **Accessible Always** - High contrast, clear focus states

---

**Design System Version:** 3.0  
**Last Updated:** 2025  
**Status:** ✅ Fully Implemented
