import { mount } from "svelte";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "./style.css";
import App from "./App.svelte";
mount(App, { target: document.querySelector("#app")! });
