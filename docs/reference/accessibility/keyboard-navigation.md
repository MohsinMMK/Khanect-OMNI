# Keyboard Navigation

> Full keyboard operability for all interactive elements.

## Tab Order

Tab order must follow the visual reading order (left-to-right, top-to-bottom).

```tsx
// ✅ Correct - Natural tab order
<form>
  <Field>
    <Label>First Name</Label>
    <Input tabIndex={0} />  // Default, no need to specify
  </Field>
  <Field>
    <Label>Last Name</Label>
    <Input />
  </Field>
  <Button>Submit</Button>
</form>
```

### Skip Links

Provide skip links for keyboard users to bypass navigation:

```tsx
// Skip link at top of page
<a href="#main-content" className="sr-only focus:not-sr-only">
  Skip to main content
</a>

// Main content landmark
<main id="main-content">
  {/* Page content */}
</main>
```

## Focus Management

### Visible Focus Indicators

All interactive elements must have visible focus states:

```tsx
// Using Tailwind ring utilities
<Button className="focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
  Click me
</Button>

// Custom focus style
<button className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
  Custom Button
</button>
```

### Focus Traps (Modals)

Trap focus within modals/dialogs:

```tsx
import { useFocusTrap } from '@/lib/hooks/use-focus-trap'

function Dialog({ isOpen, onClose, children }) {
  const dialogRef = useFocusTrap(isOpen)
  
  return (
    <DialogContent ref={dialogRef}>
      {children}
      <Button onClick={onClose}>Close</Button>
    </DialogContent>
  )
}
```

### Return Focus

Return focus to trigger element when modal closes:

```tsx
function ModalWithReturnFocus() {
  const [isOpen, setIsOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  
  const handleClose = () => {
    setIsOpen(false)
    triggerRef.current?.focus()  // Return focus
  }
  
  return (
    <>
      <Button ref={triggerRef} onClick={() => setIsOpen(true)}>
        Open Modal
      </Button>
      {isOpen && <Modal onClose={handleClose} />}
    </>
  )
}
```

## Keyboard Shortcuts

### Common Patterns

| Key | Action |
|-----|--------|
| `Tab` | Move to next focusable element |
| `Shift + Tab` | Move to previous focusable element |
| `Enter` / `Space` | Activate button or link |
| `Escape` | Close modal/dropdown |
| `Arrow Keys` | Navigate within widgets |
| `Home` / `End` | First/last item in list |

### Custom Shortcuts

Document any custom keyboard shortcuts:

```tsx
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    // Cmd/Ctrl + K for command palette
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault()
      openCommandPalette()
    }
  }
  
  window.addEventListener('keydown', handleKeyDown)
  return () => window.removeEventListener('keydown', handleKeyDown)
}, [])
```

## Best Practices

1. **Never use `tabIndex > 0`** - It breaks natural tab order
2. **Focusable elements must be interactive** - Don't make static text focusable
3. **Test with keyboard only** - Unplug your mouse and verify
4. **Focus indicators must be visible** - Don't remove outline without replacement
