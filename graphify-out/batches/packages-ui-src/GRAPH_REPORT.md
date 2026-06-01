# Graph Report - packages/ui/src  (2026-06-02)

## Corpus Check
- 64 files · ~15,576 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 491 nodes · 952 edges · 35 communities (32 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_packages-ui-src 0|packages-ui-src 0]]
- [[_COMMUNITY_packages-ui-src 1|packages-ui-src 1]]
- [[_COMMUNITY_packages-ui-src 2|packages-ui-src 2]]
- [[_COMMUNITY_packages-ui-src 3|packages-ui-src 3]]
- [[_COMMUNITY_packages-ui-src 4|packages-ui-src 4]]
- [[_COMMUNITY_packages-ui-src 5|packages-ui-src 5]]
- [[_COMMUNITY_packages-ui-src 6|packages-ui-src 6]]
- [[_COMMUNITY_packages-ui-src 7|packages-ui-src 7]]
- [[_COMMUNITY_packages-ui-src 8|packages-ui-src 8]]
- [[_COMMUNITY_packages-ui-src 9|packages-ui-src 9]]
- [[_COMMUNITY_packages-ui-src 10|packages-ui-src 10]]
- [[_COMMUNITY_packages-ui-src 11|packages-ui-src 11]]
- [[_COMMUNITY_packages-ui-src 12|packages-ui-src 12]]
- [[_COMMUNITY_packages-ui-src 13|packages-ui-src 13]]
- [[_COMMUNITY_packages-ui-src 14|packages-ui-src 14]]
- [[_COMMUNITY_packages-ui-src 15|packages-ui-src 15]]
- [[_COMMUNITY_packages-ui-src 16|packages-ui-src 16]]
- [[_COMMUNITY_packages-ui-src 17|packages-ui-src 17]]
- [[_COMMUNITY_packages-ui-src 18|packages-ui-src 18]]
- [[_COMMUNITY_packages-ui-src 19|packages-ui-src 19]]
- [[_COMMUNITY_packages-ui-src 20|packages-ui-src 20]]
- [[_COMMUNITY_packages-ui-src 21|packages-ui-src 21]]
- [[_COMMUNITY_packages-ui-src 22|packages-ui-src 22]]
- [[_COMMUNITY_packages-ui-src 23|packages-ui-src 23]]
- [[_COMMUNITY_packages-ui-src 24|packages-ui-src 24]]
- [[_COMMUNITY_packages-ui-src 25|packages-ui-src 25]]
- [[_COMMUNITY_packages-ui-src 26|packages-ui-src 26]]
- [[_COMMUNITY_packages-ui-src 27|packages-ui-src 27]]
- [[_COMMUNITY_packages-ui-src 28|packages-ui-src 28]]
- [[_COMMUNITY_packages-ui-src 29|packages-ui-src 29]]
- [[_COMMUNITY_packages-ui-src 31|packages-ui-src 31]]
- [[_COMMUNITY_packages-ui-src 32|packages-ui-src 32]]
- [[_COMMUNITY_packages-ui-src 33|packages-ui-src 33]]

## God Nodes (most connected - your core abstractions)
1. `cn()` - 307 edges
2. `compilerOptions` - 16 edges
3. `Button()` - 13 edges
4. `tailwind` - 6 edges
5. `aliases` - 6 edges
6. `Separator()` - 6 edges
7. `exports` - 5 edges
8. `scripts` - 5 edges
9. `useCarousel()` - 5 edges
10. `InputGroupAddon()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `AlertDialogOverlay()` --calls--> `cn()`  [EXTRACTED]
  src/components/alert-dialog.tsx → src/lib/utils.ts
- `AlertDialogContent()` --calls--> `cn()`  [EXTRACTED]
  src/components/alert-dialog.tsx → src/lib/utils.ts
- `AlertDialogHeader()` --calls--> `cn()`  [EXTRACTED]
  src/components/alert-dialog.tsx → src/lib/utils.ts
- `AlertDialogFooter()` --calls--> `cn()`  [EXTRACTED]
  src/components/alert-dialog.tsx → src/lib/utils.ts
- `AlertDialogMedia()` --calls--> `cn()`  [EXTRACTED]
  src/components/alert-dialog.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (35 total, 3 thin omitted)

### Community 0 - "packages-ui-src 0"
Cohesion: 0.06
Nodes (39): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle(), Sidebar() (+31 more)

### Community 1 - "packages-ui-src 1"
Cohesion: 0.04
Nodes (46): dependencies, @base-ui/react, class-variance-authority, clsx, cmdk, date-fns, embla-carousel-react, @fontsource-variable/ibm-plex-sans (+38 more)

### Community 2 - "packages-ui-src 2"
Cohesion: 0.07
Nodes (29): ButtonGroup(), ButtonGroupSeparator(), ButtonGroupText(), buttonGroupVariants, Field(), FieldContent(), FieldDescription(), FieldError() (+21 more)

### Community 3 - "packages-ui-src 3"
Cohesion: 0.09
Nodes (26): DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuPortal(), DropdownMenuRadioGroup() (+18 more)

### Community 4 - "packages-ui-src 4"
Cohesion: 0.09
Nodes (23): ComboboxChip(), ComboboxChips(), ComboboxChipsInput(), ComboboxClear(), ComboboxContent(), ComboboxEmpty(), ComboboxGroup(), ComboboxInput() (+15 more)

### Community 5 - "packages-ui-src 5"
Cohesion: 0.14
Nodes (20): Accordion(), AccordionContent(), AccordionItem(), AccordionTrigger(), Kbd(), KbdGroup(), RadioGroup(), RadioGroupItem() (+12 more)

### Community 6 - "packages-ui-src 6"
Cohesion: 0.09
Nodes (22): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+14 more)

### Community 7 - "packages-ui-src 7"
Cohesion: 0.12
Nodes (16): Command(), CommandDialog(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem(), CommandList(), CommandSeparator() (+8 more)

### Community 8 - "packages-ui-src 8"
Cohesion: 0.11
Nodes (18): compilerOptions, allowSyntheticDefaultImports, baseUrl, esModuleInterop, forceConsistentCasingInFileNames, ignoreDeprecations, isolatedModules, jsx (+10 more)

### Community 9 - "packages-ui-src 9"
Cohesion: 0.17
Nodes (5): AspectRatio(), Checkbox(), Slider(), Spinner(), Switch()

### Community 10 - "packages-ui-src 10"
Cohesion: 0.12
Nodes (9): ContextMenuCheckboxItem(), ContextMenuContent(), ContextMenuItem(), ContextMenuLabel(), ContextMenuRadioItem(), ContextMenuSeparator(), ContextMenuShortcut(), ContextMenuSubTrigger() (+1 more)

### Community 11 - "packages-ui-src 11"
Cohesion: 0.19
Nodes (13): Carousel(), CarouselApi, CarouselContent(), CarouselContext, CarouselContextProps, CarouselItem(), CarouselNext(), CarouselOptions (+5 more)

### Community 12 - "packages-ui-src 12"
Cohesion: 0.15
Nodes (9): AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader(), AlertDialogMedia(), AlertDialogOverlay() (+1 more)

### Community 13 - "packages-ui-src 13"
Cohesion: 0.18
Nodes (10): ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), INITIAL_DIMENSION, THEMES (+2 more)

### Community 14 - "packages-ui-src 14"
Cohesion: 0.27
Nodes (8): BentoCard(), BentoCardProps, BentoGrid(), BentoGridProps, Button(), buttonVariants, Calendar(), CalendarDayButton()

### Community 15 - "packages-ui-src 15"
Cohesion: 0.18
Nodes (6): DrawerContent(), DrawerDescription(), DrawerFooter(), DrawerHeader(), DrawerOverlay(), DrawerTitle()

### Community 16 - "packages-ui-src 16"
Cohesion: 0.22
Nodes (9): NavigationMenu(), NavigationMenuContent(), NavigationMenuIndicator(), NavigationMenuItem(), NavigationMenuLink(), NavigationMenuList(), NavigationMenuPositioner(), NavigationMenuTrigger() (+1 more)

### Community 17 - "packages-ui-src 17"
Cohesion: 0.22
Nodes (7): Pagination(), PaginationContent(), PaginationEllipsis(), PaginationLink(), PaginationLinkProps, PaginationNext(), PaginationPrevious()

### Community 18 - "packages-ui-src 18"
Cohesion: 0.22
Nodes (8): Table(), TableBody(), TableCaption(), TableCell(), TableFooter(), TableHead(), TableHeader(), TableRow()

### Community 19 - "packages-ui-src 19"
Cohesion: 0.25
Nodes (7): Breadcrumb(), BreadcrumbEllipsis(), BreadcrumbItem(), BreadcrumbLink(), BreadcrumbList(), BreadcrumbPage(), BreadcrumbSeparator()

### Community 20 - "packages-ui-src 20"
Cohesion: 0.25
Nodes (7): Card(), CardAction(), CardContent(), CardDescription(), CardFooter(), CardHeader(), CardTitle()

### Community 21 - "packages-ui-src 21"
Cohesion: 0.29
Nodes (7): Empty(), EmptyContent(), EmptyDescription(), EmptyHeader(), EmptyMedia(), emptyMediaVariants, EmptyTitle()

### Community 22 - "packages-ui-src 22"
Cohesion: 0.43
Nodes (5): ToggleGroup(), ToggleGroupContext, ToggleGroupItem(), Toggle(), toggleVariants

### Community 23 - "packages-ui-src 23"
Cohesion: 0.29
Nodes (6): Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage()

### Community 24 - "packages-ui-src 24"
Cohesion: 0.29
Nodes (4): PopoverContent(), PopoverDescription(), PopoverHeader(), PopoverTitle()

### Community 25 - "packages-ui-src 25"
Cohesion: 0.40
Nodes (5): Alert(), AlertAction(), AlertDescription(), AlertTitle(), alertVariants

### Community 26 - "packages-ui-src 26"
Cohesion: 0.33
Nodes (5): Progress(), ProgressIndicator(), ProgressLabel(), ProgressTrack(), ProgressValue()

### Community 27 - "packages-ui-src 27"
Cohesion: 0.40
Nodes (5): Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger()

### Community 28 - "packages-ui-src 28"
Cohesion: 0.40
Nodes (3): InputOTP(), InputOTPGroup(), InputOTPSlot()

### Community 29 - "packages-ui-src 29"
Cohesion: 0.40
Nodes (4): NativeSelect(), NativeSelectOptGroup(), NativeSelectOption(), NativeSelectProps

## Knowledge Gaps
- **95 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+90 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `packages-ui-src 5` to `packages-ui-src 0`, `packages-ui-src 2`, `packages-ui-src 3`, `packages-ui-src 4`, `packages-ui-src 7`, `packages-ui-src 9`, `packages-ui-src 10`, `packages-ui-src 11`, `packages-ui-src 12`, `packages-ui-src 13`, `packages-ui-src 14`, `packages-ui-src 15`, `packages-ui-src 16`, `packages-ui-src 17`, `packages-ui-src 18`, `packages-ui-src 19`, `packages-ui-src 20`, `packages-ui-src 21`, `packages-ui-src 22`, `packages-ui-src 23`, `packages-ui-src 24`, `packages-ui-src 25`, `packages-ui-src 26`, `packages-ui-src 27`, `packages-ui-src 28`, `packages-ui-src 29`, `packages-ui-src 31`, `packages-ui-src 32`, `packages-ui-src 33`?**
  _High betweenness centrality (0.573) - this node is a cross-community bridge._
- **Why does `Button()` connect `packages-ui-src 14` to `packages-ui-src 0`, `packages-ui-src 4`, `packages-ui-src 5`, `packages-ui-src 7`, `packages-ui-src 11`, `packages-ui-src 12`, `packages-ui-src 17`?**
  _High betweenness centrality (0.002) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _95 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `packages-ui-src 0` be split into smaller, more focused modules?**
  _Cohesion score 0.05585106382978723 - nodes in this community are weakly interconnected._
- **Should `packages-ui-src 1` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._
- **Should `packages-ui-src 2` be split into smaller, more focused modules?**
  _Cohesion score 0.07308377896613191 - nodes in this community are weakly interconnected._
- **Should `packages-ui-src 3` be split into smaller, more focused modules?**
  _Cohesion score 0.08522727272727272 - nodes in this community are weakly interconnected._