import { mount } from "svelte";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "./style.css";
import App from "./App.svelte";
import { initialize, storageMessage } from "./storage";
import { readAll } from "./base";

async function start() {
  let initial;
  try {
    initial = await initialize();
  } catch (reason) {
    // Keep the app and export usable when persistent storage is unavailable.
    let saves: ReturnType<typeof readAll> = [];
    try {
      saves = readAll();
    } catch {}
    initial = {
      saves,
      last: null,
      blocked:
        storageMessage(reason, true) +
        (saves.length
          ? " Showing older localStorage copies."
          : " Saved campaigns could not be loaded."),
    };
  }
  mount(App, { target: document.querySelector("#app")!, props: { initial } });
}
void start();
