"use client";

import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Card,
  CardPanel,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Button,
  Label,
  Switch,
  Alert,
  AlertDescription,
  AlertTitle,
  toastManager,
} from "@khanect/ui";
import { DatabaseIcon, KeyRoundIcon, RefreshCwIcon } from "lucide-react";
import {
  getIntegrationSettingsServerFn,
  updateIntegrationSettingsServerFn,
} from "../../lib/server-fns/settings";

function isValidHttpsUrl(url: string): boolean {
  return /^https:\/\/.+/i.test(url);
}

export function IntegrationSettings() {
  const { data, isLoading } = useQuery({
    queryKey: ["integration-settings"],
    queryFn: () => getIntegrationSettingsServerFn(),
    enabled: typeof window !== "undefined",
  });

  const [webhookUrl, setWebhookUrl] = useState("");
  const [webhookEnabled, setWebhookEnabled] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [urlError, setUrlError] = useState("");
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    if (data) {
      setWebhookUrl(data.webhookUrl);
      setWebhookEnabled(data.webhookEnabled);
      setApiKey(data.apiKey);
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: (values: { webhookUrl?: string; webhookEnabled?: boolean; apiKey?: string }) =>
      updateIntegrationSettingsServerFn({ data: values }),
    onSuccess: () => {
      toastManager.add({ type: "success", title: "Integration settings saved" });
    },
    onError: (err: Error) => {
      console.error("Integration settings save failed", err);
      toastManager.add({
        type: "error",
        title: "Couldn't save the integration settings. Try again.",
      });
    },
  });

  const handleSave = () => {
    if (webhookEnabled && webhookUrl && !isValidHttpsUrl(webhookUrl)) {
      setUrlError("Webhook URL must start with https://");
      return;
    }
    setUrlError("");
    mutation.mutate({
      webhookUrl,
      webhookEnabled,
      apiKey,
    });
  };

  const handleTestWebhook = async () => {
    if (!webhookUrl) {
      toastManager.add({ type: "error", title: "Please enter a webhook URL" });
      return;
    }
    if (!isValidHttpsUrl(webhookUrl)) {
      toastManager.add({ type: "error", title: "Webhook URL must start with https://" });
      return;
    }

    setTesting(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: "test", timestamp: new Date().toISOString() }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (response.ok) {
        toastManager.add({ type: "success", title: "Webhook test succeeded" });
      } else {
        toastManager.add({
          type: "error",
          title: `Webhook test failed: ${response.status} ${response.statusText}`,
        });
      }
    } catch (err) {
      clearTimeout(timeoutId);
      if (err instanceof Error && err.name === "AbortError") {
        toastManager.add({ type: "error", title: "Webhook test timed out after 10 seconds" });
      } else {
        console.error("Webhook test failed", err);
        toastManager.add({
          type: "error",
          title: "Webhook test failed. Check that the URL is reachable and try again.",
        });
      }
    } finally {
      setTesting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold">Integrations</h1>
          <p className="text-sm text-muted-foreground">Manage third-party integrations</p>
        </div>
        <div className="h-64 rounded-lg bg-muted animate-pulse" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Integrations</h1>
        <p className="text-sm text-muted-foreground">Manage third-party integrations</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <DatabaseIcon className="size-4 text-muted-foreground" />
            <CardTitle>Webhook</CardTitle>
          </div>
          <CardDescription>Receive real-time event payloads at your endpoint</CardDescription>
        </CardHeader>
        <CardPanel className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="webhook-enabled" className="text-sm font-medium">
              Enable webhook
            </Label>
            <Switch
              id="webhook-enabled"
              checked={webhookEnabled}
              onCheckedChange={setWebhookEnabled}
              data-testid="webhook-enabled-switch"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="webhook-url">Endpoint URL</Label>
            <Input
              id="webhook-url"
              value={webhookUrl}
              onChange={(e) => {
                setWebhookUrl(e.target.value);
                if (urlError) setUrlError("");
              }}
              placeholder="https://your-service.com/webhook"
              disabled={!webhookEnabled}
              aria-invalid={!!urlError}
              data-testid="webhook-url-input"
            />
            {urlError && (
              <p className="text-xs text-destructive" data-testid="webhook-url-error">
                {urlError}
              </p>
            )}
            <p className="text-xs text-muted-foreground">Only HTTPS URLs are allowed.</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleTestWebhook}
              disabled={testing || !webhookEnabled || !webhookUrl}
              type="button"
              data-testid="test-webhook-button"
            >
              {testing ? (
                <RefreshCwIcon className="animate-spin mr-2" data-icon="inline-end" />
              ) : null}
              Test Webhook
            </Button>
          </div>
        </CardPanel>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <KeyRoundIcon className="size-4 text-muted-foreground" />
            <CardTitle>API Key</CardTitle>
          </div>
          <CardDescription>For external service authentication</CardDescription>
        </CardHeader>
        <CardPanel className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="api-key">Key</Label>
            <Input
              id="api-key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk_live_..."
              type="password"
              data-testid="api-key-input"
            />
            <p className="text-xs text-muted-foreground">
              Stored securely. Rotate regularly for security.
            </p>
          </div>
        </CardPanel>
      </Card>

      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={mutation.isPending}
          type="button"
          data-testid="save-integration-settings"
        >
          {mutation.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      {mutation.error && (
        <Alert variant="error">
          <AlertTitle>Save failed</AlertTitle>
          <AlertDescription>
            Your integration settings weren&apos;t saved. Try again.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
