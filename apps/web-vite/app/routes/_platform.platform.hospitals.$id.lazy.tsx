import { createLazyFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
  Drawer,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  Field,
  FieldDescription,
  FieldLabel,
  Input,
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
  cn,
  toastManager,
} from "@khanect/ui";
import {
  platformHospitalDetailQueryOptions,
  updatePlatformHospitalServerFn,
  toggleHospitalStatusServerFn,
  createPlatformHospitalUserServerFn,
  type PlatformInviteRole,
} from "../lib/server-fns/platform";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import {
  ArrowLeftIcon,
  Building2Icon,
  CalendarIcon,
  CircleAlertIcon,
  InfoIcon,
  PencilIcon,
  PowerIcon,
  UserPlusIcon,
  UsersIcon,
} from "lucide-react";
import { PlatformHospitalUsersTable } from "../components/tables/platform-hospital-users-table";
import { PageHeader, PageSection, PageSurface } from "../components/shell/page-kit";

const PLAN_TYPE_ITEMS = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Trial", value: "trial" },
  { label: "Enterprise", value: "enterprise" },
] as const;

const USER_ROLE_ITEMS = [
  { label: "Staff — general hospital operations", value: "staff" },
  { label: "Doctor — clinical care and prescribing", value: "doctor" },
  { label: "Nurse — patient care and vitals", value: "nurse" },
  { label: "Admin — full hospital management access", value: "admin" },
  { label: "Billing — invoices, payments, and claims", value: "billing" },
] as const satisfies readonly { label: string; value: PlatformInviteRole }[];

const DEFAULT_INVITE_ROLE: PlatformInviteRole = "staff";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const Route = createLazyFileRoute("/_platform/platform/hospitals/$id")({
  component: PlatformHospitalDetailPage,
  pendingComponent: ContentSkeleton,
});

/** One hospital fact on a coss Card: label, value and a muted icon. */
function HospitalStat({
  label,
  value,
  icon: Icon,
  valueClassName,
}: {
  label: string;
  value: string | number;
  icon: typeof UsersIcon;
  valueClassName?: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className={cn("text-2xl font-bold tabular-nums", valueClassName)}>
          {value}
        </CardTitle>
        <CardAction>
          <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
        </CardAction>
      </CardHeader>
    </Card>
  );
}

function PlatformHospitalDetailPage() {
  const { id } = Route.useParams() as { id: string };
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: hospital } = useSuspenseQuery(platformHospitalDetailQueryOptions(id));

  const [editOpen, setEditOpen] = useState(false);
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [addUserError, setAddUserError] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    name: hospital.name,
    slug: hospital.slug,
    planType: hospital.planType,
  });
  const [addUserForm, setAddUserForm] = useState<{
    fullName: string;
    email: string;
    role: PlatformInviteRole;
  }>({
    fullName: "",
    email: "",
    role: DEFAULT_INVITE_ROLE,
  });

  /** Everything a change to this hospital can make stale: its detail, the lists, the overview and the activity feed. */
  const invalidateHospital = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: platformHospitalDetailQueryOptions(id).queryKey }),
      queryClient.invalidateQueries({ queryKey: ["platform", "hospitals"] }),
      queryClient.invalidateQueries({ queryKey: ["platform", "users"] }),
      queryClient.invalidateQueries({ queryKey: ["platform", "overview"] }),
      queryClient.invalidateQueries({ queryKey: ["platform", "activity"] }),
    ]);

  const handleToggleStatus = async () => {
    setIsToggling(true);
    try {
      await toggleHospitalStatusServerFn({ data: { id } });
      await invalidateHospital();
    } catch (error) {
      // SafeMessage: the error's own text can carry server internals, so it is never shown.
      console.error("Hospital status toggle failed", error);
      toastManager.add({ type: "error", title: "Couldn't change the hospital status. Try again." });
    } finally {
      setIsToggling(false);
    }
  };

  const handleOpenEdit = () => {
    setEditForm({
      name: hospital.name,
      slug: hospital.slug,
      planType: hospital.planType,
    });
    setEditOpen(true);
  };

  const handleSaveEdit = async () => {
    setIsSaving(true);
    try {
      await updatePlatformHospitalServerFn({
        data: { id, name: editForm.name, slug: editForm.slug, planType: editForm.planType },
      });
      await invalidateHospital();
      setEditOpen(false);
    } catch (error) {
      console.error("Hospital update failed", error);
      toastManager.add({ type: "error", title: "Couldn't save the hospital. Try again." });
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenAddUser = () => {
    setAddUserForm({ fullName: "", email: "", role: DEFAULT_INVITE_ROLE });
    setAddUserError(null);
    setAddUserOpen(true);
  };

  const handleAddUser = async () => {
    setIsAddingUser(true);
    setAddUserError(null);
    try {
      await createPlatformHospitalUserServerFn({
        data: {
          tenantId: id,
          fullName: addUserForm.fullName,
          email: addUserForm.email,
          role: addUserForm.role,
        },
      });
      await invalidateHospital();
      setAddUserOpen(false);
    } catch (error) {
      console.error("Hospital user invite failed", error);
      setAddUserError("Couldn't invite the user. Try again.");
    } finally {
      setIsAddingUser(false);
    }
  };

  return (
    <PageSurface>
      <PageHeader
        title={
          <span className="inline-flex min-w-0 items-center gap-2">
            <span className="truncate">{hospital.name}</span>
            <Badge variant={hospital.isActive ? "outline" : "secondary"}>
              {hospital.isActive ? "Active" : "Inactive"}
            </Badge>
          </span>
        }
        description={`@${hospital.slug}`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleToggleStatus} disabled={isToggling}>
              <PowerIcon data-icon="inline-start" />
              {hospital.isActive ? "Deactivate" : "Activate"}
            </Button>
            <Button size="sm" onClick={handleOpenEdit}>
              <PencilIcon data-icon="inline-start" />
              Edit
            </Button>
          </>
        }
      />
      <Button
        variant="ghost"
        size="sm"
        className="self-start"
        onClick={() => navigate({ to: "/platform/hospitals" })}
      >
        <ArrowLeftIcon data-icon="inline-start" />
        Back to hospitals
      </Button>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <HospitalStat
          label="Plan Type"
          value={hospital.planType}
          icon={Building2Icon}
          valueClassName="capitalize"
        />
        <HospitalStat label="Users" value={hospital.userCount} icon={UsersIcon} />
        <HospitalStat
          label="Created"
          value={new Date(hospital.insertedAt).toLocaleDateString()}
          icon={CalendarIcon}
        />
      </div>

      {/* Users List */}
      <PageSection
        title="Hospital Users"
        description={`${hospital.users.length} users linked to this hospital`}
        actions={
          <Button variant="outline" size="sm" onClick={handleOpenAddUser}>
            <UserPlusIcon data-icon="inline-start" />
            Add User
          </Button>
        }
      >
        <PlatformHospitalUsersTable users={hospital.users} />
      </PageSection>

      {/* Edit Sheet */}
      <Drawer open={editOpen} onOpenChange={setEditOpen} position="right">
        <DrawerPopup showCloseButton className="w-[480px] sm:max-w-[480px]">
          <DrawerHeader>
            <DrawerTitle>Edit Hospital</DrawerTitle>
            <DrawerDescription>Update the hospital&apos;s name, slug, and plan.</DrawerDescription>
          </DrawerHeader>
          <DrawerPanel className="flex flex-col gap-4">
            <Field>
              <FieldLabel>Name</FieldLabel>
              <Input
                id="hospital-name"
                value={editForm.name}
                onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Hospital name"
              />
            </Field>
            <Field>
              <FieldLabel>Slug</FieldLabel>
              <Input
                id="hospital-slug"
                value={editForm.slug}
                onChange={(e) => setEditForm((prev) => ({ ...prev, slug: e.target.value }))}
                placeholder="hospital-slug"
              />
            </Field>
            <Field>
              <FieldLabel>Plan Type</FieldLabel>
              <Select
                items={PLAN_TYPE_ITEMS}
                value={editForm.planType}
                onValueChange={(planType) => {
                  if (planType) setEditForm((prev) => ({ ...prev, planType }));
                }}
              >
                <SelectTrigger id="hospital-plan">
                  <SelectValue />
                </SelectTrigger>
                <SelectPopup>
                  {PLAN_TYPE_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            </Field>
          </DrawerPanel>
          <DrawerFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </DrawerFooter>
        </DrawerPopup>
      </Drawer>

      {/* Add User Sheet */}
      <Drawer open={addUserOpen} onOpenChange={setAddUserOpen} position="right">
        <DrawerPopup showCloseButton className="w-[480px] sm:max-w-[480px]">
          <DrawerHeader>
            <DrawerTitle>Add Hospital User</DrawerTitle>
            <DrawerDescription>
              Send an invite and attach the user profile to {hospital.name}.
            </DrawerDescription>
          </DrawerHeader>
          <DrawerPanel className="flex flex-col gap-4">
            {addUserError ? (
              <Alert variant="error">
                <CircleAlertIcon />
                <AlertDescription>{addUserError}</AlertDescription>
              </Alert>
            ) : null}
            <Field>
              <FieldLabel>Full name</FieldLabel>
              <Input
                id="user-full-name"
                value={addUserForm.fullName}
                onChange={(e) => setAddUserForm((prev) => ({ ...prev, fullName: e.target.value }))}
                placeholder="Dr. Asha Rao"
                aria-invalid={!addUserForm.fullName.trim() && addUserError ? "true" : undefined}
              />
              {!addUserForm.fullName.trim() && (
                <FieldDescription>Full name is required to send the invite.</FieldDescription>
              )}
            </Field>
            <Field>
              <FieldLabel>Email</FieldLabel>
              <Input
                id="user-email"
                type="email"
                value={addUserForm.email}
                onChange={(e) => setAddUserForm((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="asha.rao@hospital.in"
                aria-invalid={!addUserForm.email.trim() && addUserError ? "true" : undefined}
              />
              {!addUserForm.email.trim() ? (
                <FieldDescription>
                  A valid email address is required for the invitation.
                </FieldDescription>
              ) : !EMAIL_PATTERN.test(addUserForm.email.trim()) ? (
                <FieldDescription>Please enter a valid email address.</FieldDescription>
              ) : null}
            </Field>
            <Field>
              <FieldLabel>Role</FieldLabel>
              <Select
                items={USER_ROLE_ITEMS}
                value={addUserForm.role}
                onValueChange={(role) =>
                  setAddUserForm((prev) => ({ ...prev, role: role ?? DEFAULT_INVITE_ROLE }))
                }
              >
                <SelectTrigger id="user-role">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectPopup>
                  {USER_ROLE_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            </Field>
            <Alert>
              <InfoIcon />
              <AlertDescription>
                <p>
                  <strong className="text-foreground">Admin</strong> can manage all hospital
                  settings and users.
                  <strong className="text-foreground"> Doctor</strong> and{" "}
                  <strong className="text-foreground">Nurse</strong> roles are scoped to clinical
                  workflows.
                  <strong className="text-foreground"> Billing</strong> only accesses invoices and
                  payments.
                </p>
              </AlertDescription>
            </Alert>
            <p className="text-xs text-muted-foreground">
              The platform service role sends the Supabase invite, then creates the tenant-scoped
              profile after platform authorization passes.
            </p>
          </DrawerPanel>
          <DrawerFooter>
            <Button variant="outline" onClick={() => setAddUserOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleAddUser}
              disabled={isAddingUser || !addUserForm.fullName.trim() || !addUserForm.email.trim()}
            >
              {isAddingUser ? "Inviting..." : "Send Invite"}
            </Button>
          </DrawerFooter>
        </DrawerPopup>
      </Drawer>
    </PageSurface>
  );
}
