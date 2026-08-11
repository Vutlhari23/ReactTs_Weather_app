import React, { useState } from "react";
import styles from "./Menubar.module.css";
import { Button } from "../Button/Button";
import { TextInput } from "../TextInput/TextInput";
import { NotificationButton } from "../Notification/Notification";
import type { NotificationApi } from "../Notification/Notification";
import { ContentContainer } from "../ContentContainer/ContentContainer";

type MenuBarProps = {

 
  onUseMyLocation: () => void;
  onThemeToggle: () => void;
  onUnitToggle: () => void;
  onNotificationReady: (api: NotificationApi) => void;
  themeLabel: string;
  unitLabel: string;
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
      <ContentContainer className={styles.hr}>

  
      <ContentContainer>
      <button
        className={styles["menu-toggle"]}
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-label="Open menu"
      >
        ☰
      </button>
      </ContentContainer>
    </ContentContainer>
      <div className={`${styles["menu-panel"]} ${menuOpen ? styles.open : ""}`}>
        <Button
          label="Use My Location"
          className={styles["menu-item"]}
          onClick={onUseMyLocation}
        />
        <NotificationButton
          className={styles["menu-item"]}
          onNotificationReady={onNotificationReady}
        />
        <Button
          label={themeLabel}
          className={styles["menu-item"]}
          onClick={onThemeToggle}
        />
        <Button
          label={unitLabel}
          className={styles["menu-item"]}
          onClick={onUnitToggle}
        />
      </div>
    </div>
   
  );
};
