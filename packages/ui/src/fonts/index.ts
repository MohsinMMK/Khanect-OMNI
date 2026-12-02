// Font faces for the coss theme: Cal Sans (sans + headings) and Paper Mono (mono).
// Imported from JS on purpose: Vite only rebases url()s and emits the woff2 files for CSS it
// processes itself, and Tailwind inlines CSS @imports before Vite sees them.
import "cal-sans/index.css";
import "./paper-mono.css";
