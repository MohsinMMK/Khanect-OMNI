import type { ComponentProps, ComponentType } from "react";
import {
  ArrowClockwise as ArrowClockwiseIcon,
  ArrowLeft as ArrowLeftIcon,
  ArrowCounterClockwise as ArrowCounterClockwiseIcon,
  ArrowRight as ArrowRightIcon,
  ArrowSquareOut as ArrowSquareOutIcon,
  ArrowsClockwise as ArrowsClockwiseIcon,
  Bed as BedIcon,
  Bell as BellIcon,
  BookOpen as BookOpenIcon,
  Brain as BrainIcon,
  Briefcase as BriefcaseIcon,
  Building as BuildingIcon,
  BuildingOffice as BuildingOfficeIcon,
  Calendar as CalendarIcon,
  CalendarCheck as CalendarCheckIcon,
  CalendarDots as CalendarDotsIcon,
  Camera as CameraIcon,
  CalendarPlus as CalendarPlusIcon,
  CaretDown as CaretDownIcon,
  CaretLeft as CaretLeftIcon,
  CaretRight as CaretRightIcon,
  CaretUp as CaretUpIcon,
  CaretUpDown as CaretUpDownIcon,
  ChartBar as ChartBarIcon,
  ChatCircle as ChatCircleIcon,
  Check as CheckIcon,
  CheckCircle as CheckCircleIcon,
  Circle as CircleIcon,
  CircleNotch as CircleNotchIcon,
  ClipboardText as ClipboardTextIcon,
  Clock as ClockIcon,
  ClockCounterClockwise as ClockCounterClockwiseIcon,
  Code as CodeIcon,
  Coins as CoinsIcon,
  Compass as CompassIcon,
  CornersOut as CornersOutIcon,
  Crosshair as CrosshairIcon,
  CurrencyInr as CurrencyInrIcon,
  CreditCard as CreditCardIcon,
  Database as DatabaseIcon,
  DeviceMobile as DeviceMobileIcon,
  DeviceMobile as SmartphoneIcon,
  DotsSixVertical as DotsSixVerticalIcon,
  DotsThree as DotsThreeIcon,
  Download as DownloadIcon,
  DownloadSimple as DownloadSimpleIcon,
  Drop as DropIcon,
  Envelope as EnvelopeIcon,
  Export as ExportIcon,
  Eye as EyeIcon,
  EyeSlash as EyeSlashIcon,
  Faders as FadersIcon,
  FilePdf as FilePdfIcon,
  FileText as FileTextIcon,
  Flask as FlaskIcon,
  FloppyDisk as FloppyDiskIcon,
  FolderOpen as FolderOpenIcon,
  Funnel as FunnelIcon,
  Gear as GearIcon,
  Globe as GlobeIcon,
  GridFour as GridFourIcon,
  Handshake as HandshakeIcon,
  Heart as HeartIcon,
  Heartbeat as HeartbeatIcon,
  Keyboard as KeyboardIcon,
  Hourglass as HourglassIcon,
  House as HouseIcon,
  IdentificationCard as IdentificationCardIcon,
  Image as ImageIcon,
  Info as InfoIcon,
  List as ListIcon,
  Lock as LockIcon,
  LockSimple as LockSimpleIcon,
  MagnifyingGlass as MagnifyingGlassIcon,
  MapPin as MapPinIcon,
  Microphone as MicrophoneIcon,
  MicrophoneSlash as MicrophoneSlashIcon,
  Money as MoneyIcon,
  Moon as MoonIcon,
  Network as NetworkIcon,
  Note as NoteIcon,
  Package as PackageIcon,
  ActivityIcon,
  Palette as PaletteIcon,
  PaperPlaneRight as PaperPlaneRightIcon,
  Pencil as PencilIcon,
  PencilSimple as PencilSimpleIcon,
  Phone as PhoneIcon,
  PhoneDisconnect as PhoneDisconnectIcon,
  Pill as PillIcon,
  Plus as PlusIcon,
  Power as PowerIcon,
  PulseIcon,
  Printer as PrinterIcon,
  QrCode as QrCodeIcon,
  Receipt as ReceiptIcon,
  Robot as RobotIcon,
  Scroll as ScrollIcon,
  Shield as ShieldIcon,
  ShoppingCart as ShoppingCartIcon,
  ShieldCheck as ShieldCheckIcon,
  SignIn as SignInIcon,
  SignOut as SignOutIcon,
  Sparkle as SparkleIcon,
  Star as StarIcon,
  Sun as SunIcon,
  SpinnerGap as SpinnerGapIcon,
  Stethoscope as StethoscopeIcon,
  Thermometer as ThermometerIcon,
  Trash as TrashIcon,
  TrendDown as TrendDownIcon,
  TrendUp as TrendUpIcon,
  UploadSimple as UploadSimpleIcon,
  User as UserIcon,
  UserPlus as UserPlusIcon,
  Users as UsersIcon,
  VideoCamera as VideoCameraIcon,
  Wallet as WalletIcon,
  Warning as WarningIcon,
  WarningCircle as WarningCircleIcon,
  WarningOctagon as WarningOctagonIcon,
  Wrench as WrenchIcon,
  X as XIcon,
  XCircle as XCircleIcon,
  type Icon as PhosphorIconType,
} from "@phosphor-icons/react";

export interface IconProps {
  size?: number | string;
  weight?: "thin" | "light" | "regular" | "bold" | "fill" | "duotone";
  className?: string;
  color?: string;
}

function createIcon(Icon: ComponentType<IconProps>): Icon {
  return function CompatIcon({ ...props }: IconProps) {
    return <Icon {...props} />;
  } as unknown as Icon;
}

export const AlertCircle = createIcon(WarningCircleIcon);
export const AlertTriangle = createIcon(WarningIcon);
export const ArrowClockwise = createIcon(ArrowClockwiseIcon);
export const ArrowCounterClockwise = createIcon(ArrowCounterClockwiseIcon);
export const ArrowLeft = createIcon(ArrowLeftIcon);
export const ArrowRight = createIcon(ArrowRightIcon);
export const ArrowSquareOut = createIcon(ArrowSquareOutIcon);
export const ArrowsClockwise = createIcon(ArrowsClockwiseIcon);
export const Bed = createIcon(BedIcon);
export const Bell = createIcon(BellIcon);
export const BookOpen = createIcon(BookOpenIcon);
export const Brain = createIcon(BrainIcon);
export const Briefcase = createIcon(BriefcaseIcon);
export const Building = createIcon(BuildingIcon);
export const BuildingOffice = createIcon(BuildingOfficeIcon);
export const Buildings = createIcon(BuildingOfficeIcon);
export const Calendar = createIcon(CalendarIcon);
export const CalendarCheck = createIcon(CalendarCheckIcon);
export const CalendarDots = createIcon(CalendarDotsIcon);
export const CalendarDays = createIcon(CalendarDotsIcon);
export const Camera = createIcon(CameraIcon);
export const CalendarPlus = createIcon(CalendarPlusIcon);
export const CaretDown = createIcon(CaretDownIcon);
export const CaretLeft = createIcon(CaretLeftIcon);
export const CaretRight = createIcon(CaretRightIcon);
export const CaretUp = createIcon(CaretUpIcon);
export const CaretUpDown = createIcon(CaretUpDownIcon);
export const ChartBar = createIcon(ChartBarIcon);
export const ChatCircle = createIcon(ChatCircleIcon);
export const Check = createIcon(CheckIcon);
export const CheckCircle = createIcon(CheckCircleIcon);
export const Circle = createIcon(CircleIcon);
export const CircleNotch = createIcon(CircleNotchIcon);
export const ClipboardText = createIcon(ClipboardTextIcon);
export const Clock = createIcon(ClockIcon);
export const ClockCounterClockwise = createIcon(ClockCounterClockwiseIcon);
export const Code = createIcon(CodeIcon);
export const Coins = createIcon(CoinsIcon);
export const Compass = createIcon(CompassIcon);
export const CornersOut = createIcon(CornersOutIcon);
export const Crosshair = createIcon(CrosshairIcon);
export const CreditCard = createIcon(CreditCardIcon);
export const CurrencyInr = createIcon(CurrencyInrIcon);
export const Database = createIcon(DatabaseIcon);
export const DeviceMobile = createIcon(DeviceMobileIcon);
export const DotsSixVertical = createIcon(DotsSixVerticalIcon);
export const DotsThree = createIcon(DotsThreeIcon);
export const Download = createIcon(DownloadIcon);
export const DownloadSimple = createIcon(DownloadSimpleIcon);
export const Drop = createIcon(DropIcon);
export const Envelope = createIcon(EnvelopeIcon);
export const Export = createIcon(ExportIcon);
export const Eye = createIcon(EyeIcon);
export const EyeSlash = createIcon(EyeSlashIcon);
export const Faders = createIcon(FadersIcon);
export const FilePdf = createIcon(FilePdfIcon);
export const FileText = createIcon(FileTextIcon);
export const Flask = createIcon(FlaskIcon);
export const FloppyDisk = createIcon(FloppyDiskIcon);
export const FolderOpen = createIcon(FolderOpenIcon);
export const Funnel = createIcon(FunnelIcon);
export const Gear = createIcon(GearIcon);
export const Globe = createIcon(GlobeIcon);
export const GridFour = createIcon(GridFourIcon);
export const Handshake = createIcon(HandshakeIcon);
export const Heart = createIcon(HeartIcon);
export const Heartbeat = createIcon(HeartbeatIcon);
export const Hourglass = createIcon(HourglassIcon);
export const House = createIcon(HouseIcon);
export const IdentificationCard = createIcon(IdentificationCardIcon);
export const Image = createIcon(ImageIcon);
export const IndianRupee = createIcon(CurrencyInrIcon);
export const Info = createIcon(InfoIcon);
export const Keyboard = createIcon(KeyboardIcon);
export const List = createIcon(ListIcon);
export const Lock = createIcon(LockIcon);
export const LockSimple = createIcon(LockSimpleIcon);
export const LogIn = createIcon(SignInIcon);
export const LogOut = createIcon(SignOutIcon);
export const Mail = createIcon(EnvelopeIcon);
export const MagnifyingGlass = createIcon(MagnifyingGlassIcon);
export const MapPin = createIcon(MapPinIcon);
export const MessageSquare = createIcon(ChatCircleIcon);
export const Microphone = createIcon(MicrophoneIcon);
export const MicrophoneSlash = createIcon(MicrophoneSlashIcon);
export const Money = createIcon(MoneyIcon);
export const Moon = createIcon(MoonIcon);
export const Network = createIcon(NetworkIcon);
export const Note = createIcon(NoteIcon);
export const Package = createIcon(PackageIcon);
export const Activity = createIcon(ActivityIcon);
export const Pulse = createIcon(PulseIcon);
export const Palette = createIcon(PaletteIcon);
export const PaperPlaneRight = createIcon(PaperPlaneRightIcon);
export const Pencil = createIcon(PencilIcon);
export const PencilSimple = createIcon(PencilSimpleIcon);
export const Phone = createIcon(PhoneIcon);
export const PhoneDisconnect = createIcon(PhoneDisconnectIcon);
export const Pill = createIcon(PillIcon);
export const Plus = createIcon(PlusIcon);
export const Power = createIcon(PowerIcon);
export const Printer = createIcon(PrinterIcon);
export const QrCode = createIcon(QrCodeIcon);
export const Receipt = createIcon(ReceiptIcon);
export const Robot = createIcon(RobotIcon);
export const ScrollText = createIcon(ScrollIcon);
export const Shield = createIcon(ShieldIcon);
export const ShieldCheck = createIcon(ShieldCheckIcon);
export const ShoppingCart = createIcon(ShoppingCartIcon);
export const SignIn = createIcon(SignInIcon);
export const SignOut = createIcon(SignOutIcon);
export const Smartphone = createIcon(SmartphoneIcon);
export const Sparkle = createIcon(SparkleIcon);
export const Star = createIcon(StarIcon);
export const Sun = createIcon(SunIcon);
export const Spinner = createIcon(SpinnerGapIcon);
export const Stethoscope = createIcon(StethoscopeIcon);
export const Thermometer = createIcon(ThermometerIcon);
export const Trash = createIcon(TrashIcon);
export const TrendDown = createIcon(TrendDownIcon);
export const TrendUp = createIcon(TrendUpIcon);
export const TrendingDown = createIcon(TrendDownIcon);
export const TrendingUp = createIcon(TrendUpIcon);
export const UploadSimple = createIcon(UploadSimpleIcon);
export const User = createIcon(UserIcon);
export const UserPlus = createIcon(UserPlusIcon);
export const Users = createIcon(UsersIcon);
export const UsersThree = createIcon(UsersIcon);
export const VideoCamera = createIcon(VideoCameraIcon);
export const Wallet = createIcon(WalletIcon);
export const Warning = createIcon(WarningIcon);
export const WarningCircle = createIcon(WarningCircleIcon);
export const WarningOctagon = createIcon(WarningOctagonIcon);
export const Wrench = createIcon(WrenchIcon);
export const X = createIcon(XIcon);
export const XCircle = createIcon(XCircleIcon);

export type PhosphorCompatibilityIcon = Icon;
export type PhosphorCompatibilityProps = ComponentProps<typeof CalendarCheck>;
export type Icon = PhosphorIconType;
