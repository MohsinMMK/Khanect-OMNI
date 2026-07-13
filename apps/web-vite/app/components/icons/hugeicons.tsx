import type { ComponentProps, CSSProperties, ReactElement } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Activity01Icon,
  Alert02Icon,
  AlertCircleIcon,
  AlertDiamondIcon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  ArrowUpDownIcon,
  BubbleChatIcon,
  Building01Icon,
  Building06Icon,
  Calendar03Icon,
  CalendarCheckIn01Icon,
  Camera01Icon,
  Cancel01Icon,
  CancelCircleIcon,
  ChartBarLineIcon,
  CheckmarkCircle01Icon,
  CircleIcon,
  ClipboardIcon,
  Clock01Icon,
  CodeIcon,
  Coins01Icon,
  ColorsIcon,
  CompassIcon,
  CreditCardIcon,
  Database01Icon,
  Delete02Icon,
  Download01Icon,
  Download04Icon,
  DragDropVerticalIcon,
  DropletIcon,
  File01Icon,
  FileExportIcon,
  FilterIcon,
  FlaskConicalIcon,
  FloppyDiskIcon,
  FolderOpenIcon,
  Globe02Icon,
  GridTableIcon,
  HandshakeIcon,
  HeartCheckIcon,
  Home01Icon,
  HospitalBed01Icon,
  HourglassIcon,
  IdIcon,
  Image01Icon,
  InformationCircleIcon,
  KeyboardIcon,
  LinkSquare02Icon,
  Loading03Icon,
  Location01Icon,
  LockIcon,
  LockKeyIcon,
  Login03Icon,
  Logout03Icon,
  MachineRobotIcon,
  Mail01Icon,
  Maximize01Icon,
  Menu01Icon,
  Mic01Icon,
  MicOff01Icon,
  Money01Icon,
  Moon02Icon,
  MoreHorizontalCircle01Icon,
  Note01Icon,
  PackageIcon,
  Pdf01Icon,
  PencilEdit01Icon,
  PencilEdit02Icon,
  PillIcon,
  PlusSignIcon,
  PowerServiceIcon,
  PrinterIcon,
  Pulse01Icon,
  QrCode01Icon,
  QuotesIcon,
  ReceiptTextIcon,
  RefreshIcon,
  ReloadIcon,
  RupeeIcon,
  CpuIcon,
  ScrollIcon,
  Search01Icon,
  SentIcon,
  Settings01Icon,
  SidebarLeftIcon,
  Shield01Icon,
  ShieldIcon,
  ShoppingCart01Icon,
  SlidersHorizontalIcon,
  SmartPhone01Icon,
  SparklesIcon,
  SpiralsIcon,
  StarIcon,
  StethoscopeIcon,
  Sun03Icon,
  Target01Icon,
  ThermometerIcon,
  Tick02Icon,
  TimeQuarterPassIcon,
  TradeDownIcon,
  TradeUpIcon,
  Undo03Icon,
  Upload01Icon,
  UnfoldMoreIcon,
  UserAdd01Icon,
  UserGroupIcon,
  UserIcon,
  Video01Icon,
  ViewIcon,
  ViewOffIcon,
  Wallet01Icon,
  Wrench01Icon,
} from "@hugeicons/core-free-icons";

export interface IconProps {
  size?: number | string;
  weight?: "thin" | "light" | "regular" | "bold" | "fill" | "duotone";
  className?: string;
  color?: string;
  style?: CSSProperties;
  strokeWidth?: number;
  "aria-hidden"?: boolean | "true" | "false";
}

function createIcon(icon: any): Icon {
  return function CompatIcon({ size, weight: _weight, strokeWidth, ...props }: IconProps) {
    return <HugeiconsIcon icon={icon} size={size} strokeWidth={strokeWidth ?? 2} {...props} />;
  } as unknown as Icon;
}

export const AlertCircle = createIcon(AlertCircleIcon);
export const AlertTriangle = createIcon(Alert02Icon);
export const ArrowClockwise = createIcon(RefreshIcon);
export const ArrowCounterClockwise = createIcon(Undo03Icon);
export const ArrowLeft = createIcon(ArrowLeft01Icon);
export const ArrowRight = createIcon(ArrowRight01Icon);
export const ArrowSquareOut = createIcon(LinkSquare02Icon);
export const ArrowsClockwise = createIcon(ReloadIcon);
export const Bed = createIcon(HospitalBed01Icon);
export const Bell = createIcon(Alert02Icon);
export const BookOpen = createIcon(Note01Icon);
export const Brain = createIcon(SpiralsIcon);
export const Briefcase = createIcon(ClipboardIcon);
export const Building = createIcon(Building01Icon);
export const BuildingOffice = createIcon(Building06Icon);
export const Buildings = createIcon(Building06Icon);
export const Calendar = createIcon(Calendar03Icon);
export const CalendarCheck = createIcon(CalendarCheckIn01Icon);
export const CalendarDots = createIcon(Calendar03Icon);
export const CalendarDays = createIcon(Calendar03Icon);
export const Camera = createIcon(Camera01Icon);
export const CalendarPlus = createIcon(Calendar03Icon);
export const CaretDown = createIcon(ArrowDown01Icon);
export const CaretLeft = createIcon(ArrowLeft01Icon);
export const CaretRight = createIcon(ArrowRight01Icon);
export const CaretUp = createIcon(ArrowUp01Icon);
export const CaretUpDown = createIcon(ArrowUpDownIcon);
export const UnfoldMore = createIcon(UnfoldMoreIcon);
export const ChartBar = createIcon(ChartBarLineIcon);
export const ChatCircle = createIcon(BubbleChatIcon);
export const ChatCircleText = createIcon(BubbleChatIcon);
export const Check = createIcon(Tick02Icon);
export const CheckCircle = createIcon(CheckmarkCircle01Icon);
export const Circle = createIcon(CircleIcon);
export const CircleNotch = createIcon(Loading03Icon);
export const ClipboardText = createIcon(ClipboardIcon);
export const Clock = createIcon(Clock01Icon);
export const ClockCounterClockwise = createIcon(TimeQuarterPassIcon);
export const Code = createIcon(CodeIcon);
export const Coins = createIcon(Coins01Icon);
export const Compass = createIcon(CompassIcon);
export const CornersOut = createIcon(Maximize01Icon);
export const Crosshair = createIcon(Target01Icon);
export const CreditCard = createIcon(CreditCardIcon);
export const Cpu = createIcon(CpuIcon);
export const CurrencyInr = createIcon(RupeeIcon);
export const Database = createIcon(Database01Icon);
export const DeviceMobile = createIcon(SmartPhone01Icon);
export const DotsSixVertical = createIcon(DragDropVerticalIcon);
export const DotsThree = createIcon(MoreHorizontalCircle01Icon);
export const Download = createIcon(Download01Icon);
export const DownloadSimple = createIcon(Download04Icon);
export const Drop = createIcon(DropletIcon);
export const Envelope = createIcon(Mail01Icon);
export const Export = createIcon(FileExportIcon);
export const Eye = createIcon(ViewIcon);
export const EyeSlash = createIcon(ViewOffIcon);
export const Faders = createIcon(SlidersHorizontalIcon);
export const FilePdf = createIcon(Pdf01Icon);
export const FileText = createIcon(File01Icon);
export const Fingerprint = createIcon(IdIcon);
export const Flask = createIcon(FlaskConicalIcon);
export const FloppyDisk = createIcon(FloppyDiskIcon);
export const FolderOpen = createIcon(FolderOpenIcon);
export const Funnel = createIcon(FilterIcon);
export const Gear = createIcon(Settings01Icon);
export const Globe = createIcon(Globe02Icon);
export const GridFour = createIcon(GridTableIcon);
export const Handshake = createIcon(HandshakeIcon);
export const HardDrives = createIcon(Database01Icon);
export const Heart = createIcon(HeartCheckIcon);
export const Heartbeat = createIcon(HeartCheckIcon);
export const Hospital = createIcon(HospitalBed01Icon);
export const Hourglass = createIcon(HourglassIcon);
export const House = createIcon(Home01Icon);
export const IdentificationCard = createIcon(IdIcon);
export const Image = createIcon(Image01Icon);
export const IndianRupee = createIcon(RupeeIcon);
export const Info = createIcon(AlertCircleIcon);
/** Semantic info glyph (circle-i). Prefer over {@link Info} for help/tooltip affordances. */
export const InformationCircle = createIcon(InformationCircleIcon);
export const Keyboard = createIcon(KeyboardIcon);
export const List = createIcon(Menu01Icon);
export const Lock = createIcon(LockIcon);
export const LockKey = createIcon(LockKeyIcon);
export const LockSimple = createIcon(LockKeyIcon);
export const LogIn = createIcon(Login03Icon);
export const LogOut = createIcon(Logout03Icon);
export const Mail = createIcon(Mail01Icon);
export const MagnifyingGlass = createIcon(Search01Icon);
export const MapPin = createIcon(Location01Icon);
export const MessageSquare = createIcon(BubbleChatIcon);
export const Microphone = createIcon(Mic01Icon);
export const MicrophoneSlash = createIcon(MicOff01Icon);
export const Money = createIcon(Money01Icon);
export const Moon = createIcon(Moon02Icon);
export const Network = createIcon(Globe02Icon);
export const Note = createIcon(Note01Icon);
export const Package = createIcon(PackageIcon);
export const Activity = createIcon(Activity01Icon);
export const Pulse = createIcon(Pulse01Icon);
export const Palette = createIcon(ColorsIcon);
export const PaperPlaneRight = createIcon(SentIcon);
export const Pencil = createIcon(PencilEdit01Icon);
export const PencilSimple = createIcon(PencilEdit02Icon);
export const Phone = createIcon(SmartPhone01Icon);
export const PhoneDisconnect = createIcon(CancelCircleIcon);
export const Pill = createIcon(PillIcon);
export const Play = createIcon(ArrowRight01Icon);
export const Plus = createIcon(PlusSignIcon);
export const Power = createIcon(PowerServiceIcon);
export const Printer = createIcon(PrinterIcon);
export const QrCode = createIcon(QrCode01Icon);
export const Quotes = createIcon(QuotesIcon);
export const Receipt = createIcon(ReceiptTextIcon);
export const Robot = createIcon(MachineRobotIcon);
export const ScrollText = createIcon(ScrollIcon);
export const SidebarLeft = createIcon(SidebarLeftIcon);
export const Shield = createIcon(Shield01Icon);
export const ShieldCheck = createIcon(ShieldIcon);
export const ShoppingCart = createIcon(ShoppingCart01Icon);
export const SignIn = createIcon(Login03Icon);
export const SignOut = createIcon(Logout03Icon);
export const Sliders = createIcon(SlidersHorizontalIcon);
export const Smartphone = createIcon(SmartPhone01Icon);
export const Sparkle = createIcon(SparklesIcon);
export const Star = createIcon(StarIcon);
export const Sun = createIcon(Sun03Icon);
export const Spinner = createIcon(Loading03Icon);
export const Stethoscope = createIcon(StethoscopeIcon);
export const Thermometer = createIcon(ThermometerIcon);
export const Trash = createIcon(Delete02Icon);
export const TrendDown = createIcon(TradeDownIcon);
export const TrendUp = createIcon(TradeUpIcon);
export const TrendingDown = createIcon(TradeDownIcon);
export const TrendingUp = createIcon(TradeUpIcon);
export const UploadSimple = createIcon(Upload01Icon);
export const User = createIcon(UserIcon);
export const UserPlus = createIcon(UserAdd01Icon);
export const Users = createIcon(UserGroupIcon);
export const UsersThree = createIcon(UserGroupIcon);
export const VideoCamera = createIcon(Video01Icon);
export const Wallet = createIcon(Wallet01Icon);
export const Warning = createIcon(Alert02Icon);
export const WarningCircle = createIcon(AlertCircleIcon);
export const WarningOctagon = createIcon(AlertDiamondIcon);
export const Wrench = createIcon(Wrench01Icon);
export const X = createIcon(Cancel01Icon);
export const XCircle = createIcon(CancelCircleIcon);

export type HugeiconsCompatibilityIcon = Icon;
export type HugeiconsCompatibilityProps = ComponentProps<typeof CalendarCheck>;
export type Icon = (props: IconProps) => ReactElement;
