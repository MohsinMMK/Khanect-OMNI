import type { ComponentProps, ComponentType, ReactElement } from "react";
import {
  ArrowLeft as ArrowLeftIcon,
  ArrowRight as ArrowRightIcon,
  Bell as BellIcon,
  Bot as BotIcon,
  Building as BuildingIcon,
  Building2 as Building2Icon,
  Calendar as CalendarIcon,
  CalendarCheck2 as CalendarCheck2Icon,
  CalendarDays as CalendarDaysIcon,
  ChartColumn as ChartColumnIcon,
  ChevronDown as ChevronDownIcon,
  CircleAlert as CircleAlertIcon,
  CircleCheckBig as CircleCheckBigIcon,
  ClipboardList as ClipboardListIcon,
  Clock as ClockIcon,
  Code as CodeIcon,
  Compass as CompassIcon,
  CreditCard as CreditCardIcon,
  Eye as EyeIcon,
  EyeOff as EyeOffIcon,
  FileText as FileTextIcon,
  FolderOpen as FolderOpenIcon,
  Funnel as FunnelIcon,
  Globe as GlobeIcon,
  House as HouseIcon,
  Info as InfoIcon,
  LoaderCircle as LoaderCircleIcon,
  Lock as LockIcon,
  LogOut as LogOutIcon,
  LucideProps,
  MapPin as MapPinIcon,
  MessageCircle as MessageCircleIcon,
  Moon as MoonIcon,
  OctagonAlert as OctagonAlertIcon,
  Palette as PaletteIcon,
  Pencil as PencilIcon,
  Plus as PlusIcon,
  Power as PowerIcon,
  Save as SaveIcon,
  Search as SearchIcon,
  SendHorizontal as SendHorizontalIcon,
  Settings as SettingsIcon,
  Shield as ShieldIcon,
  ShieldCheck as ShieldCheckIcon,
  Smartphone as SmartphoneIcon,
  Sparkles as SparklesIcon,
  TrendingUp as TrendingUpIcon,
  Trash2 as Trash2Icon,
  TriangleAlert as TriangleAlertIcon,
  User as UserIcon,
  Users as UsersIcon,
  UsersRound as UsersRoundIcon,
  Wrench as WrenchIcon,
  X as XIcon,
  XCircle as XCircleIcon,
} from "lucide-react";

export interface IconProps extends Omit<LucideProps, "ref"> {
  weight?: "thin" | "light" | "regular" | "bold" | "fill" | "duotone";
}

type IconComponent = (props: IconProps) => ReactElement;

function createIcon(Icon: ComponentType<LucideProps>, extraClassName?: string): IconComponent {
  return function CompatIcon({ className, weight: _weight, ...props }: IconProps) {
    const mergedClassName = extraClassName
      ? [extraClassName, className].filter(Boolean).join(" ")
      : className;

    return <Icon className={mergedClassName} {...props} />;
  };
}

export const ArrowLeft = createIcon(ArrowLeftIcon);
export const ArrowRight = createIcon(ArrowRightIcon);
export const Bell = createIcon(BellIcon);
export const Building = createIcon(BuildingIcon);
export const Buildings = createIcon(Building2Icon);
export const Calendar = createIcon(CalendarIcon);
export const CalendarCheck = createIcon(CalendarCheck2Icon);
export const CalendarDots = createIcon(CalendarDaysIcon);
export const CaretDown = createIcon(ChevronDownIcon);
export const ChartBar = createIcon(ChartColumnIcon);
export const ChatCircle = createIcon(MessageCircleIcon);
export const CheckCircle = createIcon(CircleCheckBigIcon);
export const CircleNotch = createIcon(LoaderCircleIcon, "animate-spin");
export const ClipboardText = createIcon(ClipboardListIcon);
export const Clock = createIcon(ClockIcon);
export const Code = createIcon(CodeIcon);
export const Compass = createIcon(CompassIcon);
export const CreditCard = createIcon(CreditCardIcon);
export const DeviceMobile = createIcon(SmartphoneIcon);
export const Eye = createIcon(EyeIcon);
export const EyeSlash = createIcon(EyeOffIcon);
export const FileText = createIcon(FileTextIcon);
export const FloppyDisk = createIcon(SaveIcon);
export const FolderOpen = createIcon(FolderOpenIcon);
export const Funnel = createIcon(FunnelIcon);
export const Gear = createIcon(SettingsIcon);
export const Globe = createIcon(GlobeIcon);
export const House = createIcon(HouseIcon);
export const Info = createIcon(InfoIcon);
export const LockSimple = createIcon(LockIcon);
export const MagnifyingGlass = createIcon(SearchIcon);
export const MapPin = createIcon(MapPinIcon);
export const Moon = createIcon(MoonIcon);
export const Palette = createIcon(PaletteIcon);
export const PaperPlaneRight = createIcon(SendHorizontalIcon);
export const Pencil = createIcon(PencilIcon);
export const Plus = createIcon(PlusIcon);
export const Power = createIcon(PowerIcon);
export const Robot = createIcon(BotIcon);
export const Shield = createIcon(ShieldIcon);
export const ShieldCheck = createIcon(ShieldCheckIcon);
export const SignOut = createIcon(LogOutIcon);
export const Spinner = createIcon(LoaderCircleIcon, "animate-spin");
export const Sparkle = createIcon(SparklesIcon);
export const TrendUp = createIcon(TrendingUpIcon);
export const Trash = createIcon(Trash2Icon);
export const User = createIcon(UserIcon);
export const Users = createIcon(UsersIcon);
export const UsersThree = createIcon(UsersRoundIcon);
export const Warning = createIcon(TriangleAlertIcon);
export const WarningCircle = createIcon(CircleAlertIcon);
export const WarningOctagon = createIcon(OctagonAlertIcon);
export const Wrench = createIcon(WrenchIcon);
export const X = createIcon(XIcon);
export const XCircle = createIcon(XCircleIcon);

export type LucideCompatibilityIcon = IconComponent;
export type LucideCompatibilityProps = ComponentProps<typeof ArrowRight>;
