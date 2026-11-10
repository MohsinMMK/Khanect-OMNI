import { useState, useRef, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { CameraIcon } from "lucide-react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Card,
  CardPanel,
  CardHeader,
  CardTitle,
  CardDescription,
  Button,
  Field,
  FieldDescription,
  FieldLabel,
  Input,
  toastManager,
} from "@khanect/ui";
import { useAppForm } from "../forms/form-hook";
import * as v from "valibot";
import { updateProfileServerFn, uploadAvatarServerFn } from "../../lib/server-fns/settings";

const AccountSettingsFormSchema = v.object({
  fullName: v.pipe(
    v.string(),
    v.minLength(1, "Name is required"),
    v.maxLength(200, "Name too long"),
  ),
  avatarUrl: v.pipe(v.string(), v.maxLength(2048)),
});

function getInitials(name: string): string {
  if (!name) return "??";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_AVATAR_SIZE = 2 * 1024 * 1024; // 2MB

interface AccountSettingsProps {
  profile: {
    fullName: string;
    email: string;
    avatarUrl?: string | null;
  };
}

export function AccountSettings({ profile }: AccountSettingsProps) {
  const [saved, setSaved] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateMutation = useMutation({
    mutationFn: (data: { fullName: string; avatarUrl?: string }) => updateProfileServerFn({ data }),
    onSuccess: () => {
      setSaved(true);
      toastManager.add({ type: "success", title: "Profile saved successfully" });
      setTimeout(() => setSaved(false), 3000);
    },
    onError: (error: Error) => {
      console.error("Profile save failed", error);
      toastManager.add({ type: "error", title: "Couldn't save your profile. Try again." });
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const base64 = await fileToBase64(file);
      return uploadAvatarServerFn({
        data: { fileBase64: base64.split(",")[1], contentType: file.type },
      });
    },
    onSuccess: (data) => {
      setAvatarUrl(data.avatarUrl);
      toastManager.add({ type: "success", title: "Avatar uploaded" });
    },
    onError: (error: Error) => {
      console.error("Avatar upload failed", error);
      toastManager.add({ type: "error", title: "Couldn't upload the avatar. Try again." });
    },
    onSettled: () => {
      setIsUploading(false);
    },
  });

  const form = useAppForm({
    defaultValues: {
      fullName: profile.fullName ?? "",
      avatarUrl: profile.avatarUrl ?? "",
    },
    validators: {
      onChange: AccountSettingsFormSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        await updateMutation.mutateAsync({
          fullName: value.fullName,
          avatarUrl: avatarUrl || undefined,
        });
      } catch {
        // The mutation's onError already logged it and showed the fixed toast.
      }
    },
  });

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
        toastManager.add({
          type: "error",
          title: "Please upload an image file (JPEG, PNG, WebP, or GIF)",
        });
        return;
      }

      if (file.size > MAX_AVATAR_SIZE) {
        toastManager.add({ type: "error", title: "File size must be less than 2MB" });
        return;
      }

      setIsUploading(true);
      uploadMutation.mutate(file);
    },
    [uploadMutation],
  );

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Account</h1>
        <p className="text-sm text-muted-foreground">Manage your account settings and profile</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
          <CardDescription>Update your profile details</CardDescription>
        </CardHeader>
        <CardPanel className="flex flex-col gap-4">
          {(updateMutation.error || uploadMutation.error) && (
            <Alert variant="error">
              <AlertTitle>Update failed</AlertTitle>
              <AlertDescription>
                {(updateMutation.error ?? uploadMutation.error)?.message}
              </AlertDescription>
            </Alert>
          )}

          {saved && (
            <Alert>
              <AlertTitle>Saved</AlertTitle>
              <AlertDescription>Profile updated successfully.</AlertDescription>
            </Alert>
          )}

          {/* Avatar */}
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <Avatar className="size-24">
              <AvatarImage src={avatarUrl || undefined} alt={profile.fullName || "User avatar"} />
              <AvatarFallback className="text-2xl">{getInitials(profile.fullName)}</AvatarFallback>
            </Avatar>
            <input type="file"
              ref={fileInputRef}
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileChange}
              className="sr-only"
              aria-label="Upload avatar"
            />
            <div className="flex flex-col items-center gap-2 sm:items-start">
              <Button
                variant="outline"
                size="sm"
                onClick={handleAvatarClick}
                loading={isUploading}
              >
                <CameraIcon aria-hidden="true" data-icon="inline-start" />
                Change avatar
              </Button>
              <p className="text-xs text-muted-foreground">JPG, PNG, WebP or GIF. Max 2MB.</p>
              {isUploading && (
                <p role="status" className="text-xs text-muted-foreground">
                  Uploading...
                </p>
              )}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
            className="flex flex-col gap-4"
          >
            <form.AppField name="fullName">
              {(field) => <field.TextField label="Name" placeholder="Enter your name" />}
            </form.AppField>

            {/* Email (read-only) */}
            <Field disabled>
              <FieldLabel>Email</FieldLabel>
              <Input id="email" type="email" value={profile.email} readOnly aria-readonly="true" />
              <FieldDescription>Email cannot be changed. Contact support to update.</FieldDescription>
            </Field>

            <form.AppForm>
              <form.SubmitButton label="Save Changes" loadingLabel="Saving..." />
            </form.AppForm>
          </form>
        </CardPanel>
      </Card>
    </div>
  );
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
