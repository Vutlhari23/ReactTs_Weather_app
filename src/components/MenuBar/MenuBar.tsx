import React, { useState } from "react";
import styles from "../AppContent/AppContent.module.css";
import { Button } from "../Button/Button";
import { TextInput } from "../TextInput/TextInput";
import { NotificationButton } from "../Notification/Notification";
import type { NotificationApi } from "../Notification/Notification";

type MenuBarProps = {
  

  onUseMyLocation: () => void;
  onThemeToggle: () => void;
  onUnitToggle: () => void;
  onNotificationReady: (api: NotificationApi) => void;
  themeLabel: string;
  unitLabel: string;
  isDarkTheme: boolean;
};

export const MenuBar = ({

  onUseMyLocation,
  onThemeToggle,
  onUnitToggle,
  onNotificationReady,
  themeLabel,
  unitLabel,
}: MenuBarProps) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className={styles["menu-bar"]}>
    

      <div className={styles["menu-actions"]}>
        <button className={styles["menu-toggle"]} onClick={() => setMenuOpen((prev) => !prev)}>
          ☰
        </button>
        {menuOpen && (
          <>
           
            <Button
              label="Use My Location"
              className={styles["use-location-btn"]}
              onClick={onUseMyLocation}
            />
            <NotificationButton
              className={styles["use-location-btn"]}
              onNotificationReady={onNotificationReady}
            />
            <Button
              label={themeLabel}
              className={styles["use-location-btn"]}
              onClick={onThemeToggle}
            />
            <Button
              label={unitLabel}
              className={styles["use-location-btn"]}
              onClick={onUnitToggle}
            />
          </>
        )}
      </div>
    </div>
  );
};
