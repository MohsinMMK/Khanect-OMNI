# Screen Readers

> ARIA patterns and screen reader optimization for medical UI.

## Semantic HTML First

Use semantic HTML before adding ARIA:

```tsx
// ✅ Correct - Semantic HTML
<button onClick={handleClick}>Save</button>
<h2>Patient Details</h2>
<nav>...</nav>

// ❌ Incorrect - Div soup with ARIA
<div role="button" onClick={handleClick}>Save</div>
<div role="heading" aria-level={2}>Patient Details</div>
<div role="navigation">...</div>
```

## Common ARIA Patterns

### Landmarks

```tsx
<header role="banner">           {/* Or just <header> */}
<nav role="navigation">          {/* Or just <nav> */}
<main role="main">               {/* Or just <main> */}
<aside role="complementary">     {/* Or just <aside> */}
<footer role="contentinfo">      {/* Or just <footer> */}
<section aria-labelledby="heading">  {/* With accessible name */}
```

### Buttons and Links

```tsx
// Icon-only buttons need aria-label
<Button aria-label="Close dialog">
  <XIcon />
</Button>

// Disabled buttons
<Button disabled aria-disabled="true">
  Processing...
</Button>

// Loading state
<Button aria-busy="true" aria-label="Saving, please wait">
  <Spinner />
  Saving...
</Button>
```

### Forms

```tsx
<form>
  {/* Associate label with input */}
  <Label htmlFor="email">Email Address</Label>
  <Input id="email" aria-required="true" />
  
  {/* Error message */}
  <Input 
    id="email"
    aria-invalid={hasError}
    aria-describedby={hasError ? "email-error" : undefined}
  />
  {hasError && (
    <p id="email-error" role="alert" className="text-destructive">
      Please enter a valid email
    </p>
  )}
</form>
```

### Live Regions

Announce dynamic content changes:

```tsx
// Status announcements (polite - waits for user to finish)
<div role="status" aria-live="polite" aria-atomic="true">
  {saveStatus && `Changes ${saveStatus}`}
</div>

// Alert announcements (assertive - interrupts)
<div role="alert" aria-live="assertive">
  {error && error.message}
</div>
```

### Data Tables

```tsx
<table aria-label="Patient census">
  <thead>
    <tr>
      <th scope="col">Name</th>
      <th scope="col">Room</th>
      <th scope="col">Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">John Doe</th>
      <td>101A</td>
      <td>Active</td>
    </tr>
  </tbody>
</table>
```

## Accessible Names

Elements must have accessible names:

```tsx
// aria-label for icon-only
<Button aria-label="Delete patient">
  <TrashIcon />
</Button>

// aria-labelledby references visible text
<h2 id="section-heading">Recent Activity</h2>
<section aria-labelledby="section-heading">
  ...
</section>

// aria-label when no visible label
<nav aria-label="Patient navigation">
  ...
</nav>
```

## Hidden Content

### Visually Hidden

Hide visually but keep for screen readers:

```tsx
import { VisuallyHidden } from '@/components/ui/visually-hidden'

<Button>
  <span aria-hidden="true">×</span>
  <VisuallyHidden>Close</VisuallyHidden>
</Button>
```

### aria-hidden

Hide from screen readers when decorative:

```tsx
{/* Decorative icon */}
<DecorativeIcon aria-hidden="true" />

{/* Complex chart with text alternative */}
<div aria-hidden="true">
  <ComplexChart data={data} />
</div>
<p>Summary: Patient admissions increased 15% this month</p>
```

## Testing with Screen Readers

| Screen Reader | Platform | Command |
|---------------|----------|---------|
| NVDA | Windows | `Insert + F7` (elements list) |
| JAWS | Windows | `Insert + F3` (elements list) |
| VoiceOver | macOS | `Cmd + F5` (toggle) |
| TalkBack | Android | Volume keys (toggle) |
| VoiceOver | iOS | Triple-click home/side button |

## Best Practices

1. **Semantic HTML first** - Don't overuse ARIA
2. **Test with real screen readers** - Automated tools catch only ~30%
3. **Keep labels concise** - "Delete" not "Click this button to delete"
4. **Don't duplicate** - `aria-label` on a button with text is redundant
5. **Dynamic content** - Use live regions for important updates
