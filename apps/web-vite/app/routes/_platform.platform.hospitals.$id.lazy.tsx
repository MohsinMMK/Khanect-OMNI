import { createLazyFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Drawer,
  DrawerPopup,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerPanel,
  Select,
  SelectPopup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@khanect/ui";
import { Input } from "@khanect/ui";
import { Label } from "@khanect/ui";
import { Button } from "@khanect/ui";
import {
  platformHospitalDetailQueryOptions,
  updatePlatformHospitalServerFn,
  toggleHospitalStatusServerFn,
  createPlatformHospitalUserServerFn,
} from "../lib/server-fns/platform";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import {
  ArrowLeftIcon,
  Building2Icon,
  InfoIcon,
  PencilIcon,
  PowerIcon,
  UserPlusIcon,
  UsersIcon,
} from "lucide-react";
import { PlatformHospitalUsersTable } from "../components/tables/platform-hospital-users-table";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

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
] as const;

export const Route = createLazyFileRoute("/_platform/platform/hospitals/$id")({
  component: PlatformHospitalDetailPage,
  pendingComponent: ContentSkeleton,
});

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
  const [addUserForm, setAddUserForm] = useState({
    fullName: "",
    email: "",
    role: "staff",
  });

  const handleToggleStatus = async () => {
    setIsToggling(true);
    try {
      await toggleHospitalStatusServerFn({ data: { id } });
      await queryClient.invalidateQueries({
        queryKey: platformHospitalDetailQueryOptions(id).queryKey,
      });
      await queryClient.invalidateQueries({ queryKey: ["platform", "hospitals"] });
      await queryClient.invalidateQueries({ queryKey: ["platform", "overview"] });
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
      await queryClient.invalidateQueries({
        queryKey: platformHospitalDetailQueryOptions(id).queryKey,
      });
      await queryClient.invalidateQueries({ queryKey: ["platform", "hospitals"] });
      await queryClient.invalidateQueries({ queryKey: ["platform", "overview"] });
      setEditOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenAddUser = () => {
    setAddUserForm({ fullName: "", email: "", role: "staff" });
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
      await queryClient.invalidateQueries({
        queryKey: platformHospitalDetailQueryOptions(id).queryKey,
      });
      await queryClient.invalidateQueries({ queryKey: ["platform", "users"] });
      await queryClient.invalidateQueries({ queryKey: ["platform", "hospitals"] });
      await queryClient.invalidateQueries({ queryKey: ["platform", "overview"] });
      setAddUserOpen(false);
    } catch (error) {
      setAddUserError(error instanceof Error ? error.message : "Failed to invite user");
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
            <span
              className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                hospital.isActive
                  ? "bg-primary/10 text-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {hospital.isActive ? "Active" : "Inactive"}
            </span>
          </span>
        }
        description={`@${hospital.slug}`}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={handleToggleStatus}
              disabled={isToggling}
              className="gap-2"
            >
              <PowerIcon data-icon="inline-start" />
              {hospital.isActive ? "Deactivate" : "Activate"}
            </Button>
            <Button size="sm" onClick={handleOpenEdit} className="gap-2">
              <PencilIcon data-icon="inline-start" />
              Edit
            </Button>
          </>
        }
      />
      <div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate({ to: "/platform/hospitals" })}
            className="inline-flex items-center justify-center rounded-lg border p-2 hover:bg-muted"
          >
            <ArrowLeftIcon className="h-4 w-4" />
          </button>
          <span className="text-sm text-muted-foreground">Back to hospitals</span>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border bg-card p-6">
          <div className="flex flex-row items-center justify-between gap-y-0 pb-2">
            <p className="text-sm font-medium text-muted-foreground">Plan Type</p>
            <Building2Icon className="size-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold capitalize">{hospital.planType}</div>
        </div>

        <div className="rounded-xl border bg-card p-6">
          <div className="flex flex-row items-center justify-between gap-y-0 pb-2">
            <p className="text-sm font-medium text-muted-foreground">Users</p>
            <UsersIcon className="size-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold">{hospital.userCount}</div>
        </div>

        <div className="rounded-xl border bg-card p-6">
          <div className="flex flex-row items-center justify-between gap-y-0 pb-2">
            <p className="text-sm font-medium text-muted-foreground">Created</p>
          </div>
          <div className="text-lg font-semibold">
            {new Date(hospital.insertedAt).toLocaleDateString()}
          </div>
        </div>
      </div>

      {/* Users List */}
      <div className="mt-6 flex flex-col gap-4 rounded-2xl border bg-card/90 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold">Hospital Users</h3>
            <p className="text-sm text-muted-foreground">
              {hospital.users.length} users linked to this hospital
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={handleOpenAddUser} className="gap-2">
            <UserPlusIcon data-icon="inline-start" />
            Add User
          </Button>
        </div>
        <PlatformHospitalUsersTable users={hospital.users} />
      </div>

      {/* Edit Sheet */}
      <Drawer open={editOpen} onOpenChange={setEditOpen} position="right">
        <DrawerPopup showCloseButton className="w-[480px] sm:max-w-[480px]">
          <DrawerHeader className="pb-4">
            <DrawerTitle>Edit Hospital</DrawerTitle>
            <DrawerDescription>Update the hospital&apos;s name, slug, and plan.</DrawerDescription>
          </DrawerHeader>
          <DrawerPanel className="flex flex-col gap-4 py-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="hospital-name">Name</Label>
              <Input
                id="hospital-name"
                value={editForm.name}
                onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Hospital name"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="hospital-slug">Slug</Label>
              <Input
                id="hospital-slug"
                value={editForm.slug}
                onChange={(e) => setEditForm((prev) => ({ ...prev, slug: e.target.value }))}
                placeholder="hospital-slug"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="hospital-plan">Plan Type</Label>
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
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setEditOpen(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleSaveEdit} disabled={isSaving} className="flex-1">
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </DrawerPanel>
        </DrawerPopup>
      </Drawer>

      {/* Add User Sheet */}
      <Drawer open={addUserOpen} onOpenChange={setAddUserOpen} position="right">
        <DrawerPopup showCloseButton className="w-[480px] sm:max-w-[480px]">
          <DrawerHeader className="pb-4">
            <DrawerTitle>Add Hospital User</DrawerTitle>
            <DrawerDescription>
              Send an invite and attach the user profile to {hospital.name}.
            </DrawerDescription>
          </DrawerHeader>
          <DrawerPanel className="flex flex-col gap-4 py-4">
            {addUserError ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                {addUserError}
              </div>
            ) : null}
            <div className="flex flex-col gap-2">
              <Label htmlFor="user-full-name">Full name</Label>
              <Input
                id="user-full-name"
                value={addUserForm.fullName}
                onChange={(e) => setAddUserForm((prev) => ({ ...prev, fullName: e.target.value }))}
                placeholder="Dr. Asha Rao"
                aria-invalid={!addUserForm.fullName.trim() && addUserError ? "true" : undefined}
              />
              {!addUserForm.fullName.trim() && (
                <span className="text-xs text-muted-foreground">
                  Full name is required to send the invite.
                </span>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="user-email">Email</Label>
              <Input
                id="user-email"
                type="email"
                value={addUserForm.email}
                onChange={(e) => setAddUserForm((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="asha.rao@hospital.in"
                aria-invalid={!addUserForm.email.trim() && addUserError ? "true" : undefined}
              />
              {!addUserForm.email.trim() ? (
                <span className="text-xs text-muted-foreground">
                  A valid email address is required for the invitation.
                </span>
              ) : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addUserForm.email.trim()) ? (
                <span className="text-xs text-muted-foreground">Please enter a valid email address.</span>
              ) : null}
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="user-role">Role</Label>
              <Select
                items={USER_ROLE_ITEMS}
                value={addUserForm.role}
                onValueChange={(role) =>
                  setAddUserForm((prev) => ({ ...prev, role: role ?? "staff" }))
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
              <div className="flex items-start gap-1.5 rounded-lg border bg-muted/40 p-2.5 text-xs text-muted-foreground">
                <InfoIcon className="size-3.5 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-foreground">Admin</strong> can manage all hospital
                  settings and users.
                  <strong className="text-foreground"> Doctor</strong> and{" "}
                  <strong className="text-foreground">Nurse</strong> roles are scoped to clinical
                  workflows.
                  <strong className="text-foreground"> Billing</strong> only accesses invoices and
                  payments.
                </span>
              </div>
            </div>
            <div className="rounded-lg border bg-muted/40 p-3 text-xs text-muted-foreground">
              The platform service role sends the Supabase invite, then creates the tenant-scoped
              profile after platform authorization passes.
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setAddUserOpen(false)} className="flex-1">
                Cancel
              </Button>
              <Button
                onClick={handleAddUser}
                disabled={isAddingUser || !addUserForm.fullName.trim() || !addUserForm.email.trim()}
                className="flex-1"
              >
                {isAddingUser ? "Inviting..." : "Send Invite"}
              </Button>
            </div>
          </DrawerPanel>
        </DrawerPopup>
      </Drawer>
    </PageSurface>
  );
}
