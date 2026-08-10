import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "../Button/Button";

type NotificationProps = {
  className?: string;
  onPermissionChange?: (permission: NotificationPermission) => void;
  onNotificationReady?: (api: NotificationApi) => void;
};

export type NotificationApi = {
  showAppNotification: (title: string, body: string, key?: string) => void;
  requestAlertPermission: () => Promise<void>;
  maybeShowWeatherAlert: (current: any, place: string) => void;
  permission: NotificationPermission;
};

export const NotificationButton = ({
  className,
  onPermissionChange,
  onNotificationReady,
}: NotificationProps) => {
  const [alertPermission, setAlertPermission] = useState<NotificationPermission>("default");
  const lastAlertKey = useRef<string | null>(null);
  const lastNotificationKey = useRef<string | null>(null);

  const showAppNotification = useCallback((title: string, body: string, key?: string) => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return;
    }

    if (alertPermission !== "granted") {
      return;
    }

    const notificationKey = key ?? `${title}-${body}`;
    if (lastNotificationKey.current === notificationKey) {
      return;
    }

    lastNotificationKey.current = notificationKey;
    new globalThis.Notification(title, { body });
  }, [alertPermission]);

  const requestAlertPermission = useCallback(async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      alert("This browser does not support notifications.");
      return;
    }

    const permission = await globalThis.Notification.requestPermission();
    setAlertPermission(permission);
    onPermissionChange?.(permission);

    if (permission === "granted") {
      showAppNotification("Alerts enabled", "Weather alerts are now on.", "alerts-enabled");
    }
  }, [onPermissionChange, showAppNotification]);

  const maybeShowWeatherAlert = useCallback((current: any, place: string) => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return;
    }

    if (alertPermission !== "granted") {
      return;
    }

    const code = current.weather_code;
    const temperature = current.temperature_2m;
    const windSpeed = current.wind_speed_10m;
    const humidity = current.relative_humidity_2m;

    const isSevere =
      code >= 95 ||
      code === 96 ||
      code === 99 ||
      temperature > 35 ||
      temperature < -10 ||
      windSpeed > 50 ||
      humidity > 90;

    if (!isSevere) {
      return;
    }

    const details = [
      temperature > 35 ? `heat ${temperature}°C` : null,
      temperature < -10 ? `cold ${temperature}°C` : null,
      windSpeed > 50 ? `strong winds ${windSpeed} km/h` : null,
      humidity > 90 ? `high humidity ${humidity}%` : null,
      code >= 95 ? "severe storm conditions" : null,
    ].filter(Boolean).join(" and ");

    const alertKey = `${place}-${code}-${temperature}-${windSpeed}`;
    if (lastAlertKey.current === alertKey) {
      return;
    }

    lastAlertKey.current = alertKey;
    new globalThis.Notification("Severe weather alert", {
      body: `${place} is experiencing ${details}.`,
    });
  }, [alertPermission]);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      const permission = globalThis.Notification.permission;
      setAlertPermission(permission);
      onPermissionChange?.(permission);
    }
  }, [onPermissionChange]);

  useEffect(() => {
    onNotificationReady?.({
      showAppNotification,
      requestAlertPermission,
      maybeShowWeatherAlert,
      permission: alertPermission,
    });
  }, [alertPermission, maybeShowWeatherAlert, onNotificationReady, requestAlertPermission, showAppNotification]);

  return (
    <Button
      label={alertPermission === "granted" ? "Alerts On" : "Enable Alerts"}
      className={className}
      onClick={requestAlertPermission}
    />
  );
};