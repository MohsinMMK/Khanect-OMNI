import * as React from "react";
import type { Icon, IconProps } from "@phosphor-icons/react/lib";
import {
  Ambulance as PhosphorAmbulance,
  SidebarSimple as PhosphorSidebarSimple,
  ArrowDown as PhosphorArrowDown,
  ArrowDownLeft as PhosphorArrowDownLeft,
  ArrowLeft as PhosphorArrowLeft,
  ArrowRight as PhosphorArrowRight,
  ArrowsClockwise as PhosphorArrowsClockwise,
  ArrowUp as PhosphorArrowUp,
  ArrowUpRight as PhosphorArrowUpRight,
  Bed as PhosphorBed,
  Bell as PhosphorBell,
  BellRinging as PhosphorBellRinging,
  Bone as PhosphorBone,
  BookOpen as PhosphorBookOpen,
  Brain as PhosphorBrain,
  Briefcase as PhosphorBriefcase,
  Buildings as PhosphorBuildings,
  Calendar as PhosphorCalendar,
  Camera as PhosphorCamera,
  CaretDown as PhosphorCaretDown,
  CaretLeft as PhosphorCaretLeft,
  CaretRight as PhosphorCaretRight,
  CaretUp as PhosphorCaretUp,
  CaretUpDown as PhosphorCaretUpDown,
  ChartBar as PhosphorChartBar,
  Check as PhosphorCheck,
  CheckCircle as PhosphorCheckCircle,
  ClipboardText as PhosphorClipboardText,
  Clock as PhosphorClock,
  Cookie as PhosphorCookie,
  Copy as PhosphorCopy,
  CreditCard as PhosphorCreditCard,
  Crown as PhosphorCrown,
  CurrencyDollar as PhosphorCurrencyDollar,
  DeviceMobile as PhosphorDeviceMobile,
  Dna as PhosphorDna,
  DotsSixVertical as PhosphorDotsSixVertical,
  DotsThreeOutline as PhosphorDotsThreeOutline,
  DotsThreeOutlineVertical as PhosphorDotsThreeOutlineVertical,
  Download as PhosphorDownload,
  Drop as PhosphorDrop,
  Envelope as PhosphorEnvelope,
  Eye as PhosphorEye,
  Factory as PhosphorFactory,
  File as PhosphorFile,
  FileText as PhosphorFileText,
  FileXls as PhosphorFileXls,
  Flask as PhosphorFlask,
  Funnel as PhosphorFunnel,
  GearSix as PhosphorGearSix,
  Globe as PhosphorGlobe,
  Heart as PhosphorHeart,
  Heartbeat as PhosphorHeartbeat,
  House as PhosphorHouse,
  Info as PhosphorInfo,
  Key as PhosphorKey,
  Laptop as PhosphorLaptop,
  Link as PhosphorLink,
  MagnifyingGlass as PhosphorMagnifyingGlass,
  MapPin as PhosphorMapPin,
  Minus as PhosphorMinus,
  Monitor as PhosphorMonitor,
  Moon as PhosphorMoon,
  Package as PhosphorPackage,
  Palette as PhosphorPalette,
  Paperclip as PhosphorPaperclip,
  PaperPlaneTilt as PhosphorPaperPlaneTilt,
  Pencil as PhosphorPencil,
  Phone as PhosphorPhone,
  Pill as PhosphorPill,
  Play as PhosphorPlay,
  Plus as PhosphorPlus,
  Printer as PhosphorPrinter,
  Pulse as PhosphorPulse,
  ShareNetwork as PhosphorShareNetwork,
  Shield as PhosphorShield,
  ShieldCheck as PhosphorShieldCheck,
  ShieldSlash as PhosphorShieldSlash,
  ShieldWarning as PhosphorShieldWarning,
  SignOut as PhosphorSignOut,
  Siren as PhosphorSiren,
  SlidersHorizontal as PhosphorSlidersHorizontal,
  Sparkle as PhosphorSparkle,
  SpinnerGap as PhosphorSpinnerGap,
  SquaresFour as PhosphorSquaresFour,
  Stethoscope as PhosphorStethoscope,
  Sun as PhosphorSun,
  TestTube as PhosphorTestTube,
  TrendDown as PhosphorTrendDown,
  TrendUp as PhosphorTrendUp,
  Upload as PhosphorUpload,
  User as PhosphorUser,
  UserCheck as PhosphorUserCheck,
  UserCircle as PhosphorUserCircle,
  UserPlus as PhosphorUserPlus,
  Users as PhosphorUsers,
  Video as PhosphorVideo,
  Warning as PhosphorWarning,
  WarningCircle as PhosphorWarningCircle,
  Wind as PhosphorWind,
  Wrench as PhosphorWrench,
  X as PhosphorX,
  XCircle as PhosphorXCircle,
} from "@phosphor-icons/react/ssr";

// Compatibility layer: preserve Lucide call sites while rendering Phosphor icons.
export type LucideProps = IconProps & {
  absoluteStrokeWidth?: boolean;
};

export type LucideIcon = React.ForwardRefExoticComponent<LucideProps>;

function createIcon(PhosphorIcon: Icon): LucideIcon {
  const WrappedIcon = React.forwardRef<SVGSVGElement, LucideProps>(function WrappedIcon(
    iconProps,
    ref
  ) {
    const { absoluteStrokeWidth, weight = "regular", ...props } = iconProps;
    void absoluteStrokeWidth;

    return <PhosphorIcon ref={ref} weight={weight} {...props} />;
  });

  WrappedIcon.displayName = PhosphorIcon.displayName ?? "PhosphorLucideIcon";

  return WrappedIcon;
}

export const Activity = createIcon(PhosphorPulse);
export const AlertCircle = createIcon(PhosphorWarningCircle);
export const AlertTriangle = createIcon(PhosphorWarning);
export const Ambulance = createIcon(PhosphorAmbulance);
export const ArrowDown = createIcon(PhosphorArrowDown);
export const ArrowDownLeft = createIcon(PhosphorArrowDownLeft);
export const ArrowLeft = createIcon(PhosphorArrowLeft);
export const ArrowRight = createIcon(PhosphorArrowRight);
export const ArrowUp = createIcon(PhosphorArrowUp);
export const ArrowUpRight = createIcon(PhosphorArrowUpRight);
export const BarChart3Icon = createIcon(PhosphorChartBar);
export const BedDouble = createIcon(PhosphorBed);
export const Bell = createIcon(PhosphorBell);
export const BellRing = createIcon(PhosphorBellRinging);
export const Bone = createIcon(PhosphorBone);
export const BookOpen = createIcon(PhosphorBookOpen);
export const Brain = createIcon(PhosphorBrain);
export const Briefcase = createIcon(PhosphorBriefcase);
export const Building2 = createIcon(PhosphorBuildings);
export const Calendar = createIcon(PhosphorCalendar);
export const CalendarIcon = createIcon(PhosphorCalendar);
export const Camera = createIcon(PhosphorCamera);
export const CaretLeft = createIcon(PhosphorCaretLeft);
export const CaretRight = createIcon(PhosphorCaretRight);
export const Check = createIcon(PhosphorCheck);
export const CheckCircle2 = createIcon(PhosphorCheckCircle);
export const CheckIcon = createIcon(PhosphorCheck);
export const ChevronDown = createIcon(PhosphorCaretDown);
export const ChevronDownIcon = createIcon(PhosphorCaretDown);
export const ChevronLeft = createIcon(PhosphorCaretLeft);
export const ChevronLeftIcon = createIcon(PhosphorCaretLeft);
export const ChevronRight = createIcon(PhosphorCaretRight);
export const ChevronRightIcon = createIcon(PhosphorCaretRight);
export const ChevronsUpDownIcon = createIcon(PhosphorCaretUpDown);
export const ChevronUpIcon = createIcon(PhosphorCaretUp);
export const CircleCheckIcon = createIcon(PhosphorCheckCircle);
export const ClipboardCheck = createIcon(PhosphorClipboardText);
export const ClipboardList = createIcon(PhosphorClipboardText);
export const Clock = createIcon(PhosphorClock);
export const Clock3 = createIcon(PhosphorClock);
export const Cookie = createIcon(PhosphorCookie);
export const Copy = createIcon(PhosphorCopy);
export const CreditCardIcon = createIcon(PhosphorCreditCard);
export const Crown = createIcon(PhosphorCrown);
export const Dna = createIcon(PhosphorDna);
export const DollarSign = createIcon(PhosphorCurrencyDollar);
export const Download = createIcon(PhosphorDownload);
export const Droplets = createIcon(PhosphorDrop);
export const Eye = createIcon(PhosphorEye);
export const Factory = createIcon(PhosphorFactory);
export const File = createIcon(PhosphorFile);
export const FileSpreadsheet = createIcon(PhosphorFileXls);
export const FileText = createIcon(PhosphorFileText);
export const FileTextIcon = createIcon(PhosphorFileText);
export const Filter = createIcon(PhosphorFunnel);
export const FlaskConical = createIcon(PhosphorFlask);
export const Globe = createIcon(PhosphorGlobe);
export const GripVertical = createIcon(PhosphorDotsSixVertical);
export const Heart = createIcon(PhosphorHeart);
export const HeartPulse = createIcon(PhosphorHeartbeat);
export const Home = createIcon(PhosphorHouse);
export const Info = createIcon(PhosphorInfo);
export const InfoIcon = createIcon(PhosphorInfo);
export const Key = createIcon(PhosphorKey);
export const LaptopIcon = createIcon(PhosphorLaptop);
export const LayoutDashboardIcon = createIcon(PhosphorSquaresFour);
export const Link2 = createIcon(PhosphorLink);
export const Loader2 = createIcon(PhosphorSpinnerGap);
export const Loader2Icon = createIcon(PhosphorSpinnerGap);
export const Play = createIcon(PhosphorPlay);
export const LogOut = createIcon(PhosphorSignOut);
export const Mail = createIcon(PhosphorEnvelope);
export const MapPin = createIcon(PhosphorMapPin);
export const Minus = createIcon(PhosphorMinus);
export const Monitor = createIcon(PhosphorMonitor);
export const Moon = createIcon(PhosphorMoon);
export const MoonIcon = createIcon(PhosphorMoon);
export const MoreHorizontal = createIcon(PhosphorDotsThreeOutline);
export const MoreHorizontalIcon = createIcon(PhosphorDotsThreeOutline);
export const MoreVertical = createIcon(PhosphorDotsThreeOutlineVertical);
export const OctagonXIcon = createIcon(PhosphorXCircle);
export const Package = createIcon(PhosphorPackage);
export const Palette = createIcon(PhosphorPalette);
export const Paperclip = createIcon(PhosphorPaperclip);
export const Pencil = createIcon(PhosphorPencil);
export const Phone = createIcon(PhosphorPhone);
export const Pill = createIcon(PhosphorPill);
export const Plus = createIcon(PhosphorPlus);
export const Printer = createIcon(PhosphorPrinter);
export const RefreshCw = createIcon(PhosphorArrowsClockwise);
export const Search = createIcon(PhosphorMagnifyingGlass);
export const SearchIcon = createIcon(PhosphorMagnifyingGlass);
export const Send = createIcon(PhosphorPaperPlaneTilt);
export const Settings = createIcon(PhosphorGearSix);
export const SettingsIcon = createIcon(PhosphorGearSix);
export const Share2 = createIcon(PhosphorShareNetwork);
export const SidebarSimple = createIcon(PhosphorSidebarSimple);
export const Shield = createIcon(PhosphorShield);
export const ShieldCheck = createIcon(PhosphorShieldCheck);
export const ShieldOff = createIcon(PhosphorShieldSlash);
export const ShieldWarning = createIcon(PhosphorShieldWarning);
export const Siren = createIcon(PhosphorSiren);
export const SlidersHorizontal = createIcon(PhosphorSlidersHorizontal);
export const Smartphone = createIcon(PhosphorDeviceMobile);
export const Sparkles = createIcon(PhosphorSparkle);
export const Stethoscope = createIcon(PhosphorStethoscope);
export const Sun = createIcon(PhosphorSun);
export const SunIcon = createIcon(PhosphorSun);
export const TestTube = createIcon(PhosphorTestTube);
export const TrendingDown = createIcon(PhosphorTrendDown);
export const TrendingUp = createIcon(PhosphorTrendUp);
export const TriangleAlert = createIcon(PhosphorWarning);
export const TriangleAlertIcon = createIcon(PhosphorWarning);
export const Upload = createIcon(PhosphorUpload);
export const User = createIcon(PhosphorUser);
export const UserCheck = createIcon(PhosphorUserCheck);
export const UserIcon = createIcon(PhosphorUser);
export const UserPlus = createIcon(PhosphorUserPlus);
export const UserRound = createIcon(PhosphorUserCircle);
export const Users = createIcon(PhosphorUsers);
export const UsersIcon = createIcon(PhosphorUsers);
export const Video = createIcon(PhosphorVideo);
export const Wind = createIcon(PhosphorWind);
export const Wrench = createIcon(PhosphorWrench);
export const X = createIcon(PhosphorX);
export const XCircle = createIcon(PhosphorXCircle);
export const XIcon = createIcon(PhosphorX);
