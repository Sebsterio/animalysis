import axios from "axios";
import { staticDemoAdapter } from "./adapter";

// Build-time flag: run without a backend (set in netlify.toml)
export const IS_STATIC_DEMO = process.env.REACT_APP_STATIC_DEMO === "true";

if (IS_STATIC_DEMO) axios.defaults.adapter = staticDemoAdapter;
