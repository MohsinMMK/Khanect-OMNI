import type { ComponentProps, ComponentType, ReactElement } from "react";
import {
  ArrowLeft as ArrowLeftIcon,
  ArrowRight as ArrowRightIcon,
  ArrowSquareOut as ArrowSquareOutIcon,
  Bed as BedIcon,
  Bell as BellIcon,
  Briefcase as BriefcaseIcon,
  Building as BuildingIcon,
  BuildingOffice as BuildingOfficeIcon,
  Calendar as CalendarIcon,
  CalendarCheck as CalendarCheckIcon,
  CalendarDots as CalendarDotsIcon,
  CaretDown as CaretDownIcon,
  CaretLeft as CaretLeftIcon,
  CaretRight as CaretRightIcon,
  CaretUpDown as CaretUpDownIcon,
  ChartBar as ChartBarIcon,
  ChatCircle as ChatCircleIcon,
  Check as CheckIcon,
  CheckCircle as CheckCircleIcon,
  CircleNotch as CircleNotchIcon,
  ClipboardText as ClipboardTextIcon,
  Clock as ClockIcon,
  Code as CodeIcon,
  Compass as CompassIcon,
  CreditCard as CreditCardIcon,
  DeviceMobile as DeviceMobileIcon,
  DotsThree as DotsThreeIcon,
  Download as DownloadIcon,
  Drop as DropIcon,
  Envelope as EnvelopeIcon,
  Export as ExportIcon,
  Eye as EyeIcon,
  EyeSlash as EyeSlashIcon,
  Faders as FadersIcon,
  FileText as FileTextIcon,
  FloppyDisk as FloppyDiskIcon,
  FolderOpen as FolderOpenIcon,
  Funnel as FunnelIcon,
  Gear as GearIcon,
  Globe as GlobeIcon,
  GridFour as GridFourIcon,
  Heart as HeartIcon,
  House as HouseIcon,
  IdentificationCard as IdentificationCardIcon,
  Info as InfoIcon,
  List as ListIcon,
  LockSimple as LockSimpleIcon,
  MagnifyingGlass as MagnifyingGlassIcon,
  MapPin as MapPinIcon,
  Moon as MoonIcon,
  Package as PackageIcon,
  Palette as PaletteIcon,
  PaperPlaneRight as PaperPlaneRightIcon,
  Pencil as PencilIcon,
  Phone as PhoneIcon,
  Plus as PlusIcon,
  Power as PowerIcon,
  Receipt as ReceiptIcon,
  Robot as RobotIcon,
  Scroll as ScrollIcon,
  Shield as ShieldIcon,
  ShieldCheck as ShieldCheckIcon,
  SignOut as SignOutIcon,
  Sparkle as SparkleIcon,
  SpinnerGap as SpinnerGapIcon,
  Stethoscope as StethoscopeIcon,
  Trash as TrashIcon,
  TrendDown as TrendDownIcon,
  TrendUp as TrendUpIcon,
  User as UserIcon,
  UserPlus as UserPlusIcon,
  Users as UsersIcon,
  Wallet as WalletIcon,
  Warning as WarningIcon,
  WarningCircle as WarningCircleIcon,
  WarningOctagon as WarningOctagonIcon,
  Wrench as WrenchIcon,
  X as XIcon,
  XCircle as XCircleIcon,
} from "@phosphor-icons/react";

export interface IconProps {
  size?: number | string;
  weight?: "thin" | "light" | "regular" | "bold" | "fill" | "duotone";
  className?: string;
  color?: string;
}

type IconComponent = (props: IconProps) => ReactElement;

function createIcon(Icon: ComponentType<IconProps>): IconComponent {
  return function CompatIcon({ ...props }: IconProps) {
    return <Icon {...props} />;
  };
}

export const ArrowLeft = createIcon(ArrowLeftIcon);
export const ArrowRight = createIcon(ArrowRightIcon);
export const ArrowSquareOut = createIcon(ArrowSquareOutIcon);
export const Bed = createIcon(BedIcon);
export const Bell = createIcon(BellIcon);
export const Briefcase = createIcon(BriefcaseIcon);
export const Building = createIcon(BuildingIcon);
export const BuildingOffice = createIcon(BuildingOfficeIcon);
export const Buildings = createIcon(BuildingOfficeIcon);
export const Calendar = createIcon(CalendarIcon);
export const CalendarCheck = createIcon(CalendarCheckIcon);
export const CalendarDots = createIcon(CalendarDotsIcon);
export const CaretDown = createIcon(CaretDownIcon);
export const CaretLeft = createIcon(CaretLeftIcon);
export const CaretRight = createIcon(CaretRightIcon);
export const CaretUpDown = createIcon(CaretUpDownIcon);
export const ChartBar = createIcon(ChartBarIcon);
export const ChatCircle = createIcon(ChatCircleIcon);
export const Check = createIcon(CheckIcon);
export const CheckCircle = createIcon(CheckCircleIcon);
export const CircleNotch = createIcon(CircleNotchIcon);
export const ClipboardText = createIcon(ClipboardTextIcon);
export const Clock = createIcon(ClockIcon);
export const Code = createIcon(CodeIcon);
export const Compass = createIcon(CompassIcon);
export const CreditCard = createIcon(CreditCardIcon);
export const DeviceMobile = createIcon(DeviceMobileIcon);
export const DotsThree = createIcon(DotsThreeIcon);
export const Download = createIcon(DownloadIcon);
export const Drop = createIcon(DropIcon);
export const Envelope = createIcon(EnvelopeIcon);
export const Export = createIcon(ExportIcon);
export const Eye = createIcon(EyeIcon);
export const EyeSlash = createIcon(EyeSlashIcon);
export const Faders = createIcon(FadersIcon);
export const FileText = createIcon(FileTextIcon);
export const FloppyDisk = createIcon(FloppyDiskIcon);
export const FolderOpen = createIcon(FolderOpenIcon);
export const Funnel = createIcon(FunnelIcon);
export const Gear = createIcon(GearIcon);
export const Globe = createIcon(GlobeIcon);
export const GridFour = createIcon(GridFourIcon);
export const Heart = createIcon(HeartIcon);
export const House = createIcon(HouseIcon);
export const IdentificationCard = createIcon(IdentificationCardIcon);
export const Info = createIcon(InfoIcon);
export const List = createIcon(ListIcon);
export const LockSimple = createIcon(LockSimpleIcon);
export const MagnifyingGlass = createIcon(MagnifyingGlassIcon);
export const MapPin = createIcon(MapPinIcon);
export const Moon = createIcon(MoonIcon);
export const Package = createIcon(PackageIcon);
export const Palette = createIcon(PaletteIcon);
export const PaperPlaneRight = createIcon(PaperPlaneRightIcon);
export const Pencil = createIcon(PencilIcon);
export const Phone = createIcon(PhoneIcon);
export const Plus = createIcon(PlusIcon);
export const Power = createIcon(PowerIcon);
export const Receipt = createIcon(ReceiptIcon);
export const Robot = createIcon(RobotIcon);
export const ScrollText = createIcon(ScrollIcon);
export const Shield = createIcon(ShieldIcon);
export const ShieldCheck = createIcon(ShieldCheckIcon);
export const SignOut = createIcon(SignOutIcon);
export const Sparkle = createIcon(SparkleIcon);
export const Spinner = createIcon(SpinnerGapIcon);
export const Stethoscope = createIcon(StethoscopeIcon);
export const Trash = createIcon(TrashIcon);
export const TrendDown = createIcon(TrendDownIcon);
export const TrendUp = createIcon(TrendUpIcon);
export const User = createIcon(UserIcon);
export const UserPlus = createIcon(UserPlusIcon);
export const Users = createIcon(UsersIcon);
export const UsersThree = createIcon(UsersIcon);
export const Wallet = createIcon(WalletIcon);
export const Warning = createIcon(WarningIcon);
export const WarningCircle = createIcon(WarningCircleIcon);
export const WarningOctagon = createIcon(WarningOctagonIcon);
export const Wrench = createIcon(WrenchIcon);
export const X = createIcon(XIcon);
export const XCircle = createIcon(XCircleIcon);

export type PhosphorCompatibilityIcon = IconComponent;
export type PhosphorCompatibilityProps = ComponentProps<typeof CalendarCheck>;
