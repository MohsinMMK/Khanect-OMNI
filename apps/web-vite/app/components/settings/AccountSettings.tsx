import { useState, useRef, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { Camera } from "@/components/icons/phosphor";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Label,
  Input,
} from "@khanect/ui";
import { useAppForm } from "../forms/form-hook";
import { FieldGroup } from "../forms/field";
import * as v from "valibot";
import { updateProfileServerFn, uploadAvatarServerFn } from "../../lib/server-fns/settings";
import { toast } from "sonner";

const AccountSettingsFormSchema = v.object({
  fullName: v.pipe(v.string(), v.minLength(1, 'Name is required'), v.maxLength(200, 'Name too long')),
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
    mutationFn: (data: { fullName: string; avatarUrl?: string }) =>
      updateProfileServerFn({ data }),
    onSuccess: () => {
      setSaved(true);
      toast.success("Profile saved successfully");
      setTimeout(() => setSaved(false), 3000);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to save profile");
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
      toast.success("Avatar uploaded");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to upload avatar");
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
      await updateMutation.mutateAsync({
        fullName: value.fullName,
        avatarUrl: avatarUrl || undefined,
      });
    },
  });

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
        toast.error("Please upload an image file (JPEG, PNG, WebP, or GIF)");
        return;
      }

      if (file.size > MAX_AVATAR_SIZE) {
        toast.error("File size must be less than 2MB");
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
    <div className="gap-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Account</h1>
        <p className="text-sm text-muted-foreground">
          Manage your account settings and profile
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
          <CardDescription>Update your profile details</CardDescription>
        </CardHeader>
        <CardContent className="gap-y-4">
          {(updateMutation.error || uploadMutation.error) && (
            <Alert variant="destructive">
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
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
            <button
              type="button"
              onClick={handleAvatarClick}
              disabled={isUploading}
              className="group relative cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Change avatar"
            >
              <Avatar className="size-24 ring-4 ring-background">
                <AvatarImage
                  src={avatarUrl || undefined}
                  alt={profile.fullName || "User avatar"}
                />
                <AvatarFallback className="text-2xl font-medium bg-gradient-to-br from-primary/20 to-primary/5">
                  {getInitials(profile.fullName)}
                </AvatarFallback>
              </Avatar>
              <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                <Camera className="size-6 text-white" />
              </span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileChange}
              className="sr-only"
              aria-label="Upload avatar"
            />
            <div className="flex flex-col gap-1 text-center sm:text-left">
              <p className="text-sm font-medium">Profile photo</p>
              <p className="text-xs text-muted-foreground">
                JPG, PNG, WebP or GIF. Max 2MB.
              </p>
              {isUploading && (
                <p className="text-xs text-muted-foreground">Uploading...</p>
              )}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
            className="gap-y-4"
          >
            <FieldGroup>
              <form.AppField name="fullName">
                {(field) => (
                  <field.TextField label="Name" placeholder="Enter your name" />
                )}
              </form.AppField>
            </FieldGroup>

            {/* Email (read-only) */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={profile.email}
                disabled
                readOnly
                className="bg-muted opacity-70"
                aria-readonly="true"
              />
              <p className="text-xs text-muted-foreground">
                Email cannot be changed. Contact support to update.
              </p>
            </div>

            <form.AppForm>
              <form.SubmitButton
                label="Save Changes"
                loadingLabel="Saving..."
              />
            </form.AppForm>
          </form>
        </CardContent>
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
