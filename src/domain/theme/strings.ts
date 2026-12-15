export const themeCookieName = "portfolio-theme";

export type Theme = "dark" | "light";

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

export const themeBootstrapScript = [
  "try{",
  `if(!(/(?:^|;\\s*)${themeCookieName}=(?:light|dark)(?:;|$)/).test(document.cookie)){`,
  `var t=localStorage.getItem("${themeCookieName}");`,
  'if(t==="light"||t==="dark"){',
  `document.cookie="${themeCookieName}="+t+"; path=/; max-age=31536000; samesite=lax";`,
  "}",
  "}",
  "}catch(e){}",
].join("");
